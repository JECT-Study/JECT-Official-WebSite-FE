import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";

import type { SemesterMembersCondition } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { semesterQueries } from "@/apis/semester/queries";
import type { Semester } from "@/apis/semester/schemas";
import { Filter } from "@/components/common/filter/Filter";
import type { FilterField, FilterValues } from "@/components/common/filter/types";
import { useFilterSearchParams } from "@/components/common/filter/useFilterSearchParams";
import { MemberListSection } from "@/components/member/member-list-section/MemberListSection";
import { SemesterMembersTable } from "@/components/member/semester-members-table/SemesterMembersTable";
import { JOB_FAMILY_BADGES } from "@/constants/jobFamily";
import {
  ACTIVITY_STATUS_LABELS,
  MEMBER_PAGE_SIZE,
  RECRUIT_TYPE_DETAIL_LABELS,
  RECRUIT_TYPE_DETAILS,
  SEMESTER_MEMBER_ACTIVITY_STATUSES,
  SEMESTER_MEMBER_JOB_FAMILIES,
} from "@/constants/member";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";

const ENUM_FILTER_FIELDS = [
  {
    id: "jobFamily",
    label: "포지션",
    selectionMode: "single",
    options: SEMESTER_MEMBER_JOB_FAMILIES.map((jobFamily) => ({
      value: jobFamily,
      label: JOB_FAMILY_BADGES[jobFamily].label,
    })),
  },
  {
    id: "recruitTypeDetail",
    label: "모집 단위",
    selectionMode: "single",
    options: RECRUIT_TYPE_DETAILS.map((detail) => ({
      value: detail,
      label: RECRUIT_TYPE_DETAIL_LABELS[detail],
    })),
  },
  {
    id: "activityStatus",
    label: "활동 상태",
    selectionMode: "single",
    options: SEMESTER_MEMBER_ACTIVITY_STATUSES.map((status) => ({
      value: status,
      label: ACTIVITY_STATUS_LABELS[status],
    })),
  },
] as const satisfies readonly FilterField[];

function createFilterFields(semesters: Semester[] = []) {
  return [
    {
      id: "semesterId",
      label: "기수",
      selectionMode: "single",
      options: semesters.map(({ id, name }) => ({ value: id, label: name })),
    },
    ...ENUM_FILTER_FIELDS,
  ] as const satisfies readonly FilterField[];
}

type MembersFilterValues = FilterValues<ReturnType<typeof createFilterFields>>;

function toFilterCondition(filterValues: MembersFilterValues) {
  const { semesterId, jobFamily, recruitTypeDetail, activityStatus } = filterValues;

  return {
    semesterId: semesterId ?? undefined,
    jobFamily: jobFamily ?? undefined,
    recruitTypeDetail: recruitTypeDetail ?? undefined,
    activityStatus: activityStatus ?? undefined,
  } satisfies SemesterMembersCondition;
}

export default function MembersPage() {
  const { data: semesters, isPending: isSemestersPending } = useQuery(semesterQueries.list());
  const filterFields = createFilterFields(semesters);
  const [filterValues, setFilterValues] = useFilterSearchParams(filterFields);
  const filterCondition = toFilterCondition(filterValues);
  const query = useInfiniteQuery({
    ...memberQueries.semesterList({ size: MEMBER_PAGE_SIZE, ...filterCondition }),
    placeholderData: keepPreviousData,
    enabled: !isSemestersPending,
    meta: { refetchErrorToast: TOAST_CONTENT.loadMembersFailed },
  });
  const isFiltered = Object.values(filterCondition).some((value) => value !== undefined);

  return (
    <>
      <title>{PAGE_TITLE.members}</title>
      <MemberListSection
        query={query}
        isFiltered={isFiltered}
        filter={
          <Filter fields={filterFields} values={filterValues} onValuesChange={setFilterValues} />
        }
      >
        {(members, loading) => (
          <SemesterMembersTable
            members={members}
            loading={loading}
            skeletonRowCount={MEMBER_PAGE_SIZE}
          />
        )}
      </MemberListSection>
    </>
  );
}
