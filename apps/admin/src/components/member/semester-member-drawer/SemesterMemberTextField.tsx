import type { ComponentProps } from "react";

import { TextField } from "@jects/jds";
import { useController, useFormContext } from "react-hook-form";

import type { SemesterMemberFormValues } from "./schemas";

type SemesterMemberTextName =
  | "semesterName"
  | "name"
  | "phoneNumber"
  | "email"
  | "activityCertNumber"
  | "firstReview"
  | "secondReview";

interface SemesterMemberTextFieldProps {
  name: SemesterMemberTextName;
  label: string;
  placeholder: string;
  readonly: boolean;
  required?: boolean;
  maxLength?: number;
  type?: ComponentProps<typeof TextField.Input>["type"];
  inputMode?: ComponentProps<typeof TextField.Input>["inputMode"];
}

export function SemesterMemberTextField({
  name,
  label,
  placeholder,
  readonly,
  required,
  maxLength,
  type,
  inputMode,
}: SemesterMemberTextFieldProps) {
  const { control } = useFormContext<SemesterMemberFormValues>();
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
