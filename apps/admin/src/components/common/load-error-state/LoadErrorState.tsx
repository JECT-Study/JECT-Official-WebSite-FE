import { EmptyState } from "@jects/jds";

import type { EmptyStateContent } from "@/constants/emptyState";
import { cn } from "@/utils/cn";

interface LoadErrorStateProps extends EmptyStateContent {
  onRetry: () => void;
  className?: string;
}

export function LoadErrorState({ header, body, onRetry, className }: LoadErrorStateProps) {
  return (
    <EmptyState
      className={cn("[&_p]:whitespace-pre-line", className)}
      header={header}
      body={body}
      primaryAction={{ children: "다시 시도", onClick: onRetry }}
    />
  );
}
