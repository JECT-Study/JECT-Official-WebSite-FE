import { hashKey } from "@tanstack/react-query";

import { applyQueries } from "@/apis/apply/queries";
import { queryClient } from "@/apis/queryClient";
import { recruitQueries } from "@/apis/recruit/queries";

export async function invalidateDeletedApply(applyId: number) {
  const queryKey = applyQueries.all();
  const deletedDetailKey = applyQueries.detail(applyId).queryKey;
  const deletedDetailHash = hashKey(deletedDetailKey);
  await queryClient.cancelQueries({ queryKey });
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey,
      predicate: (query) => query.queryHash !== deletedDetailHash,
    }),
    // 드로어가 닫히기 전이라 삭제된 지원서의 상세가 활성 상태이므로, 지금 재조회해 APPLY-1이 나지 않게 stale로만 표시한다.
    queryClient.invalidateQueries({ queryKey: deletedDetailKey, refetchType: "none" }),
    queryClient.invalidateQueries({ queryKey: recruitQueries.all() }),
  ]);
}
