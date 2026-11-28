import { BlockButton, IconButton } from "@jects/jds";
import { Dialog } from "radix-ui";

import { useDialogOpenerFocus } from "@/hooks/useDialogOpenerFocus";

interface WaitlistOrderModalProps {
  open: boolean;
  onClose: () => void;
}

export default function WaitlistOrderModal({ open, onClose }: WaitlistOrderModalProps) {
  const openerFocus = useDialogOpenerFocus();
  // TODO: 예비번호 목록 조회 결과의 개수로 바꾼다.
  const waitlistCount = 0;

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-curtain fixed inset-0 z-raised bg-curtain-static-dim" />
        <Dialog.Content
          onInteractOutside={(event) => event.preventDefault()}
          {...openerFocus}
          className="sheet-curtain fixed top-1/2 left-1/2 z-raised flex max-h-[calc(100dvh-2rem)] w-[696px] max-w-[calc(100%-2rem)] -translate-1/2 flex-col rounded-12 bg-surface-static-shallow"
        >
          <div className="flex items-center gap-16 px-margin-xl pt-24 pb-8">
            <div className="flex min-w-0 flex-1 items-center gap-12">
              <Dialog.Title className="text-title-2 font-title-subtle text-object-boldest">
                예비번호 리스트 조정
              </Dialog.Title>
              <span className="text-label-sm font-label-normal text-object-bold">
                {waitlistCount}개의 항목
              </span>
            </div>
            <Dialog.Close asChild>
              <IconButton hierarchy="tertiary" size="2xl" icon="x" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="px-margin-xl pt-4 pb-16 text-label-md font-label-normal text-object-bold">
            드래그로 예비번호 순서를 변경할 수 있어요.
          </Dialog.Description>
          <div className="flex min-h-0 flex-1 flex-col items-center gap-16 px-margin-xl pt-8 pb-24">
            {/* TODO: 예비번호 표 */}
            <div className="min-h-0 w-full flex-1" />
            <div className="flex gap-16">
              <Dialog.Close asChild>
                <BlockButton hierarchy="secondary" variant="outlined" size="md">
                  취소
                </BlockButton>
              </Dialog.Close>
              <BlockButton size="md">변경사항 저장</BlockButton>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
