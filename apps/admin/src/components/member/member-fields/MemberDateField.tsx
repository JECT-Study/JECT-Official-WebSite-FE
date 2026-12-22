import { useState } from "react";

import { DateField, type DateFieldInputState } from "@jects/jds";
import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  type PathValue,
  useController,
} from "react-hook-form";

import { isDateValue } from "./schemas";

interface MemberDateFieldProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string>,
> {
  control: Control<TValues>;
  name: TName;
  label: string;
  tooltip?: string;
  readonly?: boolean;
  disabled?: boolean;
}

export function MemberDateField<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string>,
>({
  control,
  name,
  label,
  tooltip,
  readonly = false,
  disabled,
}: MemberDateFieldProps<TValues, TName>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });
  const [confirmedValue, setConfirmedValue] = useState<string>(value ?? "");
  const isInputTextValue = typeof value === "string" && value !== "" && !isDateValue(value);

  if (typeof value === "string" && !isInputTextValue && value !== confirmedValue) {
    setConfirmedValue(value);
  }

  const applyInputState = ({
    inputValue,
    value: nextValue,
    error: inputError,
  }: DateFieldInputState) => {
    const isInputError = inputError === "incomplete" || inputError === "invalid";
    if (isInputError && inputValue !== value) {
      onChange(inputValue as PathValue<TValues, TName>);
      return;
    }
    if (!isInputError && isInputTextValue) onChange(nextValue as PathValue<TValues, TName>);
  };

  return (
    <DateField readonly={readonly} disabled={disabled} status={error ? "error" : "default"}>
      <DateField.Label tooltip={tooltip}>{label}</DateField.Label>
      <DateField.Input
        ref={ref}
        name={name}
        value={confirmedValue}
        onChange={onChange}
        onInputStateChange={applyInputState}
        onBlur={onBlur}
      />
      {error && <DateField.Helper>{error.message}</DateField.Helper>}
    </DateField>
  );
}
