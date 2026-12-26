import type { ReactNode, RefObject } from "react";

import { LocalNavigation } from "@jects/jds";
import { Dialog } from "radix-ui";

import { useDialogOpenerFocus } from "@/hooks/useDialogOpenerFocus";

interface DrawerProps {
  open: boolean;
  title: string;
  maxWidth?: number;
  headerAction?: ReactNode;
  onOpenChange: (open: boolean) => void;
  onCloseComplete?: () => void;
  children: ReactNode;
  /** 드로어를 연 요소가 사라지거나 비활성화되어 포커스를 돌려줄 수 없을 때 대신 포커스한다. */
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function Drawer({
  open,
  title,
  maxWidth = 700,
  headerAction,
  onOpenChange,
  onCloseComplete,
  children,
  fallbackFocusRef,
}: DrawerProps) {
  const openerFocus = useDialogOpenerFocus(fallbackFocusRef);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-curtain fixed inset-0 z-raised bg-curtain-static-dim" />
        <Dialog.Content
          aria-label={title}
          inert={!open}
          onInteractOutside={(event) => event.preventDefault()}
          {...openerFocus}
          onCloseAutoFocus={(event) => {
            openerFocus.onCloseAutoFocus(event);
            onCloseComplete?.();
          }}
          style={{ maxWidth }}
          className="sheet-panel fixed inset-y-0 right-0 z-raised flex w-full flex-col bg-surface-standard [--sheet-offset:100%]"
        >
          <div className="border-b border-b-stroke-alpha-subtler px-margin-lg pt-24 pb-8">
            <LocalNavigation
              nested
              stretched
              title={title}
              titleAs="h2"
              suffixAction={headerAction}
              onBackClick={() => onOpenChange(false)}
            />
          </div>
          <div className="flex-1 overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
