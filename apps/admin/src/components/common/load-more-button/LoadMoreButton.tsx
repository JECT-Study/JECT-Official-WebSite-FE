import { BlockButton } from "@jects/jds";

interface LoadMoreButtonProps {
  isFetching: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

export function LoadMoreButton({
  isFetching,
  isFetchingNextPage,
  onLoadMore,
}: LoadMoreButtonProps) {
  return (
    <BlockButton
      hierarchy="primary"
      variant="hollow"
      size="md"
      suffixIcon="chevron-down"
      disabled={isFetching && !isFetchingNextPage}
      loading={isFetchingNextPage}
      onClick={onLoadMore}
    >
      목록 더보기
    </BlockButton>
  );
}
