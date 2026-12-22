import { MultiSelectField } from "@jects/jds";
import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  useController,
} from "react-hook-form";

import { INTERESTED_DOMAIN_LABELS } from "@/constants/apply";
import { toOptions } from "@/utils/toOptions";

import { MAX_INTERESTED_DOMAINS } from "./schemas";

const INTERESTED_DOMAIN_OPTIONS = toOptions(
  Object.keys(INTERESTED_DOMAIN_LABELS),
  INTERESTED_DOMAIN_LABELS
);

interface InterestedDomainsFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPathByValue<TValues, string[]>;
  readonly?: boolean;
}

export function InterestedDomainsField<TValues extends FieldValues>({
  control,
  name,
  readonly = false,
}: InterestedDomainsFieldProps<TValues>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });

  return (
    <MultiSelectField readonly={readonly} status={error ? "error" : "default"}>
      <MultiSelectField.Label tooltip={`최대 ${MAX_INTERESTED_DOMAINS}개까지 선택`}>
        관심 도메인
      </MultiSelectField.Label>
      <MultiSelectField.Input
        ref={ref}
        name={name}
        options={INTERESTED_DOMAIN_OPTIONS}
        placeholder="관심 도메인을 선택해주세요"
        maxValues={MAX_INTERESTED_DOMAINS}
        value={value ?? []}
        onChange={onChange}
        onBlur={onBlur}
      />
      {error && (
        <MultiSelectField.Footer>
          <MultiSelectField.Helper>{error.message}</MultiSelectField.Helper>
        </MultiSelectField.Footer>
      )}
    </MultiSelectField>
  );
}
