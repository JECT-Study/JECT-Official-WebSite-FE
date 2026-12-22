import { useMemo, useRef, useState } from "react";

import { hasErrorCode } from "@ject/api-client";
import { showDialog } from "@ject/ui/dialog";
import { BlockButton, EmptyState } from "@jects/jds";
import { useMediaQueryFlags } from "@jects/jds/hooks";
import { hashKey, keepPreviousData, useInfiniteQuery, useIsMutating } from "@tanstack/react-query";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";
import { useParams } from "react-router-dom";

import { applyMutationKeys, applyQueries } from "@/apis/apply/queries";
import { careerDetailsSchema, type DraftApply } from "@/apis/apply/schemas";
import { DraftApplyDrawer } from "@/components/apply/apply-drawer/DraftApplyDrawer";
import { DraftAppliesTable } from "@/components/apply/draft-applies-table/DraftAppliesTable";
import { deselectRows } from "@/components/common/data-table";
import { Filter } from "@/components/common/filter/Filter";
import type { FilterField, FilterValues } from "@/components/common/filter/types";
import { useFilterSearchParams } from "@/components/common/filter/useFilterSearchParams";
import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { SelectionCount } from "@/components/common/list-toolbar/SelectionCount";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { LoadMoreButton } from "@/components/common/load-more-button/LoadMoreButton";
import { TextSkeleton } from "@/components/common/text-skeleton/TextSkeleton";
import { PageSection } from "@/components/layout/PageSection";
import { CAREER_DETAILS_LABELS } from "@/constants/apply";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
import { useDeleteAppliesMutation } from "@/hooks/apply/useDeleteAppliesMutation";
import { type DelayedLoading, useDelayedLoading } from "@/hooks/useDelayedLoading";
import NotFoundPage from "@/pages/NotFoundPage";
import { cn } from "@/utils/cn";
import { parseIdParam } from "@/utils/parseIdParam";
import { toOptions } from "@/utils/toOptions";

const PAGE_SIZE = 30;

const FILTER_FIELDS = [
  {
    id: "careerDetails",
    label: "지원자 신분",
    options: toOptions(careerDetailsSchema.options, CAREER_DETAILS_LABELS),
  },
] as const satisfies readonly FilterField[];

// 칩만 추가하고 고르지 않은 필터는 조건에서 빼야 같은 쿼리 키로 유지된다.
function toFilterCondition({ careerDetails }: FilterValues<typeof FILTER_FIELDS>) {
  return {
    careerDetails: careerDetails?.length ? careerDetails : undefined,
  };
}

interface DraftApplyListProps {
  applies: DraftApply[];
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
  onRowClick: (apply: DraftApply) => void;
}

function DraftApplyList({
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
}: DraftApplyListProps) {
  if (!loading.isLoading && isError) {
    return <LoadErrorState {...EMPTY_STATE_CONTENT.appliesLoadFailed} onRetry={onRetry} />;
  }

  if (!loading.isLoading && isEmpty && isFiltered) {
    return <EmptyState {...EMPTY_STATE_CONTENT.appliesFilteredEmpty} />;
  }

  if (!loading.isLoading && isEmpty) {
    return <EmptyState {...EMPTY_STATE_CONTENT.draftAppliesEmpty} />;
  }

  return (
    <>
      <DraftAppliesTable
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

interface DraftRecruitAppliesProps {
  recruitId: number;
}

function DraftRecruitApplies({ recruitId }: DraftRecruitAppliesProps) {
  const { isDesktop } = useMediaQueryFlags();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const [filterValues, setFilterValues] = useFilterSearchParams(FILTER_FIELDS);
  const filterCondition = toFilterCondition(filterValues);
  const isFiltered = Object.values(filterCondition).some(Boolean);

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
    ...applyQueries.draftApplies({ recruitId, size: PAGE_SIZE, ...filterCondition }),
    // 필터를 바꾸는 동안 전체 개수를 유지하려고 이전 결과를 남긴다. 목록은 로딩 화면을 표시한다.
    placeholderData: keepPreviousData,
    meta: { refetchErrorToast: TOAST_CONTENT.loadAppliesFailed },
  });

  const listLoading = useDelayedLoading(isPending || isPlaceholderData);
  const applies = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);
  const totalCount = data?.pages.at(-1)?.totalCount;
  const recruitTitle = data?.pages[0].recruitTitle;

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

  const { mutateAsync: deleteApplies } = useDeleteAppliesMutation();
  const isActionPending = useIsMutating({ mutationKey: applyMutationKeys.selectionActions() }) > 0;
  const listRef = useRef<HTMLDivElement>(null);

  // 요청 중에 새로 선택한 행은 남기도록 요청한 행만 선택에서 뺀다.
  const deselectApplies = (applyIds: number[]) =>
    setRowSelection((prev) => deselectRows(prev, applyIds));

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

  if (hasErrorCode(error, "RECRUIT-1")) return <NotFoundPage />;

  return (
    <>
      <title>{recruitTitle ?? PAGE_TITLE.draftApplies}</title>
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
          <BlockButton
            hierarchy="primary"
            variant="outlined"
            size="sm"
            prefixIcon="clock-3"
            disabled
          >
            변경 이력
          </BlockButton>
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
          {showsSelectionActions && <SelectionCount count={selectedApplyIds.length} />}
        </ListToolbar>
        <div ref={listRef} tabIndex={-1} className="flex flex-col items-center gap-10 outline-none">
          <DraftApplyList
            applies={applies}
            loading={listLoading}
            isError={isError && !data}
            isEmpty={data?.pages[0].content.length === 0}
            isFiltered={isFiltered}
            hasNextPage={hasNextPage}
            isFetching={isFetching}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage({ cancelRefetch: false })}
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
      {openedApplyId !== null && (
        <DraftApplyDrawer
          key={openedApplyId}
          applyId={openedApplyId}
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          fallbackFocusRef={listRef}
        />
      )}
    </>
  );
}

export default function DraftRecruitAppliesPage() {
  const recruitId = parseIdParam(useParams().recruitId ?? "");

  if (recruitId === null) return <NotFoundPage />;

  return <DraftRecruitApplies key={recruitId} recruitId={recruitId} />;
}
