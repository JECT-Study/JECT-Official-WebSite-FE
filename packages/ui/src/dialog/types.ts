import type { ReactNode, RefObject } from "react";

import type { AlertDialogContentProps } from "@jects/jds";

export interface DialogContent {
  header: string;
  body: ReactNode;
  primaryLabel: string;
  secondaryLabel?: string;
  destructive?: boolean;
}

export type DialogAction = "primary" | "secondary";

type DialogHandler = () => void | PromiseLike<unknown>;

export interface DialogOptions extends Pick<AlertDialogContentProps, "closeOnInteractOutside"> {
  onPrimaryClick?: DialogHandler;
  onSecondaryClick?: DialogHandler;
  /** 다이얼로그를 연 요소가 사라지거나 비활성화되어 포커스를 돌려줄 수 없을 때 대신 포커스한다. */
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}
