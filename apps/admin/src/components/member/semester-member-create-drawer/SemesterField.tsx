import { SelectField } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import { useController, useFormContext } from "react-hook-form";

import { semesterQueries } from "@/apis/semester/queries";
import type { SemesterMemberCreateFormValues } from "@/components/member/semester-member-drawer/schemas";

interface SemesterFieldProps {
  tooltip: string;
}

export function SemesterField({ tooltip }: SemesterFieldProps) {
  const { control, setValue } = useFormContext<SemesterMemberCreateFormValues>();
  const {
    field: { ref, name, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name: "semesterId", control });
  const { data: semesters, isPending } = useQuery(semesterQueries.list());
  const options = (semesters ?? []).map((semester) => ({
    value: String(semester.id),
    label: semester.name,
  }));

  return (
    <SelectField required disabled={isPending} status={error ? "error" : "default"}>
      <SelectField.Label tooltip={tooltip}>기수</SelectField.Label>
      <SelectField.Input
        ref={ref}
        name={name}
        options={options}
        placeholder="기수를 선택해주세요"
        value={value == null ? null : String(value)}
        onChange={(nextValue) => {
          const nextSemesterId = Number(nextValue);
          if (nextSemesterId === value) return;
          onChange(nextSemesterId);
          setValue("teamId", null);
        }}
        onBlur={onBlur}
      />
      {error && <SelectField.Helper>{error.message}</SelectField.Helper>}
    </SelectField>
  );
}
