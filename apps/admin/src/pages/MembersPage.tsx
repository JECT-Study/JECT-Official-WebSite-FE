import { useRef, useState } from "react";

import { BlockButton } from "@jects/jds";
import { hashKey, keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { memberApi, type SemesterMembersCondition } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import type { Team } from "@/apis/member/schemas";
import { semesterQueries } from "@/apis/semester/queries";
import type { Semester } from "@/apis/semester/schemas";
import { Filter } from "@/components/common/filter/Filter";
import type { FilterField, FilterValues } from "@/components/common/filter/types";
import { useFilterSearchParams } from "@/components/common/filter/useFilterSearchParams";
import { MemberListSection } from "@/components/member/member-list-section/MemberListSection";
import { SemesterEventSettingsDrawer } from "@/components/member/semester-event-settings-drawer/SemesterEventSettingsDrawer";
import { SemesterMemberCreateDrawer } from "@/components/member/semester-member-create-drawer/SemesterMemberCreateDrawer";
import { SemesterMemberDrawer } from "@/components/member/semester-member-drawer/SemesterMemberDrawer";
import { SemesterMembersTable } from "@/components/member/semester-members-table/SemesterMembersTable";
import { JOB_FAMILY_LABELS } from "@/constants/jobFamily";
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
import { toOptions } from "@/utils/toOptions";

const ENUM_FILTER_FIELDS = [
  {
    id: "jobFamily",
    label: "포지션",
    selectionMode: "single",
    options: toOptions(SEMESTER_MEMBER_JOB_FAMILIES, JOB_FAMILY_LABELS),
  },
  {
    id: "recruitTypeDetail",
    label: "모집 단위",
    selectionMode: "single",
    options: toOptions(RECRUIT_TYPE_DETAILS, RECRUIT_TYPE_DETAIL_LABELS),
  },
  {
    id: "activityStatus",
    label: "활동 상태",
    selectionMode: "single",
    options: toOptions(SEMESTER_MEMBER_ACTIVITY_STATUSES, ACTIVITY_STATUS_LABELS),
  },
] as const satisfies readonly FilterField[];

function createSemesterField(semesters: Semester[] = []) {
  return {
    id: "semesterId",
    label: "기수",
    selectionMode: "single",
    options: semesters.map(({ id, name }) => ({ value: id, label: name })),
  } as const satisfies FilterField;
}

function createTeamField(teams: Team[] = []) {
  return {
    id: "teamId",
    label: "팀",
    selectionMode: "single",
    options: teams.map(({ teamId, teamName }) => ({ value: teamId, label: teamName })),
  } as const satisfies FilterField;
}

function createFilterFields(semesters?: Semester[], teams?: Team[]) {
  return [
    createSemesterField(semesters),
    createTeamField(teams),
    ...ENUM_FILTER_FIELDS,
  ] as const satisfies readonly FilterField[];
}

type MembersFilterValues = FilterValues<ReturnType<typeof createFilterFields>>;

function toFilterCondition(filterValues: MembersFilterValues) {
  const { semesterId, teamId, jobFamily, recruitTypeDetail, activityStatus } = filterValues;

  return {
    semesterId: semesterId ?? undefined,
    teamId: teamId ?? undefined,
    jobFamily: jobFamily ?? undefined,
    recruitTypeDetail: recruitTypeDetail ?? undefined,
    activityStatus: activityStatus ?? undefined,
  } satisfies SemesterMembersCondition;
}

function useMembersFilter() {
  const { data: semesters, isPending: isSemestersPending } = useQuery(semesterQueries.list());
  const [{ semesterId }] = useFilterSearchParams([createSemesterField(semesters)]);
  const { data: teams, isPending: isTeamsPending } = useQuery(
    memberQueries.teams(semesterId ?? null)
  );
  const fields = createFilterFields(semesters, teams);
  const [values, setValues] = useFilterSearchParams(fields);
  const hasSemester = semesterId != null;
  const isOptionsPending = isSemestersPending || (hasSemester && isTeamsPending);
  const waitsForTeams = hasSemester && "teamId" in values && isTeamsPending;

  const changeValues = (nextValues: MembersFilterValues) => {
    if (nextValues.semesterId === values.semesterId) {
      setValues(nextValues);
      return;
    }

    if (nextValues.semesterId == null) {
      const { teamId, ...restValues } = nextValues;
      setValues(restValues);
      return;
    }

    setValues("teamId" in nextValues ? { ...nextValues, teamId: null } : nextValues);
  };

  return {
    fields: hasSemester ? fields : fields.filter(({ id }) => id !== "teamId"),
    values,
    onValuesChange: changeValues,
    disabled: isOptionsPending,
    condition: toFilterCondition(values),
    isReady: !isSemestersPending && !waitsForTeams,
  };
}

export default function MembersPage() {
  const filter = useMembersFilter();
  const [openedMemberActivityId, setOpenedMemberActivityId] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
  const [isEventSettingsOpen, setIsEventSettingsOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const query = useInfiniteQuery({
    ...memberQueries.semesterList({ size: MEMBER_PAGE_SIZE, ...filter.condition }),
    placeholderData: keepPreviousData,
    enabled: filter.isReady,
    meta: { refetchErrorToast: TOAST_CONTENT.loadMembersFailed },
  });
  const isFiltered = Object.values(filter.condition).some((value) => value !== undefined);

  return (
    <>
      <title>{PAGE_TITLE.members}</title>
      <MemberListSection
        query={query}
        deleteMembers={memberApi.deleteSemesterMembers}
        isFiltered={isFiltered}
        selectionResetKey={hashKey([filter.condition])}
        onAddMember={() => setIsCreateDrawerOpen(true)}
        listRef={listRef}
        actions={
          <BlockButton
            hierarchy="accent"
            variant="outlined"
            size="sm"
            prefixIcon="table-of-contents"
            onClick={() => setIsEventSettingsOpen(true)}
          >
            기수별 활동 정보 설정
          </BlockButton>
        }
        filter={
          <Filter
            fields={filter.fields}
            values={filter.values}
            onValuesChange={filter.onValuesChange}
            disabled={filter.disabled}
          />
        }
      >
        {(tableProps) => (
          <SemesterMembersTable
            {...tableProps}
            onRowClick={(member) => {
              setOpenedMemberActivityId(member.memberActivityId);
              setIsDrawerOpen(true);
            }}
          />
        )}
      </MemberListSection>
      {openedMemberActivityId !== null && (
        <SemesterMemberDrawer
          key={openedMemberActivityId}
          memberActivityId={openedMemberActivityId}
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          fallbackFocusRef={listRef}
        />
      )}
      <SemesterMemberCreateDrawer
        open={isCreateDrawerOpen}
        onClose={() => setIsCreateDrawerOpen(false)}
        fallbackFocusRef={listRef}
      />
      <SemesterEventSettingsDrawer
        open={isEventSettingsOpen}
        onClose={() => setIsEventSettingsOpen(false)}
      />
    </>
  );
}
