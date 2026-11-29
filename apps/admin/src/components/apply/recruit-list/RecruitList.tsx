import { EmptyState, Tabs } from "@jects/jds";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

import type { ApplyManagementRecruitsQuery } from "@/apis/recruit/api";
import { recruitQueries } from "@/apis/recruit/queries";
import type { ApplyManagementRecruit } from "@/apis/recruit/schemas";
import type { JobFamily, RecruitType } from "@/apis/schemas";
import JobFamilyFilterButton from "@/components/apply/job-family-filter/JobFamilyFilterButton";

import RecruitCard from "./RecruitCard";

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

const SEARCH_PARAM = { tab: "tab", jobFamily: "jobFamily" } as const;

const toParam = (value: string) => value.toLowerCase();

type RecruitApplyStatus = Extract<
  ApplyManagementRecruitsQuery["status"],
  "SUBMITTED" | "TEMP_SAVED"
>;

interface RecruitListContentProps extends RecruitListProps {
  recruits: ApplyManagementRecruit[];
  isLoading: boolean;
  isError: boolean;
}

interface RecruitListProps {
  status: RecruitApplyStatus;
  getRecruitHref: (recruitId: number) => string;
}

function RecruitListContent({
  status,
  getRecruitHref,
  recruits,
  isLoading,
  isError,
}: RecruitListContentProps) {
  if (isLoading) {
    return <EmptyState header="공고 목록을 불러오는 중입니다" body="잠시만 기다려주세요." />;
  }

  if (isError) {
    return (
      <EmptyState header="공고 목록을 불러오지 못했습니다" body="잠시 후 다시 시도해주세요." />
    );
  }

  if (recruits.length === 0) {
    return (
      <EmptyState
        header="현재 등록된 공고가 없습니다"
        body="새로운 공고가 등록되면 확인할 수 있어요."
      />
    );
  }

  return recruits.map((recruit) => (
    <RecruitCard
      key={recruit.recruitId}
      recruit={recruit}
      href={getRecruitHref(recruit.recruitId)}
      showSelectionCounts={status === "SUBMITTED"}
    />
  ));
}

export default function RecruitList({ status, getRecruitHref }: RecruitListProps) {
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
  const { data, isError, isPending, isPlaceholderData } = useQuery({
    ...recruitQueries.applyManagementRecruits(query),
    placeholderData: keepPreviousData,
  });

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
      <div className="flex items-center gap-16 px-margin-xl py-12 tablet:px-margin-lg desktop:px-margin-xl">
        <h2 className="text-title-2 font-title-subtle text-object-boldest">공고 목록</h2>
        <p className="text-label-md font-label-normal text-object-bold">{totalCount}개의 항목</p>
      </div>
      <Tabs.Root
        value={selectedTab.type}
        onValueChange={handleTabChange}
        className="flex flex-col gap-16 px-margin-lg py-16 desktop:px-margin-xl"
      >
        <Tabs.List className="border-b-0">
          {RECRUIT_TABS.map(({ type, label }) => (
            <Tabs.Trigger key={type} value={type}>
              {label} {getRecruitTypeCount(type)}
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
        <div className="flex flex-col gap-12">
          <RecruitListContent
            status={status}
            getRecruitHref={getRecruitHref}
            recruits={data?.recruits.content ?? []}
            isLoading={isPending || isPlaceholderData}
            isError={isError}
          />
        </div>
      </Tabs.Root>
    </section>
  );
}
