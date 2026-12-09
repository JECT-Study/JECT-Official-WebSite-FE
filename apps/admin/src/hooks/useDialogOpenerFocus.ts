import { type RefObject, useRef } from "react";

/**
 * Radix Dialog는 닫을 때 `Dialog.Trigger`로 포커스를 되돌린다.
 * 트리거 없이 열림 상태를 제어하는 경우 이 훅의 반환값을 `Dialog.Content`에 전달한다.
 * 연 요소가 사라지거나 비활성화되어 포커스할 수 없으면 `fallbackFocusRef`로 대신 포커스한다.
 */
export function useDialogOpenerFocus(fallbackFocusRef?: RefObject<HTMLElement | null>) {
  const openerRef = useRef<HTMLElement | null>(null);

  return {
    onOpenAutoFocus: () => {
      openerRef.current = document.activeElement as HTMLElement | null;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      const opener = openerRef.current;
      opener?.focus();
      if (document.activeElement !== opener)
        fallbackFocusRef?.current?.focus({ preventScroll: true });
    },
  };
}
