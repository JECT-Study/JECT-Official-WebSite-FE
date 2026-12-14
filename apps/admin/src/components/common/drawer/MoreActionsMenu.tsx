import type { ReactNode } from "react";

import { DropdownMenu, IconButton } from "@jects/jds";

interface MoreActionsMenuProps {
  disabled: boolean;
  children: ReactNode;
}

export function MoreActionsMenu({ disabled, children }: MoreActionsMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton hierarchy="tertiary" size="lg" icon="ellipsis" disabled={disabled} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" sideOffset={12} className="z-floated w-[160px]">
        <DropdownMenu.Group>{children}</DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}
