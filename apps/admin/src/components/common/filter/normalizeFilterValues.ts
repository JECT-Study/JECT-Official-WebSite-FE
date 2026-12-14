import type { FilterField, FilterOptionValue, FilterValues, RawFilterValues } from "./types";

export function toFilterValueArray(value: RawFilterValues[string]) {
  return value == null ? [] : Array.isArray(value) ? value : [value];
}

export function normalizeRawFilterValues(
  fields: readonly FilterField[],
  values: RawFilterValues
): RawFilterValues {
  return Object.fromEntries(
    Object.entries(values).flatMap(([fieldId, value]) => {
      const field = fields.find((field) => field.id === fieldId);
      // 키의 값이 `undefined`이면 칩이 표시되지 않도록 키가 없는 것으로 처리한다.
      if (field === undefined || value === undefined) return [];

      const selectedValues = toFilterValueArray(value).map(String);
      const normalized: FilterOptionValue[] = field.options
        .filter((option) => selectedValues.includes(String(option.value)))
        .map((option) => option.value);

      return [[fieldId, field.selectionMode === "single" ? (normalized[0] ?? null) : normalized]];
    })
  );
}

/**
 * `fields`에 없는 필드와 옵션 값은 제외하고, 옵션 값은 문자열로 비교해 정의된 원래 값으로 되돌린다.
 * 필드는 칩을 추가한 순서대로, 선택값은 옵션에 정의된 순서대로 반환한다. 단일 선택 필드는 첫 번째 값만 남긴다.
 * 아직 전달받지 못한 옵션 값도 제외하므로 옵션이 모두 준비된 뒤 `fields`를 전달해야 한다.
 */
export function normalizeFilterValues<const TFields extends readonly FilterField[]>(
  fields: TFields,
  values: RawFilterValues
): FilterValues<TFields> {
  return normalizeRawFilterValues(fields, values) as FilterValues<TFields>;
}
