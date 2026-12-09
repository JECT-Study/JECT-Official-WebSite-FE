import { type ReactNode, useMemo, useRef } from "react";

import { EmptyState } from "@jects/jds";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { LoadMoreButton } from "@/components/common/load-more-button/LoadMoreButton";
import { PageSection } from "@/components/layout/PageSection";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { type DelayedLoading, useDelayedLoading } from "@/hooks/useDelayedLoading";

interface MemberPage<TMember> {
  content: TMember[];
  totalCount: number;
}

interface MemberListSectionProps<TMember> {
  query: UseInfiniteQueryResult<InfiniteData<MemberPage<TMember>>>;
  filter?: ReactNode;
  isFiltered?: boolean;
  children: (members: TMember[], loading: DelayedLoading) => ReactNode;
}

export function MemberListSection<TMember>({
  query,
  filter,
  isFiltered = false,
  children,
}: MemberListSectionProps<TMember>) {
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
  } = query;
  const listLoading = useDelayedLoading(isPending || isPlaceholderData);
  const listRef = useRef<HTMLDivElement>(null);
  const members = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);
  const totalCount = data?.pages.at(-1)?.totalCount;
  const isEmpty = data?.pages[0].content.length === 0;

  const handleRetry = () => {
    listRef.current?.focus();
    void refetch();
  };

  const handleLoadMore = () => {
    void fetchNextPage({ cancelRefetch: false });
  };

  return (
    <PageSection title="구성원 목록">
      <ListToolbar totalCount={totalCount} filter={filter} />
      <div ref={listRef} tabIndex={-1} className="flex flex-col items-center gap-10 outline-none">
        {!listLoading.isLoading && !data ? (
          isError && (
            <LoadErrorState {...EMPTY_STATE_CONTENT.membersLoadFailed} onRetry={handleRetry} />
          )
        ) : !listLoading.isLoading && isEmpty ? (
          <EmptyState
            {...(isFiltered
              ? EMPTY_STATE_CONTENT.membersFilteredEmpty
              : EMPTY_STATE_CONTENT.membersEmpty)}
          />
        ) : (
          <>
            {children(members, listLoading)}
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
  );
}
