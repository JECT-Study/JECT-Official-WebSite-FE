import { useMediaQueryFlags } from "@jects/jds/hooks";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";

import type { DraftApply } from "@/apis/apply/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  useDataTable,
} from "@/components/common/data-table";
import { CAREER_DETAILS_LABELS } from "@/constants/apply";
import type { DelayedLoading } from "@/hooks/useDelayedLoading";
import { formatPhoneNumber } from "@/utils/phoneNumber";

const columnHelper = createDataTableColumnHelper<DraftApply>();

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "이름",
    meta: { cellType: "title", getDescription: (apply) => formatPhoneNumber(apply.phoneNumber) },
  }),
  columnHelper.accessor("careerDetails", {
    header: "지원자 신분",
    cell: ({ getValue }) => CAREER_DETAILS_LABELS[getValue()],
  }),
]);

function getApplyRowId(apply: DraftApply) {
  return String(apply.applyId);
}

interface DraftAppliesTableProps {
  applies: DraftApply[];
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
  onRowClick: (apply: DraftApply) => void;
  loading: DelayedLoading;
  skeletonRowCount: number;
}

export function DraftAppliesTable({
  applies,
  rowSelection,
  onRowSelectionChange,
  onRowClick,
  loading,
  skeletonRowCount,
}: DraftAppliesTableProps) {
  const { isDesktop } = useMediaQueryFlags();

  const table = useDataTable({
    data: applies,
    columns,
    getRowId: getApplyRowId,
    // 좁은 화면에서는 선택을 유지한 채 체크박스 열만 숨긴다.
    selection: isDesktop
      ? { rowSelection, onRowSelectionChange, canSelect: () => !loading.isLoading }
      : undefined,
    rowClick: { onRowClick },
  });

  return <DataTable table={table} loading={loading} skeletonRowCount={skeletonRowCount} />;
}
