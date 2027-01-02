import { useState } from "react";

import type { RowSelectionState } from "@tanstack/react-table";

/** resetKey가 바뀌면 선택을 비운다. 조회 조건을 넘겨 이전 조건에서 선택한 행이 작업 대상으로 남지 않게 한다. */
export function useRowSelection(resetKey?: string) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [prevResetKey, setPrevResetKey] = useState(resetKey);

  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setRowSelection({});
  }

  return [rowSelection, setRowSelection] as const;
}
