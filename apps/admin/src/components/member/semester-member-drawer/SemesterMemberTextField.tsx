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
  required?: boolean;
  type?: ComponentProps<typeof TextField.Input>["type"];
  inputMode?: ComponentProps<typeof TextField.Input>["inputMode"];
}

export function SemesterMemberTextField({
  name,
  label,
  placeholder,
  required,
  type,
  inputMode,
}: SemesterMemberTextFieldProps) {
  const { control } = useFormContext<SemesterMemberFormValues>();
  const {
    field: { ref, value, onChange, onBlur },
  } = useController({ name, control });

  return (
    <TextField readonly required={required}>
      <TextField.Label>{label}</TextField.Label>
      <TextField.Input
        ref={ref}
        name={name}
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        value={value ?? ""}
        onChange={onChange}
        onBlur={onBlur}
      />
    </TextField>
  );
}
