import type { WaitlistOrder } from "@/apis/apply/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  useDataTable,
} from "@/components/common/data-table";
import { CAREER_DETAILS_LABELS } from "@/constants/apply";
import { cn } from "@/utils/cn";
import { formatPhoneNumber } from "@/utils/phoneNumber";

const columnHelper = createDataTableColumnHelper<WaitlistOrder>();

const columns = columnHelper.columns([
  // 저장 전에도 바뀐 순서가 보이도록 데이터가 아닌 행 위치로 번호를 매긴다.
  columnHelper.display({ id: "order", header: "순서", cell: ({ row }) => row.index + 1 }),
  columnHelper.accessor("name", { header: "지원자 이름" }),
  columnHelper.accessor("phoneNumber", {
    header: "휴대폰 번호",
    cell: ({ getValue }) => formatPhoneNumber(getValue()),
  }),
  columnHelper.accessor("careerDetails", {
    header: "지원자 신분",
    cell: ({ getValue }) => CAREER_DETAILS_LABELS[getValue()],
  }),
]);

const getOrderRowId = (order: WaitlistOrder) => String(order.applyId);

interface WaitlistOrderTableProps {
  className?: string;
  orders: WaitlistOrder[];
  onReorder: (updater: (orders: WaitlistOrder[]) => WaitlistOrder[]) => void;
}

export default function WaitlistOrderTable({
  className,
  orders,
  onReorder,
}: WaitlistOrderTableProps) {
  const table = useDataTable({
    data: orders,
    columns,
    getRowId: getOrderRowId,
    reorder: { onReorder },
  });

  // 행만 스크롤되도록 테두리는 스크롤 영역이 그리고, 헤더는 위에 고정한다.
  return (
    <div
      className={cn(
        "overflow-y-auto overscroll-y-none rounded-10 border border-stroke-subtle",
        className
      )}
    >
      <DataTable
        table={table}
        className="rounded-none border-0 [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-1"
      />
    </div>
  );
}
