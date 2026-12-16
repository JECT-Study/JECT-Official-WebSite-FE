import { useMediaQueryFlags } from "@jects/jds/hooks";

import type { SupportersMember } from "@/apis/member/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  EmptyValue,
  NoteCell,
  useDataTable,
} from "@/components/common/data-table";
import { JobFamilyBadge } from "@/components/member/job-family-badge/JobFamilyBadge";
import type { MemberTableProps } from "@/components/member/member-list-section/MemberListSection";
import { ACTIVITY_STATUS_LABELS, RECRUIT_TYPE_DETAIL_LABELS } from "@/constants/member";
import { formatPhoneNumber } from "@/utils/phoneNumber";

const columnHelper = createDataTableColumnHelper<SupportersMember>();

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
  meta: { skeletonShape: { width: 48, height: 22, radius: "4" } },
  cell: ({ getValue }) => <JobFamilyBadge jobFamily={getValue()} />,
});

const mobileColumns = columnHelper.columns([nameColumn, jobFamilyColumn]);

const columns = columnHelper.columns([
  nameColumn,
  jobFamilyColumn,
  columnHelper.accessor("recruitTypeDetail", {
    header: "모집 단위",
    cell: ({ getValue }) => RECRUIT_TYPE_DETAIL_LABELS[getValue()],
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

function getMemberRowId(member: SupportersMember) {
  return String(member.memberActivityId);
}

interface SupportersMembersTableProps extends MemberTableProps<SupportersMember> {
  onRowClick: (member: SupportersMember) => void;
}

export function SupportersMembersTable({
  members,
  loading,
  skeletonRowCount,
  rowSelection,
  onRowSelectionChange,
  onRowClick,
}: SupportersMembersTableProps) {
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
