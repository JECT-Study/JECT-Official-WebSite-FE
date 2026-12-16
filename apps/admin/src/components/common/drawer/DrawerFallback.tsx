import { EmptyState, Spinner } from "@jects/jds";

import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import type { EmptyStateContent } from "@/constants/emptyState";
import type { DelayedLoading } from "@/hooks/useDelayedLoading";
import { cn } from "@/utils/cn";

interface DrawerFallbackProps {
  loading: DelayedLoading;
  error: Error | null;
  emptyMessage?: EmptyStateContent;
  loadFailedMessage: EmptyStateContent;
  onRetry: () => void;
}

export function DrawerFallback({
  loading,
  error,
  emptyMessage,
  loadFailedMessage,
  onRetry,
}: DrawerFallbackProps) {
  if (loading.isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner size="xl" className={cn(!loading.isVisible && "invisible")} />
      </div>
    );
  }

  if (!emptyMessage && !error) return null;

  return (
    <div className="px-margin-lg pt-24 tablet:pt-32">
      {emptyMessage ? (
        <EmptyState {...emptyMessage} />
      ) : (
        <LoadErrorState {...loadFailedMessage} onRetry={onRetry} />
      )}
    </div>
  );
}
