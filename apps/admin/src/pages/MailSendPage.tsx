import { useRef } from "react";

import { BlockButton, EmptyState } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";

import { mailQueries } from "@/apis/mail/queries";
import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { PageSection } from "@/components/layout/PageSection";
import { MailRecruitsTable } from "@/components/mail/mail-recruits-table/MailRecruitsTable";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";

export default function MailSendPage() {
  const listRef = useRef<HTMLDivElement>(null);
  const { data, isPending, isLoadingError, refetch } = useQuery({
    ...mailQueries.recruits(),
    meta: { refetchErrorToast: TOAST_CONTENT.loadRecruitsFailed },
  });
  const listLoading = useDelayedLoading(isPending);
  const recruits = data ?? [];

  const handleRetry = () => {
    listRef.current?.focus();
    void refetch();
  };

  return (
    <>
      <title>{PAGE_TITLE.mailSend}</title>
      <PageSection
        title="공고 목록"
        actions={
          <BlockButton
            hierarchy="primary"
            variant="outlined"
            size="sm"
            prefixIcon="clock-3"
            disabled
          >
            변경 이력
          </BlockButton>
        }
      >
        <ListToolbar totalCount={data?.length} />
        <div ref={listRef} tabIndex={-1} className="flex flex-col items-center gap-10 outline-none">
          {!listLoading.isLoading && isLoadingError ? (
            <LoadErrorState {...EMPTY_STATE_CONTENT.recruitsLoadFailed} onRetry={handleRetry} />
          ) : !listLoading.isLoading && recruits.length === 0 ? (
            <EmptyState {...EMPTY_STATE_CONTENT.recruitsEmpty} />
          ) : (
            <MailRecruitsTable recruits={recruits} loading={listLoading} />
          )}
        </div>
      </PageSection>
    </>
  );
}
