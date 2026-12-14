import type { ReactNode, Ref } from "react";

import { LabelButton } from "@jects/jds";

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
