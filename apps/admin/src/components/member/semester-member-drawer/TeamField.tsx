import { SelectField } from "@jects/jds";
import { useController, useFormContext } from "react-hook-form";

import type { Team } from "@/apis/member/schemas";

import type { SemesterMemberFormValues } from "./schemas";

interface TeamFieldProps {
  team: Team | null;
}

export function TeamField({ team }: TeamFieldProps) {
  const { control } = useFormContext<SemesterMemberFormValues>();
  const {
    field: { ref, name, value, onChange, onBlur },
  } = useController({ name: "teamId", control });
  const options = team ? [{ value: String(team.teamId), label: team.teamName }] : [];

  return (
    <SelectField readonly>
      <SelectField.Label>팀</SelectField.Label>
      <SelectField.Input
        ref={ref}
        name={name}
        options={options}
        placeholder="팀을 선택해주세요"
        value={value == null ? null : String(value)}
        onChange={(nextValue) => onChange(Number(nextValue))}
        onBlur={onBlur}
      />
    </SelectField>
  );
}
