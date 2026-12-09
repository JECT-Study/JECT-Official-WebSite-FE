import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { hasErrorCode } from "@ject/api-client";
import { showDialog } from "@ject/ui/dialog";
import { BlockButton, type BlockButtonProps, EmptyState } from "@jects/jds";
import { useMediaQueryFlags } from "@jects/jds/hooks";
import {
  hashKey,
  keepPreviousData,
  useInfiniteQuery,
  useIsFetching,
  useIsMutating,
} from "@tanstack/react-query";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";
import { useParams } from "react-router-dom";

import type { SubmittedAppliesCondition } from "@/apis/apply/api";
import { applyMutationKeys, applyQueries } from "@/apis/apply/queries";
import type { SelectionResult, SubmittedApply } from "@/apis/apply/schemas";
import { queryClient } from "@/apis/queryClient";
import { recruitQueries } from "@/apis/recruit/queries";
import { SubmittedAppliesTable } from "@/components/apply/submitted-applies-table/SubmittedAppliesTable";
import { SubmittedApplyDrawer } from "@/components/apply/submitted-apply-drawer/SubmittedApplyDrawer";
import { WaitlistOrderModal } from "@/components/apply/waitlist-order-modal/WaitlistOrderModal";
import { deselectRows } from "@/components/common/data-table";
import { Filter } from "@/components/common/filter/Filter";
import type { FilterField, FilterValues } from "@/components/common/filter/types";
import { useFilterSearchParams } from "@/components/common/filter/useFilterSearchParams";
import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { SelectionCount } from "@/components/common/list-toolbar/SelectionCount";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { LoadMoreButton } from "@/components/common/load-more-button/LoadMoreButton";
import { TextSkeleton } from "@/components/common/text-skeleton/TextSkeleton";
import { useHeaderActionSlot } from "@/components/layout/HeaderActionSlotContext";
import { PageSection } from "@/components/layout/PageSection";
import { CAREER_DETAILS_LABELS, SELECTION_RESULT_LABELS } from "@/constants/apply";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
import { useDeleteAppliesMutation } from "@/hooks/apply/useDeleteAppliesMutation";
import { useUpdateSelectionResultsMutation } from "@/hooks/apply/useUpdateSelectionResultsMutation";
import { useCompleteRecruitMutation } from "@/hooks/recruit/useCompleteRecruitMutation";
import { type DelayedLoading, useDelayedLoading } from "@/hooks/useDelayedLoading";
import NotFoundPage from "@/pages/NotFoundPage";
import { cn } from "@/utils/cn";
import { parseIdParam } from "@/utils/parseIdParam";

const PAGE_SIZE = 30;

interface SelectionResultButton {
  selectionResult: SelectionResult;
  hierarchy: BlockButtonProps["hierarchy"];
  variant: BlockButtonProps["variant"];
}

const SELECTION_RESULT_BUTTONS: SelectionResultButton[] = [
  { selectionResult: "PASSED", hierarchy: "accent", variant: "outlined" },
  { selectionResult: "WAITLISTED", hierarchy: "primary", variant: "solid" },
  { selectionResult: "FAILED", hierarchy: "secondary", variant: "outlined" },
];

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const FILTER_FIELDS = [
  { id: "careerDetails", label: "지원자 신분", options: toOptions(CAREER_DETAILS_LABELS) },
  { id: "selectionResults", label: "합격 여부", options: toOptions(SELECTION_RESULT_LABELS) },
] as const satisfies readonly FilterField[];

// 옵션 값이 FILTER_FIELDS에서 오므로 각 필드의 타입으로 좁힌다.
type SubmittedAppliesFilterValues = Pick<
  SubmittedAppliesCondition,
  "careerDetails" | "selectionResults"
>;

// 칩만 추가하고 고르지 않은 필터는 조건에서 빼야 같은 쿼리 키로 유지된다.
function toFilterCondition(filterValues: FilterValues<typeof FILTER_FIELDS>) {
  const { careerDetails, selectionResults } = filterValues as SubmittedAppliesFilterValues;

  return {
    careerDetails: careerDetails?.length ? careerDetails : undefined,
    selectionResults: selectionResults?.length ? selectionResults : undefined,
  };
}

interface ApplyListProps {
  applies: SubmittedApply[];
  loading: DelayedLoading;
  isError: boolean;
  isEmpty: boolean;
  isFiltered: boolean;
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
  onRowClick: (apply: SubmittedApply) => void;
}

function ApplyList({
  applies,
  loading,
  isError,
  isEmpty,
  isFiltered,
  hasNextPage,
  isFetching,
  isFetchingNextPage,
  onLoadMore,
  onRetry,
  rowSelection,
  onRowSelectionChange,
  onRowClick,
}: ApplyListProps) {
  if (!loading.isLoading && isError) {
    return <LoadErrorState {...EMPTY_STATE_CONTENT.appliesLoadFailed} onRetry={onRetry} />;
  }

  if (!loading.isLoading && isEmpty && isFiltered) {
    return <EmptyState {...EMPTY_STATE_CONTENT.appliesFilteredEmpty} />;
  }

  if (!loading.isLoading && isEmpty) {
    return <EmptyState {...EMPTY_STATE_CONTENT.appliesEmpty} />;
  }

  return (
    <>
      <SubmittedAppliesTable
        applies={applies}
        rowSelection={rowSelection}
        onRowSelectionChange={onRowSelectionChange}
        onRowClick={onRowClick}
        loading={loading}
        skeletonRowCount={PAGE_SIZE}
      />
      {!loading.isVisible && hasNextPage && (
        <LoadMoreButton
          isFetching={isFetching}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={onLoadMore}
        />
      )}
    </>
  );
}

interface SubmittedRecruitAppliesProps {
  recruitId: number;
}

function SubmittedRecruitApplies({ recruitId }: SubmittedRecruitAppliesProps) {
  const headerActionSlot = useHeaderActionSlot();
  const { isDesktop } = useMediaQueryFlags();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [isWaitlistOrderModalOpen, setIsWaitlistOrderModalOpen] = useState(false);

  const [filterValues, setFilterValues] = useFilterSearchParams(FILTER_FIELDS);
  const filterCondition = toFilterCondition(filterValues);
  const isFiltered = Object.values(filterCondition).some(Boolean);
  const condition = { recruitId, size: PAGE_SIZE, ...filterCondition };

  const {
    data,
    hasNextPage,
    isPending,
    isPlaceholderData,
    error,
    isError,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    ...applyQueries.submittedApplies(condition),
    // 필터를 바꾸는 동안 전체 개수를 유지하려고 이전 결과를 남긴다. 목록은 로딩 화면을 표시한다.
    placeholderData: keepPreviousData,
    meta: { refetchErrorToast: TOAST_CONTENT.loadSubmittedAppliesFailed },
  });

  const listLoading = useDelayedLoading(isPending || isPlaceholderData);
  const applies = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);
  const totalCount = data?.pages.at(-1)?.totalCount;

  // 결과에서 빠진 행이 선택된 채 작업 대상이 되지 않도록 조회 조건이 바뀌면 선택을 비운다.
  const handleFilterChange = (nextValues: FilterValues<typeof FILTER_FIELDS>) => {
    const isConditionChanged =
      hashKey([toFilterCondition(nextValues)]) !== hashKey([toFilterCondition(filterValues)]);
    if (isConditionChanged) setRowSelection({});

    setFilterValues(nextValues);
  };

  const selectedApplies = applies.filter((apply) => rowSelection[apply.applyId]);
  const selectedApplyIds = selectedApplies.map((apply) => apply.applyId);
  const hasSelectedApplies = selectedApplyIds.length > 0;
  // 좁은 화면에서는 선택을 유지한 채 체크박스만 숨기므로 선택 작업 버튼도 데스크톱에서만 보인다.
  const showsSelectionActions = isDesktop && hasSelectedApplies;
  // 결과가 이미 지정된 지원서는 상세에서만 바꿀 수 있어 목록 일괄 변경은 검토 중끼리만 허용한다.
  const canUpdateSelectionResults = selectedApplies.every(
    (apply) => apply.selectionResult === "UNDECIDED"
  );

  const { mutateAsync: updateSelectionResults } = useUpdateSelectionResultsMutation();
  const { mutateAsync: deleteApplies } = useDeleteAppliesMutation();
  const isActionPending = useIsMutating({ mutationKey: applyMutationKeys.selectionActions() }) > 0;
  const listRef = useRef<HTMLDivElement>(null);

  // 요청 중에 새로 선택한 행은 남기도록 요청한 행만 선택에서 뺀다.
  const deselectApplies = (applyIds: number[]) =>
    setRowSelection((prev) => deselectRows(prev, applyIds));

  const openUpdateSelectionResultsDialog = (selectionResult: SelectionResult) => {
    const applyIds = selectedApplyIds;
    const content = DIALOG_CONTENT.updateSelectionResults(
      applyIds.length,
      SELECTION_RESULT_LABELS[selectionResult]
    );
    void showDialog(content, {
      onPrimaryClick: () =>
        updateSelectionResults(
          { recruitId, applyIds, selectionResult },
          { onSuccess: () => deselectApplies(applyIds) }
        ),
      fallbackFocusRef: listRef,
    });
  };

  const openDeleteDialog = () => {
    const applyIds = selectedApplyIds;
    void showDialog(DIALOG_CONTENT.deleteApplies(applyIds.length), {
      onPrimaryClick: () =>
        deleteApplies({ applyIds }, { onSuccess: () => deselectApplies(applyIds) }),
      fallbackFocusRef: listRef,
    });
  };

  // 닫힘 애니메이션 동안 내용을 유지하도록 닫아도 id는 남긴다.
  const [openedApplyId, setOpenedApplyId] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleLoadMore = () => {
    void fetchNextPage({ cancelRefetch: false });
  };

  const { mutateAsync: completeRecruit } = useCompleteRecruitMutation();
  const isCheckingUndecided =
    useIsFetching({ queryKey: applyQueries.undecidedCount(recruitId).queryKey }) > 0;

  // 불러오지 않은 페이지의 지원서까지 확인해야 하므로 누를 때마다 서버에 검토 중인 지원서 수를 묻는다.
  const openCompleteRecruitDialog = async () => {
    // 확인에 실패해도 확정 요청에서 서버가 다시 검사하므로 확정 다이얼로그로 진행한다.
    const undecidedCount = await queryClient
      .fetchQuery({ ...applyQueries.undecidedCount(recruitId), staleTime: 0 })
      .catch(() => 0);
    if (undecidedCount > 0) {
      void showDialog(DIALOG_CONTENT.undecidedAppliesRemain);
      void queryClient.invalidateQueries({ queryKey: applyQueries.all() });
      void queryClient.invalidateQueries({ queryKey: recruitQueries.all() });
      return;
    }
    void showDialog(DIALOG_CONTENT.completeRecruit, {
      onPrimaryClick: () => completeRecruit(recruitId),
    });
  };

  // TODO: 공고의 검토 확정 여부를 받을 API가 정해지면 검토 확정된 공고는 검토 확정 버튼을 비활성화한다.
  const recruitTitle = data?.pages[0].recruitTitle;

  if (hasErrorCode(error, "RECRUIT-1")) return <NotFoundPage />;

  return (
    <>
      <title>{recruitTitle ?? PAGE_TITLE.submittedApplies}</title>
      {headerActionSlot &&
        createPortal(
          <BlockButton
            feedback="positive"
            prefixIcon="save"
            className="max-desktop:hidden"
            loading={isCheckingUndecided}
            onClick={() => void openCompleteRecruitDialog()}
          >
            검토 확정
          </BlockButton>,
          headerActionSlot
        )}
      <PageSection
        title={
          recruitTitle ??
          (listLoading.isLoading && (
            <span className={cn(!listLoading.isVisible && "invisible")}>
              <TextSkeleton width={280} />
            </span>
          ))
        }
        actions={
          <>
            <BlockButton hierarchy="primary" variant="outlined" size="sm" prefixIcon="clock-3">
              변경 이력
            </BlockButton>
            <BlockButton
              hierarchy="accent"
              variant="outlined"
              size="sm"
              prefixIcon="table-of-contents"
              onClick={() => setIsWaitlistOrderModalOpen(true)}
            >
              예비번호 조정
            </BlockButton>
          </>
        }
      >
        <ListToolbar
          totalCount={totalCount}
          filter={
            <Filter
              fields={FILTER_FIELDS}
              values={filterValues}
              onValuesChange={handleFilterChange}
            />
          }
          actions={
            showsSelectionActions && (
              <BlockButton
                feedback="destructive"
                size="sm"
                prefixIcon="trash"
                disabled={isActionPending}
                onClick={openDeleteDialog}
              >
                삭제
              </BlockButton>
            )
          }
        >
          {showsSelectionActions && (
            <div className="flex items-center gap-12">
              <SelectionCount count={selectedApplyIds.length} />
              <div className="flex items-center gap-10">
                {SELECTION_RESULT_BUTTONS.map(({ selectionResult, hierarchy, variant }) => (
                  <BlockButton
                    key={selectionResult}
                    hierarchy={hierarchy}
                    variant={variant}
                    size="sm"
                    disabled={isActionPending || !canUpdateSelectionResults}
                    onClick={() => openUpdateSelectionResultsDialog(selectionResult)}
                  >
                    {SELECTION_RESULT_LABELS[selectionResult]}
                  </BlockButton>
                ))}
              </div>
            </div>
          )}
        </ListToolbar>
        <div ref={listRef} tabIndex={-1} className="flex flex-col items-center gap-10 outline-none">
          <ApplyList
            applies={applies}
            loading={listLoading}
            isError={isError && !data}
            isEmpty={data?.pages[0].content.length === 0}
            isFiltered={isFiltered}
            hasNextPage={hasNextPage}
            isFetching={isFetching}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={handleLoadMore}
            onRetry={() => {
              listRef.current?.focus();
              void refetch();
            }}
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            onRowClick={(apply) => {
              setOpenedApplyId(apply.applyId);
              setIsDrawerOpen(true);
            }}
          />
        </div>
      </PageSection>
      <SubmittedApplyDrawer
        key={openedApplyId}
        applyId={openedApplyId}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        fallbackFocusRef={listRef}
      />
      <WaitlistOrderModal
        recruitId={recruitId}
        open={isWaitlistOrderModalOpen}
        onClose={() => setIsWaitlistOrderModalOpen(false)}
      />
    </>
  );
}

export default function SubmittedRecruitAppliesPage() {
  const recruitId = parseIdParam(useParams().recruitId ?? "");

  if (recruitId === null) return <NotFoundPage />;

  return <SubmittedRecruitApplies key={recruitId} recruitId={recruitId} />;
}
