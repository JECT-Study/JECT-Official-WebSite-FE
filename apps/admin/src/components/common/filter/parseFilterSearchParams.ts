import { normalizeFilterValues, toFilterValueArray } from "./normalizeFilterValues";
import type { FilterField, FilterValues, RawFilterValues } from "./types";

/** 쿼리 파라미터는 소문자로, 옵션 값은 대문자로 다루므로 옵션 값이 대문자 enum인 필드에만 사용한다. */
export function parseFilterSearchParams<const TFields extends readonly FilterField[]>(
  fields: TFields,
  searchParams: URLSearchParams
): FilterValues<TFields> {
  const values = Object.fromEntries(
    [...new Set(searchParams.keys())].map((fieldId) => [
      fieldId,
      searchParams.getAll(fieldId).map((param) => param.toUpperCase()),
    ])
  );

  return normalizeFilterValues(fields, values);
}

// 칩만 추가하고 고르지 않은 필터는 빈 값(`?careerDetails=`)으로 남겨 칩을 유지한다.
export function toFilterSearchParams<const TFields extends readonly FilterField[]>(
  fields: TFields,
  searchParams: URLSearchParams,
  filterValues: FilterValues<TFields>
) {
  const nextParams = new URLSearchParams(searchParams);
  fields.forEach(({ id }) => nextParams.delete(id));

  Object.entries(filterValues as RawFilterValues).forEach(([fieldId, value]) => {
    const selected = toFilterValueArray(value);
    if (selected.length === 0) {
      nextParams.append(fieldId, "");
      return;
    }
    selected.forEach((option) => nextParams.append(fieldId, String(option).toLowerCase()));
  });

  return nextParams;
}
