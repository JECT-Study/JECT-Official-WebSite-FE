import { ContentBadge, type ThemeVariant } from "@jects/jds";
import { useMediaQueryFlags } from "@jects/jds/hooks";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";

import type { MailTemplate, MailTemplateCategory, MailTemplateType } from "@/apis/mail/schemas";
import {
  createDataTableColumnHelper,
  DataTable,
  useDataTable,
} from "@/components/common/data-table";
import { MAIL_TEMPLATE_CATEGORY_LABELS, MAIL_TEMPLATE_TYPE_LABELS } from "@/constants/mail";
import type { DelayedLoading } from "@/hooks/useDelayedLoading";
import { formatDate } from "@/utils/date";

const CATEGORY_BADGE_VARIANTS: Record<MailTemplateCategory, ThemeVariant> = {
  GENERAL: "pink",
  CLUB_MEMBER: "sky",
  MAKERS: "green",
  SUPPORTERS: "orange",
};

const TYPE_BADGE_STYLES = {
  FIRST_PASS: { hierarchy: "primary" },
  FINAL_PASS: { hierarchy: "accent" },
  STANDBY_PASS: { hierarchy: "secondary" },
  REJECT: { feedback: "destructive" },
  ETC: { hierarchy: "secondary" },
} as const satisfies Record<MailTemplateType, object>;

const columnHelper = createDataTableColumnHelper<MailTemplate>();

const nameColumn = columnHelper.accessor("name", {
  header: "템플릿명",
  meta: { cellType: "title" },
});

const categoryColumn = columnHelper.accessor("category", {
  header: "수신 대상",
  meta: { skeletonShape: { width: 48, height: 22, radius: "4" } },
  cell: ({ getValue }) => (
    <ContentBadge size="sm" variant={CATEGORY_BADGE_VARIANTS[getValue()]} badgeStyle="alpha">
      {MAIL_TEMPLATE_CATEGORY_LABELS[getValue()]}
    </ContentBadge>
  ),
});

const mobileColumns = columnHelper.columns([nameColumn, categoryColumn]);

const columns = columnHelper.columns([
  nameColumn,
  categoryColumn,
  columnHelper.accessor("type", {
    header: "안내 유형",
    meta: { skeletonShape: { width: 48, height: 22, radius: "4" } },
    cell: ({ getValue }) => (
      <ContentBadge size="sm" badgeStyle="outlined" {...TYPE_BADGE_STYLES[getValue()]}>
        {MAIL_TEMPLATE_TYPE_LABELS[getValue()]}
      </ContentBadge>
    ),
  }),
  columnHelper.accessor("createdAt", {
    header: "등록일",
    cell: ({ getValue }) => formatDate(getValue()),
  }),
]);

function getTemplateRowId(template: MailTemplate) {
  return String(template.id);
}

interface MailTemplatesTableProps {
  templates: MailTemplate[];
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
  onRowClick: (template: MailTemplate) => void;
  loading: DelayedLoading;
  skeletonRowCount: number;
}

export function MailTemplatesTable({
  templates,
  rowSelection,
  onRowSelectionChange,
  onRowClick,
  loading,
  skeletonRowCount,
}: MailTemplatesTableProps) {
  const { isMobile, isDesktop } = useMediaQueryFlags();

  const table = useDataTable({
    data: templates,
    columns: isMobile ? mobileColumns : columns,
    getRowId: getTemplateRowId,
    selection: isDesktop
      ? { rowSelection, onRowSelectionChange, canSelect: () => !loading.isLoading }
      : undefined,
    rowClick: { onRowClick },
  });

  return <DataTable table={table} loading={loading} skeletonRowCount={skeletonRowCount} />;
}
