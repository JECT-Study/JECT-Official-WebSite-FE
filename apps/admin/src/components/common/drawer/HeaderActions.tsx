import type { ReactNode, Ref } from "react";

import { DropdownMenu, IconButton, LabelButton } from "@jects/jds";

interface ViewingActionsProps {
  disabled: boolean;
  editButtonRef?: Ref<HTMLButtonElement>;
  onEdit: () => void;
  children?: ReactNode;
}

export function ViewingActions({ disabled, editButtonRef, onEdit, children }: ViewingActionsProps) {
  return (
    <div className="flex items-center gap-16 max-tablet:hidden">
      <LabelButton
        ref={editButtonRef}
        hierarchy="tertiary"
        size="md"
        disabled={disabled}
        onClick={onEdit}
      >
        편집
      </LabelButton>
      {children}
    </div>
  );
}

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

interface EditingActionsProps {
  disabled: boolean;
  onCancel: () => void;
  onSave: () => void;
}

export function EditingActions({ disabled, onCancel, onSave }: EditingActionsProps) {
  return (
    <div className="flex items-center gap-16">
      <LabelButton hierarchy="tertiary" size="md" disabled={disabled} onClick={onCancel}>
        편집 취소
      </LabelButton>
      <LabelButton hierarchy="accent" size="md" disabled={disabled} onClick={onSave}>
        저장하기
      </LabelButton>
    </div>
  );
}
