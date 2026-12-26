import { useMemo, useRef, useState } from "react";

import { EmptyState } from "@jects/jds";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";

import type { MailTemplatesParams } from "@/apis/mail/api";
import { mailQueries } from "@/apis/mail/queries";
import {
  type MailTemplate,
  mailTemplateCategorySchema,
  mailTemplateTypeSchema,
} from "@/apis/mail/schemas";
import { Filter } from "@/components/common/filter/Filter";
import { toFilterCondition } from "@/components/common/filter/toFilterCondition";
import type { FilterField } from "@/components/common/filter/types";
import { useFilterSearchParams } from "@/components/common/filter/useFilterSearchParams";
import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { LoadMoreButton } from "@/components/common/load-more-button/LoadMoreButton";
import { PageSection } from "@/components/layout/PageSection";
import { MailTemplateDrawer } from "@/components/mail/mail-template-drawer/MailTemplateDrawer";
import { MailTemplatesTable } from "@/components/mail/mail-templates-table/MailTemplatesTable";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import {
  MAIL_TEMPLATE_CATEGORY_LABELS,
  MAIL_TEMPLATE_PAGE_SIZE,
  MAIL_TEMPLATE_TYPE_LABELS,
} from "@/constants/mail";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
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
  const listRef = useRef<HTMLDivElement>(null);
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

  // 닫힘 애니메이션이 끝날 때까지 내용을 유지하도록 닫힌 후에도 템플릿을 남긴다.
  const [openedTemplate, setOpenedTemplate] = useState<MailTemplate | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleRetry = () => {
    listRef.current?.focus();
    void refetch();
  };

  const handleLoadMore = () => {
    void fetchNextPage({ cancelRefetch: false });
  };

  const handleRowClick = (template: MailTemplate) => {
    setOpenedTemplate(template);
    setIsDrawerOpen(true);
  };

  return (
    <>
      <title>{PAGE_TITLE.mailTemplates}</title>
      <PageSection title="메일 템플릿 목록">
        <ListToolbar
          totalCount={totalCount}
          filter={
            <Filter fields={FILTER_FIELDS} values={filterValues} onValuesChange={setFilterValues} />
          }
        />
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
      {openedTemplate !== null && (
        <MailTemplateDrawer
          key={openedTemplate.id}
          template={openedTemplate}
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          fallbackFocusRef={listRef}
        />
      )}
    </>
  );
}
