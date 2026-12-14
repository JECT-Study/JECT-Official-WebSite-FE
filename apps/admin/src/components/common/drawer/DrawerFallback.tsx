import { EmptyState, Spinner } from "@jects/jds";

import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import type { EmptyStateContent } from "@/constants/emptyState";
import type { DelayedLoading } from "@/hooks/useDelayedLoading";
import { cn } from "@/utils/cn";

interface DrawerFallbackProps {
  loading: DelayedLoading;
  error: Error | null;
  isDeleted: boolean;
  deletedMessage: EmptyStateContent;
  loadFailedMessage: EmptyStateContent;
  onRetry: () => void;
}

export function DrawerFallback({
  loading,
  error,
  isDeleted,
  deletedMessage,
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

  if (!error) return null;

  return (
    <div className="px-margin-lg pt-24 tablet:pt-32">
      {isDeleted ? (
        <EmptyState {...deletedMessage} />
      ) : (
        <LoadErrorState {...loadFailedMessage} onRetry={onRetry} />
      )}
    </div>
  );
}
