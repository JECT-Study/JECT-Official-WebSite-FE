import { AlertDialog } from "@jects/jds";

import { useDialogStore } from "./dialogStore";

const DEFAULT_DIALOG_WIDTH = 500;

interface GlobalDialogProps {
  width?: number;
}

export function GlobalDialog({ width = DEFAULT_DIALOG_WIDTH }: GlobalDialogProps) {
  const { open, pendingAction, content, options, selectAction, dismiss } = useDialogStore();
  const isPending = pendingAction !== null;

  if (content === null) {
    return null;
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && dismiss()}>
      <AlertDialog.Content
        width={width}
        closeOnInteractOutside={!isPending && options.closeOnInteractOutside}
        closeOnEscapeKeyDown={!isPending}
      >
        <AlertDialog.Title>{content.header}</AlertDialog.Title>
        <AlertDialog.Description>{content.body}</AlertDialog.Description>
        <AlertDialog.Footer>
          {content.secondaryLabel && (
            <AlertDialog.Action
              hierarchy="secondary"
              disabled={pendingAction === "primary"}
              loading={pendingAction === "secondary"}
              onClick={() => void selectAction("secondary")}
            >
              {content.secondaryLabel}
            </AlertDialog.Action>
          )}
          <AlertDialog.Action
            {...(content.destructive && { feedback: "destructive" as const })}
            disabled={pendingAction === "secondary"}
            loading={pendingAction === "primary"}
            onClick={() => void selectAction("primary")}
          >
            {content.primaryLabel}
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
