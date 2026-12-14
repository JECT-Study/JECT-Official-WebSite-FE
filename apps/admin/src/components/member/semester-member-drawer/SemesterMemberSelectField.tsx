import { SelectField, type SelectOption } from "@jects/jds";
import { useController, useFormContext } from "react-hook-form";

import type { SemesterMemberFormValues } from "./schemas";

type SemesterMemberSelectName =
  | "jobFamily"
  | "recruitTypeDetail"
  | "careerDetails"
  | "activityStatus"
  | "region"
  | "experiencePeriod";

interface SemesterMemberSelectOption<T extends string> extends SelectOption {
  value: T;
}

interface SemesterMemberSelectFieldProps<T extends SemesterMemberSelectName> {
  name: T;
  label: string;
  placeholder: string;
  options: SemesterMemberSelectOption<NonNullable<SemesterMemberFormValues[T]>>[];
  readonly: boolean;
  required?: boolean;
}

export function SemesterMemberSelectField<T extends SemesterMemberSelectName>({
  name,
  label,
  placeholder,
  options,
  readonly,
  required,
}: SemesterMemberSelectFieldProps<T>) {
  const { control } = useFormContext<SemesterMemberFormValues>();
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });

  return (
    <SelectField readonly={readonly} required={required} status={error ? "error" : "default"}>
      <SelectField.Label>{label}</SelectField.Label>
      <SelectField.Input
        ref={ref}
        name={name}
        options={options}
        placeholder={placeholder}
        value={value ?? null}
        onChange={onChange}
        onBlur={onBlur}
      />
      {error && <SelectField.Helper>{error.message}</SelectField.Helper>}
    </SelectField>
  );
}
