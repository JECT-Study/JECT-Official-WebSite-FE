import { hashKey, type QueryKey } from "@tanstack/react-query";

import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";

export async function invalidateDeletedMember(deletedDetailKey: QueryKey) {
  const queryKey = memberQueries.all();
  const deletedDetailHash = hashKey(deletedDetailKey);
  await queryClient.cancelQueries({ queryKey });
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey,
      predicate: (query) => query.queryHash !== deletedDetailHash,
    }),
    queryClient.invalidateQueries({ queryKey: deletedDetailKey, refetchType: "none" }),
  ]);
}
