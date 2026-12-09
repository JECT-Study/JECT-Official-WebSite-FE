import { useMediaQueryFlags } from "@jects/jds/hooks";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";

import type { DraftApply } from "@/apis/apply/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  EmptyValue,
  useDataTable,
} from "@/components/common/data-table";
import { CAREER_DETAILS_LABELS } from "@/constants/apply";
import type { DelayedLoading } from "@/hooks/useDelayedLoading";
import { formatPhoneNumber } from "@/utils/phoneNumber";

const columnHelper = createDataTableColumnHelper<DraftApply>();

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "이름",
    meta: {
      cellType: "title",
      getDescription: ({ phoneNumber }) =>
        phoneNumber === null ? <EmptyValue /> : formatPhoneNumber(phoneNumber),
    },
    cell: ({ getValue }) => getValue() ?? <EmptyValue />,
  }),
  columnHelper.accessor("careerDetails", {
    header: "지원자 신분",
    cell: ({ getValue }) => {
      const careerDetails = getValue();
      return careerDetails === null ? <EmptyValue /> : CAREER_DETAILS_LABELS[careerDetails];
    },
  }),
]);

const getApplyRowId = (apply: DraftApply) => String(apply.applyId);

interface DraftAppliesTableProps {
  applies: DraftApply[];
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
  loading: DelayedLoading;
  skeletonRowCount: number;
}

export function DraftAppliesTable({
  applies,
  rowSelection,
  onRowSelectionChange,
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
  });

  return <DataTable table={table} loading={loading} skeletonRowCount={skeletonRowCount} />;
}
