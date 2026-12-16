import { useState } from "react";

import { ContentBadge } from "@jects/jds";
import type { RowSelectionState } from "@tanstack/react-table";

import { createDataTableColumnHelper, DataTable, EmptyValue, NoteCell, useDataTable } from ".";

import preview from "#.storybook/preview";

interface Member {
  id: number;
  name: string;
  phoneNumber: string;
  jobFamily: string;
  status: "ACTIVE" | "COMPLETED";
  semester: string | null;
  note: string | null;
}

const MEMBERS: Member[] = [
  {
    id: 1,
    name: "구성원 1",
    phoneNumber: "010-1234-0001",
    jobFamily: "프론트엔드",
    status: "ACTIVE",
    semester: "5기",
    note: "메모",
  },
  {
    id: 2,
    name: "구성원 2",
    phoneNumber: "010-1234-0002",
    jobFamily: "백엔드",
    status: "ACTIVE",
    semester: "5기",
    note: null,
  },
  {
    id: 3,
    name: "구성원 3",
    phoneNumber: "010-1234-0003",
    jobFamily: "디자인",
    status: "COMPLETED",
    semester: "4기",
    note: null,
  },
  {
    id: 4,
    name: "구성원 4",
    phoneNumber: "010-1234-0004",
    jobFamily: "기획",
    status: "COMPLETED",
    semester: null,
    note: "메모",
  },
];

const STATUS_BADGES = {
  ACTIVE: { label: "활동 중", badgeStyle: "outlined", hierarchy: "accent" },
  COMPLETED: { label: "수료", badgeStyle: "alpha", hierarchy: "tertiary" },
} as const;

const columnHelper = createDataTableColumnHelper<Member>();

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "이름",
    meta: { cellType: "title", getDescription: (member) => member.phoneNumber },
  }),
  columnHelper.accessor("jobFamily", { header: "직군" }),
  columnHelper.accessor("status", {
    header: "상태",
    meta: { skeletonShape: { width: 46, height: 22, radius: "4" } },
    cell: ({ getValue }) => {
      const { label, ...badge } = STATUS_BADGES[getValue()];
      return (
        <ContentBadge size="sm" {...badge}>
          {label}
        </ContentBadge>
      );
    },
  }),
  columnHelper.accessor("semester", {
    header: "기수",
    meta: { skeletonShape: { width: 24 } },
    cell: ({ getValue }) => getValue() ?? <EmptyValue />,
  }),
  columnHelper.accessor("note", {
    header: "비고",
    meta: { skeletonShape: { width: 20, height: 20, radius: "4" } },
    cell: ({ getValue }) => <NoteCell hasNote={getValue() !== null} />,
  }),
]);

function getMemberRowId(member: Member) {
  return String(member.id);
}

const meta = preview.meta({
  title: "Common/DataTable",
  component: DataTable,
  parameters: { docs: { source: { type: "code" } } },
});

export const Basic = meta.story({
  render: function Render() {
    const table = useDataTable({ data: MEMBERS, columns, getRowId: getMemberRowId });

    return <DataTable table={table} />;
  },
});

export const Selection = meta.story({
  render: function Render() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const table = useDataTable({
      data: MEMBERS,
      columns,
      getRowId: getMemberRowId,
      selection: {
        rowSelection,
        onRowSelectionChange: setRowSelection,
        canSelect: (member) => member.status === "ACTIVE",
      },
    });

    return <DataTable table={table} />;
  },
});

export const RowClick = meta.story({
  render: function Render() {
    const [clicked, setClicked] = useState<Member | null>(null);
    const table = useDataTable({
      data: MEMBERS,
      columns,
      getRowId: getMemberRowId,
      rowClick: {
        onRowClick: setClicked,
        canClick: (member) => member.status === "ACTIVE",
      },
    });

    return (
      <div className="flex flex-col gap-12">
        <DataTable table={table} />
        <p className="text-body-sm text-object-alternative">클릭한 행: {clicked?.name ?? "없음"}</p>
      </div>
    );
  },
});

export const Reorder = meta.story({
  render: function Render() {
    const [members, setMembers] = useState(MEMBERS);
    const table = useDataTable({
      data: members,
      columns,
      getRowId: getMemberRowId,
      reorder: { onReorder: setMembers },
    });

    return <DataTable table={table} />;
  },
});

export const Loading = meta.story({
  render: function Render() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const table = useDataTable({
      data: [],
      columns,
      getRowId: getMemberRowId,
      selection: { rowSelection, onRowSelectionChange: setRowSelection },
    });

    return (
      <DataTable
        table={table}
        loading={{ isLoading: true, isVisible: true }}
        skeletonRowCount={4}
      />
    );
  },
});
