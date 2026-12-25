import { toFilterValueArray } from "./normalizeFilterValues";
import type { RawFilterValues } from "./types";

type FilterCondition<TValues> = { [TId in keyof TValues]?: NonNullable<TValues[TId]> };

/** 칩만 추가하고 선택하지 않은 필터는 조건에서 제외해야 같은 쿼리 키로 유지된다. */
export function toFilterCondition<TValues extends RawFilterValues>(values: TValues) {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => toFilterValueArray(value).length > 0)
  ) as FilterCondition<TValues>;
}
