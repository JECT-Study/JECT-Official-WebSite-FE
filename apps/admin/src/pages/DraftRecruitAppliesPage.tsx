import { useMemo } from "react";

import { BlockButton, EmptyState, Tabs } from "@jects/jds";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "react-router-dom";

import { applyQueries } from "@/apis/apply/queries";
import { careerDetailsSchema, type DraftApply } from "@/apis/apply/schemas";
import DraftAppliesTable from "@/components/apply/draft-applies-table/DraftAppliesTable";
import Filter from "@/components/common/filter/Filter";
import {
  parseFilterSearchParams,
  toFilterSearchParams,
} from "@/components/common/filter/parseFilterSearchParams";
import type { FilterField, FilterValues } from "@/components/common/filter/types";
import { CAREER_DETAILS_LABELS } from "@/constants/apply";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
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
      <DraftAppliesTable applies={applies} />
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

  const handleFilterChange = (nextValues: FilterValues<typeof FILTER_FIELDS>) => {
    setSearchParams(toFilterSearchParams(FILTER_FIELDS, searchParams, nextValues), {
      replace: true,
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
          <div className="border-b border-stroke-subtle px-16 py-12">
            <Tabs.Root variant="content" value="all">
              <Tabs.List>
                <Tabs.Trigger value="all" badge={totalCount}>
                  전체
                </Tabs.Trigger>
              </Tabs.List>
            </Tabs.Root>
          </div>
          <div className="min-h-48 px-16 py-10">
            <Filter
              fields={FILTER_FIELDS}
              values={filterValues}
              onValuesChange={handleFilterChange}
            />
          </div>
        </div>
        <div className="flex flex-col items-center gap-10">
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
