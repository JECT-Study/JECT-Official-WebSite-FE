import type { RefObject } from "react";

import { create } from "zustand";
import { combine } from "zustand/middleware";

import type { DialogAction, DialogContent, DialogOptions } from "./types";

const DIALOG_CLOSE_DELAY_MS = 200;

interface DialogState {
  open: boolean;
  pendingAction: DialogAction | null;
  content: DialogContent | null;
  options: DialogOptions;
  resolve: ((action: DialogAction | null) => void) | null;
  opener: HTMLElement | null;
}

const initialState: DialogState = {
  open: false,
  pendingAction: null,
  content: null,
  options: {},
  resolve: null,
  opener: null,
};

let clearTimer: ReturnType<typeof setTimeout> | null = null;

function cancelClear() {
  if (clearTimer) clearTimeout(clearTimer);
  clearTimer = null;
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as { then?: unknown } | null | undefined)?.then === "function";
}

// JDS AlertDialog는 트리거 없이 열면 닫힐 때 포커스를 돌려주지 않아 직접 복원한다.
function restoreFocus(
  opener: HTMLElement | null,
  fallbackFocusRef?: RefObject<HTMLElement | null>
) {
  opener?.focus({ preventScroll: true });
  if (document.activeElement !== opener) fallbackFocusRef?.current?.focus({ preventScroll: true });
}

export const useDialogStore = create(
  combine(initialState, (set, get) => {
    let latestShowId = 0;
    const settle = (action: DialogAction | null) => {
      if (!get().open) return;

      get().resolve?.(action);
      // 닫힘 애니메이션 동안 버튼이 다시 활성화되어 보이지 않도록 pendingAction은 내용과 함께 비운다.
      set({ open: false, resolve: null });

      cancelClear();
      clearTimer = setTimeout(() => {
        clearTimer = null;
        if (!get().open) {
          restoreFocus(get().opener, get().options.fallbackFocusRef);
          set({ content: null, options: {}, opener: null, pendingAction: null });
        }
      }, DIALOG_CLOSE_DELAY_MS);
    };

    return {
      show: async (content: DialogContent, options: DialogOptions = {}) => {
        const requestId = ++latestShowId;
        // 열려 있거나 닫히는 중인 다이얼로그는 닫힘 애니메이션과 포커스 복원이 끝난 뒤 새 다이얼로그로 바꾼다.
        if (get().open || clearTimer) {
          settle(null);
          await new Promise((resolve) => setTimeout(resolve, DIALOG_CLOSE_DELAY_MS));
          // 대기 중 다른 다이얼로그를 열었거나 닫기를 요청했으면 이 요청은 열지 않는다.
          if (requestId !== latestShowId) return null;
        }
        return new Promise<DialogAction | null>((resolve) => {
          cancelClear();
          get().resolve?.(null);
          const opener =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
          set({ open: true, pendingAction: null, content, options, resolve, opener });
        });
      },
      selectAction: async (action: DialogAction) => {
        const { pendingAction, options, resolve } = get();
        if (pendingAction || !resolve) return;

        const handler = action === "primary" ? options.onPrimaryClick : options.onSecondaryClick;
        try {
          const result = handler?.();
          if (isPromiseLike(result)) {
            if (get().resolve === resolve) set({ pendingAction: action });
            await result;
          }
        } catch {
          // 실패 안내는 핸들러가 담당한다.
          if (get().resolve === resolve) settle(null);
          return;
        }

        // 기다리는 동안 교체되거나 닫혔으면 새 다이얼로그를 건드리지 않는다.
        if (get().resolve === resolve) settle(action);
      },
      dismiss: () => {
        latestShowId++;
        settle(null);
      },
    };
  })
);

/**
 * 다이얼로그를 열고, 닫힐 때 사용자가 누른 버튼(`"primary"`, `"secondary"`)으로 resolve되는 Promise를 반환한다.
 * 버튼 핸들러가 Promise를 반환하면 끝날 때까지 누른 버튼은 로딩, 다른 버튼은 비활성화하고 Esc 키와 바깥 영역 클릭으로 닫히지 않게 한다.
 * 성공하면 그 버튼으로, 실패하면 `null`로 resolve하며 닫는다.
 * 기다리는 동안 다른 다이얼로그를 열거나 `dismissDialog`로 닫아도 핸들러는 계속 진행된다.
 * 버튼을 누르지 않고 닫히면 `null`로 resolve된다. 바깥 영역 클릭, Esc 키 입력, 다른 다이얼로그 열기, `dismissDialog` 호출이 해당한다.
 */
export function showDialog(content: DialogContent, options?: DialogOptions) {
  return useDialogStore.getState().show(content, options);
}

/**
 * 진행 중인 핸들러가 있어도 다이얼로그를 닫는다. 대기 중인 `showDialog`의 Promise는 `null`로 resolve된다.
 */
export function dismissDialog() {
  useDialogStore.getState().dismiss();
}
