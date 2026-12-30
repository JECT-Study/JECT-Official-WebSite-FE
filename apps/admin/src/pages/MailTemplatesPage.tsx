import { useMemo, useRef, useState } from "react";

import { showDialog } from "@ject/ui/dialog";
import { BlockButton, EmptyState } from "@jects/jds";
import { useMediaQueryFlags } from "@jects/jds/hooks";
import { hashKey, keepPreviousData, useInfiniteQuery, useIsMutating } from "@tanstack/react-query";
import type { RowSelectionState } from "@tanstack/react-table";

import type { MailTemplatesParams } from "@/apis/mail/api";
import { mailMutationKeys, mailQueries } from "@/apis/mail/queries";
import {
  type MailTemplate,
  mailTemplateCategorySchema,
  mailTemplateTypeSchema,
} from "@/apis/mail/schemas";
import { deselectRows } from "@/components/common/data-table";
import { Filter } from "@/components/common/filter/Filter";
import { toFilterCondition } from "@/components/common/filter/toFilterCondition";
import type { FilterField, FilterValues } from "@/components/common/filter/types";
import { useFilterSearchParams } from "@/components/common/filter/useFilterSearchParams";
import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { SelectionCount } from "@/components/common/list-toolbar/SelectionCount";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { LoadMoreButton } from "@/components/common/load-more-button/LoadMoreButton";
import { PageSection } from "@/components/layout/PageSection";
import { MailTemplateCreateDrawer } from "@/components/mail/mail-template-create-drawer/MailTemplateCreateDrawer";
import { MailTemplateDrawer } from "@/components/mail/mail-template-drawer/MailTemplateDrawer";
import { MailTemplatesTable } from "@/components/mail/mail-templates-table/MailTemplatesTable";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import {
  MAIL_TEMPLATE_CATEGORY_LABELS,
  MAIL_TEMPLATE_PAGE_SIZE,
  MAIL_TEMPLATE_TYPE_LABELS,
} from "@/constants/mail";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
import { useDeleteMailTemplatesMutation } from "@/hooks/mail/useDeleteMailTemplatesMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import { toOptions } from "@/utils/toOptions";

const FILTER_FIELDS = [
  {
    id: "category",
    label: "수신 대상",
    options: toOptions(mailTemplateCategorySchema.options, MAIL_TEMPLATE_CATEGORY_LABELS),
  },
  {
    id: "type",
    label: "안내 유형",
    options: toOptions(mailTemplateTypeSchema.options, MAIL_TEMPLATE_TYPE_LABELS),
  },
] as const satisfies readonly FilterField<keyof MailTemplatesParams>[];

export default function MailTemplatesPage() {
  const { isDesktop } = useMediaQueryFlags();
  const listRef = useRef<HTMLDivElement>(null);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [filterValues, setFilterValues] = useFilterSearchParams(FILTER_FIELDS);
  const filterCondition = toFilterCondition(filterValues);
  const isFiltered = Object.keys(filterCondition).length > 0;
  const {
    data,
    isPending,
    isError,
    isPlaceholderData,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    ...mailQueries.templateList({ size: MAIL_TEMPLATE_PAGE_SIZE, ...filterCondition }),
    placeholderData: keepPreviousData,
    meta: { refetchErrorToast: TOAST_CONTENT.loadMailTemplatesFailed },
  });
  const listLoading = useDelayedLoading(isPending || isPlaceholderData);
  const templates = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);
  const totalCount = data?.pages.at(-1)?.totalCount;
  const isEmpty = data?.pages[0].content.length === 0;

  const selectedIds = templates.filter(({ id }) => rowSelection[id]).map(({ id }) => id);
  const showsSelectionActions = isDesktop && selectedIds.length > 0;

  const { mutateAsync: deleteMailTemplates } = useDeleteMailTemplatesMutation();
  const isDeleting = useIsMutating({ mutationKey: mailMutationKeys.deleteTemplates() }) > 0;

  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
  const [openedTemplateId, setOpenedTemplateId] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleFilterChange = (nextValues: FilterValues<typeof FILTER_FIELDS>) => {
    const isConditionChanged =
      hashKey([toFilterCondition(nextValues)]) !== hashKey([filterCondition]);
    if (isConditionChanged) setRowSelection({});

    setFilterValues(nextValues);
  };

  const openDeleteDialog = () => {
    const ids = selectedIds;
    void showDialog(DIALOG_CONTENT.deleteMailTemplates(ids.length), {
      onPrimaryClick: () =>
        deleteMailTemplates(ids, {
          onSuccess: () => setRowSelection((prev) => deselectRows(prev, ids)),
        }),
      fallbackFocusRef: listRef,
    });
  };

  const handleRetry = () => {
    listRef.current?.focus();
    void refetch();
  };

  const handleLoadMore = () => {
    void fetchNextPage({ cancelRefetch: false });
  };

  const handleRowClick = (template: MailTemplate) => {
    setOpenedTemplateId(template.id);
    setIsDrawerOpen(true);
  };

  return (
    <>
      <title>{PAGE_TITLE.mailTemplates}</title>
      <PageSection title="메일 템플릿 목록">
        <ListToolbar
          totalCount={totalCount}
          filter={
            <Filter
              fields={FILTER_FIELDS}
              values={filterValues}
              onValuesChange={handleFilterChange}
            />
          }
          actions={
            showsSelectionActions && (
              <BlockButton
                feedback="destructive"
                size="sm"
                prefixIcon="trash"
                disabled={isDeleting}
                onClick={openDeleteDialog}
              >
                삭제
              </BlockButton>
            )
          }
        >
          <div className="flex items-center gap-12">
            {isDesktop && (
              <BlockButton
                hierarchy="primary"
                variant="solid"
                size="sm"
                prefixIcon="plus"
                onClick={() => setIsCreateDrawerOpen(true)}
              >
                템플릿 추가
              </BlockButton>
            )}
            {showsSelectionActions && <SelectionCount count={selectedIds.length} />}
          </div>
        </ListToolbar>
        <div ref={listRef} tabIndex={-1} className="flex flex-col items-center gap-10 outline-none">
          {!listLoading.isLoading && !data ? (
            isError && (
              <LoadErrorState
                {...EMPTY_STATE_CONTENT.mailTemplatesLoadFailed}
                onRetry={handleRetry}
              />
            )
          ) : !listLoading.isLoading && isEmpty ? (
            <EmptyState
              {...(isFiltered
                ? EMPTY_STATE_CONTENT.mailTemplatesFilteredEmpty
                : EMPTY_STATE_CONTENT.mailTemplatesEmpty)}
            />
          ) : (
            <>
              <MailTemplatesTable
                templates={templates}
                rowSelection={rowSelection}
                onRowSelectionChange={setRowSelection}
                onRowClick={handleRowClick}
                loading={listLoading}
                skeletonRowCount={MAIL_TEMPLATE_PAGE_SIZE}
              />
              {!listLoading.isVisible && hasNextPage && (
                <LoadMoreButton
                  isFetching={isFetching}
                  isFetchingNextPage={isFetchingNextPage}
                  onLoadMore={handleLoadMore}
                />
              )}
            </>
          )}
        </div>
      </PageSection>
      {openedTemplateId !== null && (
        <MailTemplateDrawer
          key={openedTemplateId}
          templateId={openedTemplateId}
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          fallbackFocusRef={listRef}
        />
      )}
      <MailTemplateCreateDrawer
        open={isCreateDrawerOpen}
        onClose={() => setIsCreateDrawerOpen(false)}
        fallbackFocusRef={listRef}
      />
    </>
  );
}
