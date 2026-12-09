import { useRef } from "react";

import { EmptyState, Tabs } from "@jects/jds";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

import type { ApplyManagementRecruitsQuery } from "@/apis/recruit/api";
import { recruitQueries } from "@/apis/recruit/queries";
import type { ApplyManagementRecruit } from "@/apis/recruit/schemas";
import type { JobFamily, RecruitType } from "@/apis/schemas";
import { JobFamilyFilterButton } from "@/components/apply/job-family-filter/JobFamilyFilterButton";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { TOAST_CONTENT } from "@/constants/toast";
import { type DelayedLoading, useDelayedLoading } from "@/hooks/useDelayedLoading";
import { cn } from "@/utils/cn";

import { RecruitCard, RecruitCardSkeleton } from "./RecruitCard";

interface RecruitTab {
  type: RecruitType;
  label: string;
  jobFamilies: readonly JobFamily[];
  filterWidth: string;
}

const PAGE_SIZE = 100;

const RECRUIT_TABS = [
  {
    type: "SEMESTER",
    label: "일반 구성원",
    jobFamilies: ["FE", "BE", "APP", "PM", "PD"],
    filterWidth: "200px",
  },
  {
    type: "MAKERS",
    label: "메이커스 팀",
    jobFamilies: ["FE", "BE", "PM", "PD"],
    filterWidth: "200px",
  },
  {
    type: "SUPPORTERS",
    label: "운영 서포터즈",
    jobFamilies: ["OPS", "INFRA", "BX", "ER"],
    filterWidth: "140px",
  },
] as const satisfies readonly RecruitTab[];

const SKELETON_CARD_COUNT = 4;

const SEARCH_PARAM = { tab: "tab", jobFamily: "jobFamily" } as const;

const toParam = (value: string) => value.toLowerCase();

type RecruitApplyStatus = Extract<
  ApplyManagementRecruitsQuery["status"],
  "SUBMITTED" | "TEMP_SAVED"
>;

interface RecruitListSectionProps {
  status: RecruitApplyStatus;
  getRecruitHref: (recruitId: number) => string;
}

interface RecruitListProps {
  recruits: ApplyManagementRecruit[];
  loading: DelayedLoading;
  isError: boolean;
  showResults: boolean;
  getRecruitHref: (recruitId: number) => string;
  onRetry: () => void;
}

function RecruitList({
  recruits,
  loading,
  isError,
  showResults,
  getRecruitHref,
  onRetry,
}: RecruitListProps) {
  if (loading.isVisible || (loading.isLoading && recruits.length === 0)) {
    return (
      <div className={cn("contents", !loading.isVisible && "invisible")}>
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <RecruitCardSkeleton key={index} showResults={showResults} />
        ))}
      </div>
    );
  }

  if (isError) {
    return <LoadErrorState {...EMPTY_STATE_CONTENT.recruitsLoadFailed} onRetry={onRetry} />;
  }

  if (recruits.length === 0) {
    return <EmptyState {...EMPTY_STATE_CONTENT.recruitsEmpty} />;
  }

  return recruits.map((recruit) => (
    <RecruitCard
      key={recruit.recruitId}
      recruit={recruit}
      href={getRecruitHref(recruit.recruitId)}
      showResults={showResults}
    />
  ));
}

export function RecruitListSection({ status, getRecruitHref }: RecruitListSectionProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedTab =
    RECRUIT_TABS.find(({ type }) => toParam(type) === searchParams.get(SEARCH_PARAM.tab)) ??
    RECRUIT_TABS[0];
  const jobFamilyParams = searchParams.getAll(SEARCH_PARAM.jobFamily);
  const jobFamilies = selectedTab.jobFamilies.filter((jobFamily) =>
    jobFamilyParams.includes(toParam(jobFamily))
  );

  const query = {
    status,
    recruitType: selectedTab.type,
    jobFamilies,
    size: PAGE_SIZE,
  } as const;
  const { data, isError, isPending, isPlaceholderData, refetch } = useQuery({
    ...recruitQueries.applyManagementRecruits(query),
    placeholderData: keepPreviousData,
    meta: { refetchErrorToast: TOAST_CONTENT.loadRecruitsFailed },
  });
  const recruitsLoading = useDelayedLoading(isPending || isPlaceholderData);
  const listRef = useRef<HTMLDivElement>(null);

  const handleTabChange = (value: string) => {
    setSearchParams({ [SEARCH_PARAM.tab]: toParam(value) }, { replace: true });
  };

  const handleFilterChange = (values: JobFamily[]) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete(SEARCH_PARAM.jobFamily);
    values.forEach((value) => nextParams.append(SEARCH_PARAM.jobFamily, toParam(value)));
    setSearchParams(nextParams, { replace: true });
  };

  const recruitTypeCounts = data?.recruitTypeCounts ?? [];
  const totalCount = recruitTypeCounts.reduce((sum, { count }) => sum + count, 0);

  const getRecruitTypeCount = (type: RecruitType) =>
    recruitTypeCounts.find(({ recruitType }) => recruitType === type)?.count ?? 0;

  return (
    <section className="flex flex-col">
      <div className="flex items-center gap-16 px-margin-lg py-12 desktop:px-margin-xl">
        <h2 className="text-title-2 font-title-subtle text-object-boldest">공고 목록</h2>
        {data && (
          <p className="text-label-md font-label-normal text-object-bold">{totalCount}개의 항목</p>
        )}
      </div>
      <Tabs.Root
        value={selectedTab.type}
        onValueChange={handleTabChange}
        className="flex flex-col gap-16 px-margin-lg py-16 desktop:px-margin-xl"
      >
        <Tabs.List className="border-b-0">
          {RECRUIT_TABS.map(({ type, label }) => (
            <Tabs.Trigger key={type} value={type}>
              {label} {data && getRecruitTypeCount(type)}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <div className="border-b border-stroke-alpha-subtle py-10">
          <JobFamilyFilterButton
            jobFamilies={selectedTab.jobFamilies}
            width={selectedTab.filterWidth}
            value={jobFamilies}
            onChange={handleFilterChange}
          />
        </div>
        <div ref={listRef} tabIndex={-1} className="flex flex-col gap-12 outline-none">
          <RecruitList
            recruits={data?.recruits.content ?? []}
            loading={recruitsLoading}
            isError={isError && !data}
            showResults={status === "SUBMITTED"}
            getRecruitHref={getRecruitHref}
            onRetry={() => {
              listRef.current?.focus();
              void refetch();
            }}
          />
        </div>
      </Tabs.Root>
    </section>
  );
}
