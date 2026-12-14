import { useLayoutEffect, useRef } from "react";

import { FilterAddButton } from "./FilterAddButton";
import { FilterChip } from "./FilterChip";
import { normalizeFilterValues, normalizeRawFilterValues } from "./normalizeFilterValues";
import type { FilterField, FilterValues, RawFilterValues } from "./types";

interface FilterProps<TFields extends readonly FilterField[]> {
  fields: TFields;
  values: FilterValues<TFields>;
  onValuesChange: (values: FilterValues<TFields>) => void;
  disabled?: boolean;
}

export function Filter<const TFields extends readonly FilterField[]>({
  fields,
  values,
  onValuesChange,
  disabled = false,
}: FilterProps<TFields>) {
  const chipRefs = useRef(new Map<string, HTMLButtonElement>());
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const pendingFocusRef = useRef<{
    removedFieldId: string;
    nextFieldId: string | undefined;
  } | null>(null);

  // 필드 구성을 알 수 없어 FilterValues를 계산할 수 없으므로 RawFilterValues로 다룬다.
  const rawValues = values as RawFilterValues;

  // 칩이 빠지고 필터 추가 버튼이 활성화된 뒤에 포커스해야 해서, 부모가 제거를 반영한 렌더링 후에 옮긴다.
  useLayoutEffect(() => {
    const pending = pendingFocusRef.current;
    if (pending === null || pending.removedFieldId in rawValues) return;
    pendingFocusRef.current = null;
    const nextChip = pending.nextFieldId ? chipRefs.current.get(pending.nextFieldId) : undefined;
    (nextChip ?? addButtonRef.current)?.focus();
  });

  const normalizedValues = normalizeRawFilterValues(fields, rawValues);

  const addedFields = Object.keys(normalizedValues)
    .map((fieldId) => fields.find((field) => field.id === fieldId))
    .filter((field) => field !== undefined);

  const addableFields = fields.filter((field) => !(field.id in normalizedValues));

  const changeValues = (nextValues: RawFilterValues) => {
    if (disabled) return;
    onValuesChange(normalizeFilterValues(fields, nextValues));
  };

  const handleAddFilter = (fieldId: string) => {
    const field = fields.find((field) => field.id === fieldId);
    changeValues({
      ...normalizedValues,
      [fieldId]: field?.selectionMode === "single" ? null : [],
    });
  };

  const handleRemoveFilter = (fieldId: string) => {
    const nextField = addedFields[addedFields.findIndex((field) => field.id === fieldId) + 1];
    pendingFocusRef.current = {
      removedFieldId: fieldId,
      nextFieldId: nextField?.id,
    };
    changeValues(
      Object.fromEntries(Object.entries(normalizedValues).filter(([id]) => id !== fieldId))
    );
  };

  const handleChangeValue = (fieldId: string, value: RawFilterValues[string]) => {
    changeValues({ ...normalizedValues, [fieldId]: value });
  };

  // 마지막 필터를 추가하면 트리거가 비활성화되어 Radix의 포커스 복귀가 실패하므로 마지막 칩으로 옮긴다.
  const handleAddButtonCloseAutoFocus = (event: Event) => {
    if (addableFields.length > 0) return;
    event.preventDefault();
    const lastField = addedFields.at(-1);
    if (lastField) chipRefs.current.get(lastField.id)?.focus();
  };

  return (
    <div className="flex flex-row items-center gap-8">
      {addedFields.map((field) => (
        <FilterChip
          key={field.id}
          ref={(element) => {
            if (element) chipRefs.current.set(field.id, element);
            else chipRefs.current.delete(field.id);
          }}
          field={field}
          value={normalizedValues[field.id] ?? null}
          onChange={(value) => handleChangeValue(field.id, value)}
          onRemove={() => handleRemoveFilter(field.id)}
          disabled={disabled}
        />
      ))}
      <FilterAddButton
        ref={addButtonRef}
        fields={addableFields}
        onAdd={handleAddFilter}
        onCloseAutoFocus={handleAddButtonCloseAutoFocus}
        disabled={disabled}
      />
    </div>
  );
}
