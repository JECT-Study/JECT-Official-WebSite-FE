import { ContentBadge, type ThemeVariant } from "@jects/jds";
import { useMediaQueryFlags } from "@jects/jds/hooks";

import type { MailRecruit } from "@/apis/mail/schemas";
import type { RecruitType } from "@/apis/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  EmptyValue,
  useDataTable,
} from "@/components/common/data-table";
import { MAIL_RECRUIT_TYPE_LABELS } from "@/constants/mail";
import type { DelayedLoading } from "@/hooks/useDelayedLoading";
import { formatDate } from "@/utils/date";

const RECRUIT_TYPE_BADGE_VARIANTS: Record<RecruitType, ThemeVariant> = {
  SEMESTER: "sky",
  MAKERS: "green",
  SUPPORTERS: "orange",
};

const columnHelper = createDataTableColumnHelper<MailRecruit>();

const titleColumn = columnHelper.accessor("title", {
  header: "공고명",
  meta: { cellType: "title" },
  cell: ({ getValue }) => getValue() ?? <EmptyValue />,
});

const recruitTypeColumn = columnHelper.accessor("recruitType", {
  header: "수신 대상",
  meta: { skeletonShape: { width: 48, height: 22, radius: "4" } },
  cell: ({ getValue }) => (
    <ContentBadge size="sm" variant={RECRUIT_TYPE_BADGE_VARIANTS[getValue()]} badgeStyle="alpha">
      {MAIL_RECRUIT_TYPE_LABELS[getValue()]}
    </ContentBadge>
  ),
});

const mobileColumns = columnHelper.columns([titleColumn, recruitTypeColumn]);

const columns = columnHelper.columns([
  titleColumn,
  recruitTypeColumn,
  columnHelper.accessor("startDate", {
    header: "시작일",
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  columnHelper.accessor("endDate", {
    header: "마감일",
    cell: ({ getValue }) => formatDate(getValue()),
  }),
]);

function getRecruitRowId(recruit: MailRecruit) {
  return String(recruit.recruitId);
}

interface MailRecruitsTableProps {
  recruits: MailRecruit[];
  loading: DelayedLoading;
}

export function MailRecruitsTable({ recruits, loading }: MailRecruitsTableProps) {
  const { isMobile } = useMediaQueryFlags();

  const table = useDataTable({
    data: recruits,
    columns: isMobile ? mobileColumns : columns,
    getRowId: getRecruitRowId,
  });

  return <DataTable table={table} loading={loading} />;
}
