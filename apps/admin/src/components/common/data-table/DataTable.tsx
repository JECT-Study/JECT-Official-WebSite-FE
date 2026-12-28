import type { KeyboardEvent } from "react";

import { Checkbox } from "@jects/jds";
import {
  type Cell,
  FlexRender,
  type Header,
  type ReactTable,
  type Row,
  type RowData,
} from "@tanstack/react-table";

import type { DelayedLoading } from "@/hooks/useDelayedLoading";

import type { DataTableFeatures } from "./createDataTableFeatures";
import { SELECT_COLUMN_ID } from "./createSelectColumn";
import {
  DataTableBody,
  DataTableCell,
  DataTableControlCell,
  DataTableControlHeaderItem,
  DataTableHeader,
  DataTableHeaderItem,
  DataTableRoot,
  DataTableRow,
  DataTableTitleCell,
} from "./DataTablePrimitives";
import { DataTableReorderProvider } from "./DataTableReorderProvider";
import { DraggableRow } from "./DraggableRow";
import { SkeletonRow } from "./SkeletonRow";
import type { DataTableRowClickOptions } from "./types";

interface HeaderCellProps<TData extends RowData> {
  header: Header<DataTableFeatures<TData>, TData>;
  loading: boolean;
}

function HeaderCell<TData extends RowData>({ header, loading }: HeaderCellProps<TData>) {
  if (header.column.columnDef.meta?.cellType === "control") {
    return (
      <DataTableControlHeaderItem>
        {loading && header.column.id === SELECT_COLUMN_ID ? (
          <Checkbox size="lg" disabled />
        ) : (
          <FlexRender header={header} />
        )}
      </DataTableControlHeaderItem>
    );
  }

  return (
    <DataTableHeaderItem>
      <FlexRender header={header} />
    </DataTableHeaderItem>
  );
}

interface BodyCellProps<TData extends RowData> {
  cell: Cell<DataTableFeatures<TData>, TData>;
}

function BodyCell<TData extends RowData>({ cell }: BodyCellProps<TData>) {
  const meta = cell.column.columnDef.meta;

  if (meta?.cellType === "control") {
    // 컨트롤 셀을 행 클릭 영역에서 제외한다.
    return (
      <DataTableControlCell className="cursor-default" onClick={(event) => event.stopPropagation()}>
        <FlexRender cell={cell} />
      </DataTableControlCell>
    );
  }

  if (meta?.cellType === "title") {
    return (
      <DataTableTitleCell description={meta.getDescription?.(cell.row.original)}>
        <FlexRender cell={cell} />
      </DataTableTitleCell>
    );
  }

  return (
    <DataTableCell>
      <FlexRender cell={cell} />
    </DataTableCell>
  );
}

interface BodyRowProps<TData extends RowData> {
  row: Row<DataTableFeatures<TData>, TData>;
  draggable: boolean;
  rowClick?: DataTableRowClickOptions<TData>;
}

function BodyRow<TData extends RowData>({ row, draggable, rowClick }: BodyRowProps<TData>) {
  const clickDisabled = rowClick?.canClick?.(row.original) === false;
  const onRowClick = clickDisabled ? undefined : rowClick?.onRowClick;

  const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    // 체크박스나 드래그 핸들에서 올라온 키는 무시한다.
    if (event.target !== event.currentTarget) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onRowClick?.(row.original);
  };

  const rowProps = {
    selected: row.getIsSelected(),
    disabled: clickDisabled,
    onClick:
      onRowClick &&
      (() => {
        if (window.getSelection()?.isCollapsed === false) return;
        onRowClick(row.original);
      }),
    tabIndex: onRowClick ? 0 : undefined,
    className: onRowClick ? "cursor-pointer" : undefined,
    onKeyDown: onRowClick ? handleKeyDown : undefined,
    // 열 숨기기 기능을 등록하지 않아 getAllCells를 쓴다. 등록하면 getVisibleCells로 바꾼다.
    children: row.getAllCells().map((cell) => <BodyCell key={cell.id} cell={cell} />),
  };

  return draggable ? <DraggableRow id={row.id} {...rowProps} /> : <DataTableRow {...rowProps} />;
}

interface DataTableProps<TData extends RowData> {
  table: ReactTable<DataTableFeatures<TData>, TData>;
  className?: string;
  /** 불러오는 동안 행 대신 Skeleton 행을 그린다. */
  loading?: DelayedLoading;
  skeletonRowCount?: number;
}

export function DataTableBase<TData extends RowData>({
  table,
  className,
  loading,
  skeletonRowCount = 10,
}: DataTableProps<TData>) {
  const reorder = table.options.meta?.reorder;
  const rowClick = table.options.meta?.rowClick;
  const rowModelRows = table.getRowModel().rows;
  const showsSkeleton =
    (loading?.isVisible ?? false) || ((loading?.isLoading ?? false) && rowModelRows.length === 0);

  const rows = rowModelRows.map((row) => (
    <BodyRow key={row.id} row={row} draggable={reorder !== undefined} rowClick={rowClick} />
  ));

  return (
    <DataTableRoot className={className}>
      <DataTableHeader>
        {/* DataTable은 디자인 시스템상 헤더 그룹을 제공하지 않으므로 맨 아래 헤더 그룹만 쓴다. */}
        {table
          .getHeaderGroups()
          .at(-1)
          ?.headers.map((header) => (
            <HeaderCell key={header.id} header={header} loading={showsSkeleton} />
          ))}
      </DataTableHeader>
      <DataTableBody>
        {showsSkeleton ? (
          Array.from({ length: skeletonRowCount }, (_, index) => (
            <SkeletonRow
              key={index}
              columns={table.getAllLeafColumns()}
              visible={loading?.isVisible ?? false}
            />
          ))
        ) : reorder ? (
          <DataTableReorderProvider table={table}>{rows}</DataTableReorderProvider>
        ) : (
          rows
        )}
      </DataTableBody>
    </DataTableRoot>
  );
}
