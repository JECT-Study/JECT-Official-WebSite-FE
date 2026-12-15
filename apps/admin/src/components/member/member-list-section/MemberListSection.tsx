import { type ReactNode, type RefObject, useMemo, useState } from "react";

import { showDialog } from "@ject/ui/dialog";
import { BlockButton, EmptyState } from "@jects/jds";
import { useMediaQueryFlags } from "@jects/jds/hooks";
import {
  type InfiniteData,
  type UseInfiniteQueryResult,
  useIsMutating,
} from "@tanstack/react-query";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";

import { memberMutationKeys } from "@/apis/member/queries";
import { deselectRows } from "@/components/common/data-table";
import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { SelectionCount } from "@/components/common/list-toolbar/SelectionCount";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { LoadMoreButton } from "@/components/common/load-more-button/LoadMoreButton";
import { PageSection } from "@/components/layout/PageSection";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { MEMBER_PAGE_SIZE } from "@/constants/member";
import { useDeleteMembersMutation } from "@/hooks/member/useDeleteMembersMutation";
import { type DelayedLoading, useDelayedLoading } from "@/hooks/useDelayedLoading";

interface MemberPage<TMember> {
  content: TMember[];
  totalCount: number;
}

export interface MemberTableProps<TMember> {
  members: TMember[];
  loading: DelayedLoading;
  skeletonRowCount: number;
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
}

interface MemberListSectionProps<TMember> {
  query: UseInfiniteQueryResult<InfiniteData<MemberPage<TMember>>>;
  deleteMembers: (memberActivityIds: number[]) => Promise<number>;
  filter?: ReactNode;
  actions?: ReactNode;
  isFiltered?: boolean;
  selectionResetKey?: string;
  onAddMember: () => void;
  listRef: RefObject<HTMLDivElement | null>;
  children: (tableProps: MemberTableProps<TMember>) => ReactNode;
}

export function MemberListSection<TMember>({
  query,
  deleteMembers,
  filter,
  actions,
  isFiltered = false,
  selectionResetKey,
  onAddMember,
  listRef,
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
  const { isDesktop } = useMediaQueryFlags();
  const listLoading = useDelayedLoading(isPending || isPlaceholderData);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [prevSelectionResetKey, setPrevSelectionResetKey] = useState(selectionResetKey);
  const { mutateAsync: deleteSelectedMembers } = useDeleteMembersMutation(deleteMembers);
  const isDeleting = useIsMutating({ mutationKey: memberMutationKeys.deleteMembers() }) > 0;
  const members = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);
  const totalCount = data?.pages.at(-1)?.totalCount;
  const isEmpty = data?.pages[0].content.length === 0;
  const selectedIds = Object.keys(rowSelection).map(Number);
  const showsSelectionActions = isDesktop && selectedIds.length > 0;

  if (selectionResetKey !== prevSelectionResetKey) {
    setPrevSelectionResetKey(selectionResetKey);
    setRowSelection({});
  }

  const openDeleteDialog = () => {
    const ids = selectedIds;
    void showDialog(DIALOG_CONTENT.deleteMembers, {
      onPrimaryClick: () =>
        deleteSelectedMembers(ids, {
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

  return (
    <PageSection title="구성원 목록" actions={actions}>
      <ListToolbar
        totalCount={totalCount}
        filter={filter}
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
              onClick={onAddMember}
            >
              구성원 추가
            </BlockButton>
          )}
          {showsSelectionActions && <SelectionCount count={selectedIds.length} />}
        </div>
      </ListToolbar>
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
            {children({
              members,
              loading: listLoading,
              skeletonRowCount: MEMBER_PAGE_SIZE,
              rowSelection,
              onRowSelectionChange: setRowSelection,
            })}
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
