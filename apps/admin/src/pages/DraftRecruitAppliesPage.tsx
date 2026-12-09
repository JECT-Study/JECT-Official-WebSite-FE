import { useMemo, useRef } from "react";

import { hasErrorCode } from "@ject/api-client";
import { BlockButton, EmptyState } from "@jects/jds";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

import { applyQueries } from "@/apis/apply/queries";
import type { DraftApply } from "@/apis/apply/schemas";
import { DraftAppliesTable } from "@/components/apply/draft-applies-table/DraftAppliesTable";
import { Filter } from "@/components/common/filter/Filter";
import { toFilterOptions } from "@/components/common/filter/toFilterOptions";
import type { FilterField, FilterValues } from "@/components/common/filter/types";
import { useFilterSearchParams } from "@/components/common/filter/useFilterSearchParams";
import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { LoadMoreButton } from "@/components/common/load-more-button/LoadMoreButton";
import { TextSkeleton } from "@/components/common/text-skeleton/TextSkeleton";
import { PageSection } from "@/components/layout/PageSection";
import { CAREER_DETAILS_LABELS } from "@/constants/apply";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
import { type DelayedLoading, useDelayedLoading } from "@/hooks/useDelayedLoading";
import NotFoundPage from "@/pages/NotFoundPage";
import { cn } from "@/utils/cn";
import { parseIdParam } from "@/utils/parseIdParam";

const PAGE_SIZE = 30;

const FILTER_FIELDS = [
  { id: "careerDetails", label: "지원자 신분", options: toFilterOptions(CAREER_DETAILS_LABELS) },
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
      <DraftAppliesTable applies={applies} loading={loading} skeletonRowCount={PAGE_SIZE} />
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
  const listRef = useRef<HTMLDivElement>(null);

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
            <Filter fields={FILTER_FIELDS} values={filterValues} onValuesChange={setFilterValues} />
          }
        />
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
          />
        </div>
      </PageSection>
    </>
  );
}

export default function DraftRecruitAppliesPage() {
  const recruitId = parseIdParam(useParams().recruitId ?? "");

  if (recruitId === null) return <NotFoundPage />;

  return <DraftRecruitApplies key={recruitId} recruitId={recruitId} />;
}
