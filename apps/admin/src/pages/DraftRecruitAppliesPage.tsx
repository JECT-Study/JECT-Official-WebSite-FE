import { useMemo, useRef, useState } from "react";

import { showDialog } from "@ject/ui/dialog";
import { BlockButton, EmptyState, Tabs } from "@jects/jds";
import { useMediaQueryFlags } from "@jects/jds/hooks";
import { hashKey, keepPreviousData, useInfiniteQuery, useIsMutating } from "@tanstack/react-query";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";
import { useParams, useSearchParams } from "react-router-dom";

import { applyMutationKeys, applyQueries } from "@/apis/apply/queries";
import { careerDetailsSchema, type DraftApply } from "@/apis/apply/schemas";
import DraftAppliesTable from "@/components/apply/draft-applies-table/DraftAppliesTable";
import { deselectRows } from "@/components/common/data-table";
import Filter from "@/components/common/filter/Filter";
import {
  parseFilterSearchParams,
  toFilterSearchParams,
} from "@/components/common/filter/parseFilterSearchParams";
import type { FilterField, FilterValues } from "@/components/common/filter/types";
import { CAREER_DETAILS_LABELS } from "@/constants/apply";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
import { useDeleteAppliesMutation } from "@/hooks/apply/useDeleteAppliesMutation";
import NotFoundPage from "@/pages/NotFoundPage";
import { parseIdParam } from "@/utils/parseIdParam";
import { showToast } from "@/utils/showToast";

const PAGE_SIZE = 30;

const FILTER_FIELDS = [
  {
    id: "careerDetails",
    label: "지원자 신분",
    options: careerDetailsSchema.options.map((careerDetails) => ({
      value: careerDetails,
      label: CAREER_DETAILS_LABELS[careerDetails],
    })),
  },
] as const satisfies readonly FilterField[];

// 칩만 추가하고 고르지 않은 필터는 조건에서 빼야 같은 쿼리 키로 유지된다.
function toFilterCondition({ careerDetails }: FilterValues<typeof FILTER_FIELDS>) {
  return { careerDetails: careerDetails?.length ? careerDetails : undefined };
}

interface DraftApplyListProps {
  applies: DraftApply[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  isFiltered: boolean;
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
}

function DraftApplyList({
  applies,
  isLoading,
  isError,
  isEmpty,
  isFiltered,
  hasNextPage,
  isFetching,
  isFetchingNextPage,
  onLoadMore,
  rowSelection,
  onRowSelectionChange,
}: DraftApplyListProps) {
  if (isLoading) {
    return <EmptyState header="지원서 목록을 불러오는 중입니다" body="잠시만 기다려주세요." />;
  }

  if (isError) {
    return (
      <EmptyState header="지원서 목록을 불러오지 못했습니다" body="잠시 후 다시 시도해주세요." />
    );
  }

  if (isEmpty && isFiltered) {
    return (
      <EmptyState
        header="선택한 조건에 맞는 지원서가 없습니다"
        body="필터 조건을 바꾸거나 해제해 보세요."
      />
    );
  }

  if (isEmpty) {
    return (
      <EmptyState
        header="임시 저장된 지원서가 없습니다"
        body="지원서가 임시 저장되면 확인할 수 있어요."
      />
    );
  }

  return (
    <>
      <DraftAppliesTable
        applies={applies}
        rowSelection={rowSelection}
        onRowSelectionChange={onRowSelectionChange}
      />
      {hasNextPage && (
        <BlockButton
          hierarchy="primary"
          variant="hollow"
          size="md"
          suffixIcon={isFetchingNextPage ? "loader-circle" : "chevron-down"}
          className={isFetchingNextPage ? "[&_svg]:animate-spin" : undefined}
          disabled={isFetching}
          onClick={onLoadMore}
        >
          목록 더보기
        </BlockButton>
      )}
    </>
  );
}

interface DraftRecruitAppliesProps {
  recruitId: number;
}

function DraftRecruitApplies({ recruitId }: DraftRecruitAppliesProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isDesktop } = useMediaQueryFlags();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const filterValues = parseFilterSearchParams(FILTER_FIELDS, searchParams);
  const filterCondition = toFilterCondition(filterValues);

  const {
    data,
    hasNextPage,
    isPending,
    isPlaceholderData,
    isError,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    ...applyQueries.draftApplies({ recruitId, size: PAGE_SIZE, ...filterCondition }),
    // 필터를 바꾸는 동안 제목과 전체 개수를 유지하려고 이전 결과를 남긴다. 목록은 로딩 화면을 표시한다.
    placeholderData: keepPreviousData,
  });

  const applies = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);
  const totalCount = data?.pages.at(-1)?.totalCount;
  const recruitTitle = data?.pages[0].recruitTitle ?? PAGE_TITLE.draftApplies;

  // 결과에서 빠진 행이 선택된 채 작업 대상이 되지 않도록 조회 조건이 바뀌면 선택을 비운다.
  const handleFilterChange = (nextValues: FilterValues<typeof FILTER_FIELDS>) => {
    const isConditionChanged =
      hashKey([toFilterCondition(nextValues)]) !== hashKey([filterCondition]);
    if (isConditionChanged) setRowSelection({});

    setSearchParams(toFilterSearchParams(FILTER_FIELDS, searchParams, nextValues), {
      replace: true,
    });
  };

  const selectedApplyIds = applies
    .filter((apply) => rowSelection[apply.applyId])
    .map((apply) => apply.applyId);

  const { mutateAsync: deleteApplies } = useDeleteAppliesMutation();
  const isActionPending = useIsMutating({ mutationKey: applyMutationKeys.selectionActions() }) > 0;
  const listRef = useRef<HTMLDivElement>(null);

  const openDeleteDialog = () => {
    const applyIds = selectedApplyIds;
    void showDialog(DIALOG_CONTENT.deleteApplies(applyIds.length), {
      onPrimaryClick: () =>
        deleteApplies(
          { applyIds },
          // 요청 중에 새로 선택한 행은 남기도록 요청한 행만 선택에서 뺀다.
          { onSuccess: () => setRowSelection((prev) => deselectRows(prev, applyIds)) }
        ),
      fallbackFocusRef: listRef,
    });
  };

  const handleLoadMore = async () => {
    const result = await fetchNextPage({ cancelRefetch: false });
    if (result.isFetchNextPageError) {
      showToast(TOAST_CONTENT.loadDraftAppliesFailed);
    }
  };

  return (
    <section className="flex flex-col">
      <title>{recruitTitle}</title>
      <div className="flex items-center gap-28 px-margin-lg py-12 desktop:px-margin-xl">
        <h2 className="min-w-0 flex-1 text-title-2 font-title-subtle break-keep text-object-boldest">
          {recruitTitle}
        </h2>
        <BlockButton
          hierarchy="primary"
          variant="outlined"
          size="sm"
          prefixIcon="clock-3"
          className="shrink-0 max-desktop:hidden"
          disabled
        >
          변경 이력
        </BlockButton>
      </div>
      <div className="flex flex-col gap-12 px-margin-lg py-16 desktop:px-margin-xl">
        <div className="rounded-10 border border-stroke-subtle">
          <div className="flex items-center gap-16 border-b border-stroke-subtle px-16 py-12">
            <Tabs.Root variant="content" value="all">
              <Tabs.List>
                <Tabs.Trigger value="all" badge={totalCount}>
                  전체
                </Tabs.Trigger>
              </Tabs.List>
            </Tabs.Root>
            {/* 좁은 화면에서는 선택을 유지한 채 체크박스만 숨기므로 선택 작업 버튼도 데스크톱에서만 보인다. */}
            {isDesktop && selectedApplyIds.length > 0 && (
              <>
                <p className="text-label-md font-label-normal text-accent-neutral">
                  {selectedApplyIds.length}개 선택됨
                </p>
                <BlockButton
                  feedback="destructive"
                  size="sm"
                  prefixIcon="trash"
                  className="ml-auto"
                  disabled={isActionPending}
                  onClick={openDeleteDialog}
                >
                  삭제
                </BlockButton>
              </>
            )}
          </div>
          <div className="min-h-48 px-16 py-10">
            <Filter
              fields={FILTER_FIELDS}
              values={filterValues}
              onValuesChange={handleFilterChange}
            />
          </div>
        </div>
        <div ref={listRef} tabIndex={-1} className="flex flex-col items-center gap-10 outline-none">
          <DraftApplyList
            applies={applies}
            isLoading={isPending || isPlaceholderData}
            isError={isError && !data}
            isEmpty={data?.pages[0].content.length === 0}
            isFiltered={filterCondition.careerDetails !== undefined}
            hasNextPage={hasNextPage}
            isFetching={isFetching}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={handleLoadMore}
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
          />
        </div>
      </div>
    </section>
  );
}

export default function DraftRecruitAppliesPage() {
  const recruitId = parseIdParam(useParams().recruitId ?? "");

  if (recruitId === null) return <NotFoundPage />;

  return <DraftRecruitApplies key={recruitId} recruitId={recruitId} />;
}
