import { Checkbox, Skeleton } from "@jects/jds";
import type { Column, RowData } from "@tanstack/react-table";

import { TextSkeleton } from "@/components/common/text-skeleton/TextSkeleton";
import { cn } from "@/utils/cn";

import type { DataTableFeatures } from "./createDataTableFeatures";
import { SELECT_COLUMN_ID } from "./createSelectColumn";
import {
  DataTableCell,
  DataTableControlCell,
  DataTableRow,
  DataTableTitleCell,
} from "./DataTablePrimitives";

const TITLE_WIDTH = 56;
const DESCRIPTION_WIDTH = 104;
const DATA_CELL_WIDTH = 64;

interface SkeletonRowProps<TData extends RowData> {
  columns: Column<DataTableFeatures<TData>, TData>[];
  visible: boolean;
}

export function SkeletonRow<TData extends RowData>({ columns, visible }: SkeletonRowProps<TData>) {
  return (
    <DataTableRow className={cn(!visible && "invisible")}>
      {columns.map((column) => {
        const meta = column.columnDef.meta;

        if (meta?.cellType === "control") {
          return (
            <DataTableControlCell key={column.id}>
              {column.id === SELECT_COLUMN_ID && <Checkbox size="lg" disabled />}
            </DataTableControlCell>
          );
        }

        if (meta?.cellType === "title") {
          return (
            <DataTableTitleCell
              key={column.id}
              description={meta.getDescription && <TextSkeleton width={DESCRIPTION_WIDTH} />}
            >
              <TextSkeleton width={TITLE_WIDTH} />
            </DataTableTitleCell>
          );
        }

        const shape = meta?.skeletonShape;

        return (
          <DataTableCell key={column.id}>
            {shape?.height ? (
              <Skeleton width={shape.width} height={shape.height} radius={shape.radius} />
            ) : (
              <TextSkeleton width={shape?.width ?? DATA_CELL_WIDTH} />
            )}
          </DataTableCell>
        );
      })}
    </DataTableRow>
  );
}
