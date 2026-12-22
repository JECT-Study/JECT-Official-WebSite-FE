import type { ComponentProps } from "react";

import { TextField } from "@jects/jds";
import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  useController,
} from "react-hook-form";

interface MemberTextFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPathByValue<TValues, string>;
  label: string;
  placeholder: string;
  readonly?: boolean;
  required?: boolean;
  maxLength?: number;
  type?: ComponentProps<typeof TextField.Input>["type"];
  inputMode?: ComponentProps<typeof TextField.Input>["inputMode"];
}

export function MemberTextField<TValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  readonly = false,
  required,
  maxLength,
  type,
  inputMode,
}: MemberTextFieldProps<TValues>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });

  return (
    <TextField readonly={readonly} required={required} status={error ? "error" : "default"}>
      <TextField.Label>{label}</TextField.Label>
      <TextField.Input
        ref={ref}
        name={name}
        type={type}
        inputMode={inputMode}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value ?? ""}
        onChange={onChange}
        onBlur={onBlur}
        withClearButton
      />
      {error && (
        <TextField.Footer>
          <TextField.Helper>{error.message}</TextField.Helper>
        </TextField.Footer>
      )}
    </TextField>
  );
}
