import { useMediaQueryFlags } from "@jects/jds/hooks";

import type { SemesterMember } from "@/apis/member/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  EmptyValue,
  NoteCell,
  useDataTable,
} from "@/components/common/data-table";
import { JobFamilyBadge } from "@/components/member/job-family-badge/JobFamilyBadge";
import type { MemberTableProps } from "@/components/member/member-list-section/MemberListSection";
import { CAREER_DETAILS_LABELS, EXPERIENCE_PERIOD_LABELS } from "@/constants/apply";
import { ACTIVITY_STATUS_LABELS } from "@/constants/member";
import { formatPhoneNumber } from "@/utils/phoneNumber";

const columnHelper = createDataTableColumnHelper<SemesterMember>();

const nameColumn = columnHelper.accessor("name", {
  header: "이름",
  cell: ({ getValue }) => getValue() ?? <EmptyValue />,
  meta: {
    cellType: "title",
    getDescription: ({ phoneNumber }) =>
      phoneNumber ? formatPhoneNumber(phoneNumber) : <EmptyValue />,
  },
});

const jobFamilyColumn = columnHelper.accessor("jobFamily", {
  header: "포지션",
  meta: { skeletonShape: { width: 88, height: 22, radius: "4" } },
  cell: ({ getValue }) => <JobFamilyBadge jobFamily={getValue()} />,
});

const mobileColumns = columnHelper.columns([nameColumn, jobFamilyColumn]);

const columns = columnHelper.columns([
  nameColumn,
  jobFamilyColumn,
  columnHelper.accessor("careerDetails", {
    header: "구성원 신분",
    cell: ({ getValue }) => {
      const careerDetails = getValue();
      return careerDetails ? CAREER_DETAILS_LABELS[careerDetails] : <EmptyValue />;
    },
  }),
  columnHelper.accessor("experiencePeriod", {
    header: "직무 관련 경험 기간",
    cell: ({ getValue }) => {
      const experiencePeriod = getValue();
      return experiencePeriod ? EXPERIENCE_PERIOD_LABELS[experiencePeriod] : <EmptyValue />;
    },
  }),
  columnHelper.accessor("activityStatus", {
    header: "활동 상태",
    cell: ({ getValue }) => ACTIVITY_STATUS_LABELS[getValue()],
  }),
  columnHelper.accessor("memo", {
    header: "비고",
    meta: { skeletonShape: { width: 20, height: 20, radius: "4" } },
    cell: ({ getValue }) => <NoteCell hasNote={Boolean(getValue())} />,
  }),
]);

function getMemberRowId(member: SemesterMember) {
  return String(member.memberActivityId);
}

interface SemesterMembersTableProps extends MemberTableProps<SemesterMember> {
  onRowClick: (member: SemesterMember) => void;
}

export function SemesterMembersTable({
  members,
  loading,
  skeletonRowCount,
  rowSelection,
  onRowSelectionChange,
  onRowClick,
}: SemesterMembersTableProps) {
  const { isMobile, isDesktop } = useMediaQueryFlags();

  const table = useDataTable({
    data: members,
    columns: isMobile ? mobileColumns : columns,
    getRowId: getMemberRowId,
    selection: isDesktop
      ? { rowSelection, onRowSelectionChange, canSelect: () => !loading.isLoading }
      : undefined,
    rowClick: { onRowClick },
  });

  return <DataTable table={table} loading={loading} skeletonRowCount={skeletonRowCount} />;
}
