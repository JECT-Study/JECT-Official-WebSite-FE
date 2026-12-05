import type { ReactNode } from "react";

import { Tabs } from "@jects/jds";

import { cn } from "@/utils/cn";

interface ListToolbarProps {
  totalCount: number | undefined;
  filter?: ReactNode;
  children?: ReactNode;
}

export function ListToolbar({ totalCount, filter, children }: ListToolbarProps) {
  return (
    <div className="rounded-10 border border-stroke-subtle">
      <div
        className={cn(
          "flex items-center gap-16 px-16 py-12",
          filter && "border-b border-stroke-subtle"
        )}
      >
        <Tabs.Root variant="content" value="all">
          <Tabs.List>
            <Tabs.Trigger value="all" badge={totalCount}>
              전체
            </Tabs.Trigger>
          </Tabs.List>
        </Tabs.Root>
        {children}
      </div>
      {filter && <div className="min-h-48 px-16 py-10">{filter}</div>}
    </div>
  );
}
