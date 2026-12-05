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

  const stickyHeader = "rounded-none border-0 [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-1";

  // 행만 스크롤되도록 테두리는 스크롤 영역이 그리고, 헤더는 위에 고정한다.
  // 드래그하는 동안 번호가 행을 따라 움직이지 않도록 순서는 같은 스크롤 영역의 별도 표로 그린다.
  return (
    <div
      className={cn(
        "flex items-start overflow-y-auto overscroll-y-none rounded-10 border border-stroke-subtle",
        className
      )}
    >
      <DataTable.Root className={cn(stickyHeader, "w-60 shrink-0 border-r")}>
        <DataTable.Header>
          <DataTable.HeaderItem className="text-center">순서</DataTable.HeaderItem>
        </DataTable.Header>
        <DataTable.Body>
          {orders.map(({ applyId }, index) => (
            <DataTable.Row key={applyId}>
              <DataTable.Cell className="text-center">{index + 1}</DataTable.Cell>
            </DataTable.Row>
          ))}
        </DataTable.Body>
      </DataTable.Root>
      <DataTable table={table} className={cn(stickyHeader, "min-w-0")} />
    </div>
  );
}
