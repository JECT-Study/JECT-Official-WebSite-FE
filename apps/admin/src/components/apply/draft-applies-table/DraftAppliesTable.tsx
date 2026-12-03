import type { DraftApply } from "@/apis/apply/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  useDataTable,
} from "@/components/common/data-table";
import { CAREER_DETAILS_LABELS } from "@/constants/apply";
import { formatPhoneNumber } from "@/utils/phoneNumber";

function EmptyValue() {
  return <span className="text-object-subtle">-</span>;
}

const columnHelper = createDataTableColumnHelper<DraftApply>();

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "이름",
    cell: ({ getValue }) => getValue() ?? <EmptyValue />,
    meta: {
      cellType: "title",
      getDescription: ({ phoneNumber }) => phoneNumber && formatPhoneNumber(phoneNumber),
    },
  }),
  columnHelper.accessor("careerDetails", {
    header: "지원자 신분",
    cell: ({ getValue }) => {
      const careerDetails = getValue();
      return careerDetails ? CAREER_DETAILS_LABELS[careerDetails] : <EmptyValue />;
    },
  }),
]);

const getApplyRowId = (apply: DraftApply) => String(apply.applyId);

interface DraftAppliesTableProps {
  applies: DraftApply[];
}

export default function DraftAppliesTable({ applies }: DraftAppliesTableProps) {
  const table = useDataTable({ data: applies, columns, getRowId: getApplyRowId });

  return <DataTable table={table} />;
}
