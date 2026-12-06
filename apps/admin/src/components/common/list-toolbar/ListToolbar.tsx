import type { ReactNode } from "react";

import { cn } from "@/utils/cn";

interface ListToolbarProps {
  totalCount: number | undefined;
  actions?: ReactNode;
  filter?: ReactNode;
  children?: ReactNode;
}

export function ListToolbar({ totalCount, actions, filter, children }: ListToolbarProps) {
  return (
    <div className="rounded-10 border border-stroke-subtle">
      <div
        className={cn(
          "flex items-center gap-24 px-16 py-12",
          filter && "border-b border-stroke-subtle"
        )}
      >
        <div className="flex min-h-[30px] min-w-0 flex-1 items-center gap-16">
          <p className="flex shrink-0 items-center gap-4 text-label-md whitespace-nowrap">
            <span className="font-label-bold text-object-normal">전체</span>
            <span className="font-label-subtle text-object-alternative">{totalCount}</span>
          </p>
          {children}
        </div>
        {actions}
      </div>
      {filter && <div className="min-h-48 px-16 py-10">{filter}</div>}
    </div>
  );
}
