import { useMemo, useRef, useState } from "react";

import { hasErrorCode } from "@ject/api-client";
import { showDialog } from "@ject/ui/dialog";
import { BlockButton, ContentBadge, EmptyState, type ThemeVariant } from "@jects/jds";
import { keepPreviousData, useInfiniteQuery, useIsMutating, useQuery } from "@tanstack/react-query";
import type { RowSelectionState } from "@tanstack/react-table";

import type { AccountListParams } from "@/apis/account/api";
import { accountMutationKeys, accountQueries } from "@/apis/account/queries";
import type { Account } from "@/apis/account/schemas";
import { authQueries } from "@/apis/auth/queries";
import { AccountCreateDrawer } from "@/components/account/account-create-drawer/AccountCreateDrawer";
import { AccountDrawer } from "@/components/account/account-drawer/AccountDrawer";
import {
  createDataTableColumnHelper,
  DataTable,
  deselectRows,
  EmptyValue,
  useDataTable,
} from "@/components/common/data-table";
import { Filter } from "@/components/common/filter/Filter";
import type {
  FilterField,
  FilterOptionValue,
  FilterValues,
} from "@/components/common/filter/types";
import { useFilterSearchParams } from "@/components/common/filter/useFilterSearchParams";
import { ListToolbar } from "@/components/common/list-toolbar/ListToolbar";
import { SelectionCount } from "@/components/common/list-toolbar/SelectionCount";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { LoadMoreButton } from "@/components/common/load-more-button/LoadMoreButton";
import { PageSection } from "@/components/layout/PageSection";
import {
  ACCOUNT_PAGE_SIZE,
  ACCOUNT_ROLE_LABELS,
  ACCOUNT_ROLES,
  ACCOUNT_STATUS_LABELS,
  ACCOUNT_STATUSES,
  type AccountRole,
} from "@/constants/account";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";
import { useDeactivateAccountsMutation } from "@/hooks/account/useDeactivateAccountsMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import { showToast } from "@/utils/showToast";
import { toOptions } from "@/utils/toOptions";

const ACCOUNT_FILTER_FIELDS = [
  {
    id: "role",
    label: "계정 유형",
    options: toOptions(ACCOUNT_ROLES, ACCOUNT_ROLE_LABELS),
  },
  {
    id: "status",
    label: "상태",
    options: toOptions(ACCOUNT_STATUSES, ACCOUNT_STATUS_LABELS),
  },
] as const satisfies readonly FilterField[];

type AccountFilterValues = FilterValues<typeof ACCOUNT_FILTER_FIELDS>;

function pickAllowed<T extends string>(allowed: readonly T[], selected: FilterOptionValue[] = []) {
  return allowed.filter((value) => selected.includes(value));
}

function toAccountListFilter(
  values: AccountFilterValues
): Pick<AccountListParams, "roles" | "statuses"> {
  return {
    roles: pickAllowed(ACCOUNT_ROLES, values.role),
    statuses: pickAllowed(ACCOUNT_STATUSES, values.status),
  };
}

const ROLE_VARIANTS: Record<AccountRole, ThemeVariant> = {
  ADMIN: "teal",
  OPERATIONS: "lime",
  SUPPORTER: "purple",
};

const columnHelper = createDataTableColumnHelper<Account>();

const accountColumns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "이름",
    cell: (info) => info.getValue() ?? <EmptyValue />,
    meta: { cellType: "title", getDescription: (account) => account.email },
  }),
  columnHelper.accessor("role", {
    header: "관리자 계정 유형",
    meta: { skeletonShape: { width: 48, height: 22, radius: "4" } },
    cell: (info) => (
      <ContentBadge size="sm" variant={ROLE_VARIANTS[info.getValue()]} badgeStyle="alpha">
        {ACCOUNT_ROLE_LABELS[info.getValue()]}
      </ContentBadge>
    ),
  }),
  columnHelper.accessor("status", {
    header: "상태",
    meta: { skeletonShape: { width: 48, height: 22, radius: "4" } },
    cell: (info) => (
      <ContentBadge
        size="sm"
        hierarchy={info.getValue() === "ACTIVE" ? "primary" : "secondary"}
        badgeStyle="solid"
      >
        {ACCOUNT_STATUS_LABELS[info.getValue()]}
      </ContentBadge>
    ),
  }),
]);

function getAccountRowId(account: Account) {
  return String(account.id);
}

export default function AccountsPage() {
  const { data: authInfo } = useQuery(authQueries.info());
  const isAdmin = authInfo?.isAdmin ?? false;
  const [filterValues, setFilterValues] = useFilterSearchParams(ACCOUNT_FILTER_FIELDS);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
  const [openedAccount, setOpenedAccount] = useState<Account | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const {
    data,
    error,
    isPending,
    isError,
    isPlaceholderData,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    ...accountQueries.list(toAccountListFilter(filterValues)),
    placeholderData: keepPreviousData,
    meta: { refetchErrorToast: TOAST_CONTENT.loadAccountsFailed },
  });
  const listLoading = useDelayedLoading(isPending || isPlaceholderData);
  const { mutateAsync: deactivateAccounts } = useDeactivateAccountsMutation();
  const isDeactivating = useIsMutating({ mutationKey: accountMutationKeys.deactivate() }) > 0;
  const listRef = useRef<HTMLDivElement>(null);
  const selectedIds = Object.keys(rowSelection).map(Number);
  const hasSelection = selectedIds.length > 0;
  const accounts = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);
  const totalCount = data?.pages.at(-1)?.totalCount;
  // 수정 후 필터 조건에서 벗어나 목록에 없어도 드로어를 유지하도록 연 시점의 계정으로 대신한다.
  const drawerAccount =
    openedAccount && (accounts.find(({ id }) => id === openedAccount.id) ?? openedAccount);
  const isEmpty = data?.pages[0].content.length === 0;
  const isForbidden = hasErrorCode(error, "GLOBAL-7");
  // 이전 조건의 행이 보이는 동안 선택하면 화면에 없는 계정이 비활성화 대상이 되므로 막는다.
  const canSelectAccount = (account: Account) => !isPlaceholderData && account.status === "ACTIVE";

  const handleFilterChange = (values: AccountFilterValues) => {
    setFilterValues(values);
    setRowSelection({});
  };

  const handleOpenDeactivateDialog = () => {
    const ids = selectedIds;
    if (authInfo && ids.includes(authInfo.memberId)) {
      showToast(TOAST_CONTENT.deactivateSelfNotAllowed);
      return;
    }
    void showDialog(DIALOG_CONTENT.deactivateAccounts(ids.length), {
      onPrimaryClick: () =>
        deactivateAccounts(ids, {
          // 요청 중에 새로 선택한 계정은 남기도록 요청한 계정만 선택에서 뺀다.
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

  const handleAddAccount = () => {
    setIsCreateDrawerOpen(true);
  };

  const handleRowClick = (account: Account) => {
    setOpenedAccount(account);
    setIsDrawerOpen(true);
  };

  const table = useDataTable({
    data: accounts,
    columns: accountColumns,
    getRowId: getAccountRowId,
    selection: isAdmin
      ? { rowSelection, onRowSelectionChange: setRowSelection, canSelect: canSelectAccount }
      : undefined,
    rowClick: { onRowClick: handleRowClick },
  });

  return (
    <>
      <title>{PAGE_TITLE.accounts}</title>
      <PageSection title="관리자 계정 목록">
        <ListToolbar
          // TODO: 백엔드가 필터와 무관한 전체 수 필드를 추가하면 교체한다.
          totalCount={totalCount}
          filter={
            <Filter
              fields={ACCOUNT_FILTER_FIELDS}
              values={filterValues}
              onValuesChange={handleFilterChange}
            />
          }
          actions={
            hasSelection && (
              <BlockButton
                hierarchy="secondary"
                variant="outlined"
                size="sm"
                disabled={isDeactivating}
                onClick={handleOpenDeactivateDialog}
              >
                비활성화
              </BlockButton>
            )
          }
        >
          <div className="flex items-center gap-12">
            {isAdmin && (
              <BlockButton
                hierarchy="primary"
                variant="solid"
                size="sm"
                prefixIcon="plus"
                onClick={handleAddAccount}
              >
                계정 추가
              </BlockButton>
            )}
            {hasSelection && <SelectionCount count={selectedIds.length} />}
          </div>
        </ListToolbar>
        <div ref={listRef} tabIndex={-1} className="flex flex-col items-center gap-10 outline-none">
          {isForbidden ? (
            <EmptyState {...EMPTY_STATE_CONTENT.accountsForbidden} />
          ) : !listLoading.isLoading && !data ? (
            isError && (
              <LoadErrorState {...EMPTY_STATE_CONTENT.accountsLoadFailed} onRetry={handleRetry} />
            )
          ) : !listLoading.isLoading && isEmpty ? (
            <EmptyState {...EMPTY_STATE_CONTENT.accountsEmpty} />
          ) : (
            <>
              <DataTable table={table} loading={listLoading} skeletonRowCount={ACCOUNT_PAGE_SIZE} />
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
      {drawerAccount && (
        <AccountDrawer
          key={drawerAccount.id}
          account={drawerAccount}
          canEdit={isAdmin}
          isSelf={drawerAccount.id === authInfo?.memberId}
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          fallbackFocusRef={listRef}
        />
      )}
      {isAdmin && (
        <AccountCreateDrawer
          open={isCreateDrawerOpen}
          onClose={() => setIsCreateDrawerOpen(false)}
          fallbackFocusRef={listRef}
        />
      )}
    </>
  );
}
