import { useMediaQueryFlags } from "@jects/jds/hooks";

import type { MakersMember } from "@/apis/member/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  EmptyValue,
  NoteCell,
  useDataTable,
} from "@/components/common/data-table";
import { JobFamilyBadge } from "@/components/member/job-family-badge/JobFamilyBadge";
import type { MemberTableProps } from "@/components/member/member-list-section/MemberListSection";
import {
  ACTIVITY_STATUS_LABELS,
  MAKERS_TEAM_LABELS,
  RECRUIT_TYPE_DETAIL_LABELS,
} from "@/constants/member";
import { formatPhoneNumber } from "@/utils/phoneNumber";

const columnHelper = createDataTableColumnHelper<MakersMember>();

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
  columnHelper.accessor("makersTeam", {
    header: "소속",
    cell: ({ getValue }) => {
      const makersTeam = getValue();
      return makersTeam ? MAKERS_TEAM_LABELS[makersTeam] : <EmptyValue />;
    },
  }),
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

function getMemberRowId(member: MakersMember) {
  return String(member.memberActivityId);
}

interface MakersMembersTableProps extends MemberTableProps<MakersMember> {
  onRowClick: (member: MakersMember) => void;
}

export function MakersMembersTable({
  members,
  loading,
  skeletonRowCount,
  rowSelection,
  onRowSelectionChange,
  onRowClick,
}: MakersMembersTableProps) {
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
