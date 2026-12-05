import { useSearchParams } from "react-router-dom";

import { normalizeFilterValues, toFilterValueArray } from "./normalizeFilterValues";
import type { FilterField, FilterOptionValue, FilterValues, RawFilterValues } from "./types";

interface SetValuesOptions {
  resetKeys?: readonly string[];
}

const toParam = (value: FilterOptionValue) => String(value).toLowerCase();

// 칩만 추가하고 선택하지 않은 필터는 빈 값(`?fieldId=`)으로 남겨 칩을 유지한다.
function parseFilterValues<const TFields extends readonly FilterField[]>(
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

function toSearchParams(
  fields: readonly FilterField[],
  searchParams: URLSearchParams,
  filterValues: RawFilterValues
) {
  const nextParams = new URLSearchParams(searchParams);
  fields.forEach(({ id }) => nextParams.delete(id));

  Object.entries(filterValues).forEach(([fieldId, value]) => {
    const selected = toFilterValueArray(value);
    if (selected.length === 0) {
      nextParams.append(fieldId, "");
      return;
    }
    selected.forEach((option) => nextParams.append(fieldId, toParam(option)));
  });

  return nextParams;
}

/**
 * 필터 값을 URL 쿼리에 저장해 새로고침하거나 이전 페이지로 이동해도 필터 상태를 복원한다.
 * 옵션 값은 소문자로 변환해 기록한 뒤 대문자로 복원하므로 대문자 문자열과 숫자만 사용한다.
 */
export function useFilterSearchParams<const TFields extends readonly FilterField[]>(
  fields: TFields
) {
  const [searchParams, setSearchParams] = useSearchParams();
  const values = parseFilterValues(fields, searchParams);

  // 같은 렌더에서 setSearchParams를 재호출하면 앞의 변경을 덮어쓰므로 함께 지울 쿼리를 받는다.
  const setValues = (
    nextValues: FilterValues<TFields>,
    { resetKeys = [] }: SetValuesOptions = {}
  ) => {
    const nextParams = toSearchParams(fields, searchParams, nextValues as RawFilterValues);
    resetKeys.forEach((key) => nextParams.delete(key));
    setSearchParams(nextParams, { replace: true });
  };

  return [values, setValues] as const;
}
