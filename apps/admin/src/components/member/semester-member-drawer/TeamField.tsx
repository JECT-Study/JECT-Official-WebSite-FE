import { SelectField } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import { useController, useFormContext } from "react-hook-form";

import { memberQueries } from "@/apis/member/queries";
import type { Team } from "@/apis/member/schemas";

import type { SemesterMemberFormValues } from "./schemas";

interface TeamFieldProps {
  semesterId: number;
  team: Team | null;
  readonly?: boolean;
}

export function TeamField({ semesterId, team, readonly = false }: TeamFieldProps) {
  const { control } = useFormContext<SemesterMemberFormValues>();
  const {
    field: { ref, name, value, onChange, onBlur },
  } = useController({ name: "teamId", control });
  const { data: teams } = useQuery({ ...memberQueries.teams(semesterId), enabled: !readonly });
  const options = ((!readonly && teams) || (team ? [team] : [])).map(({ teamId, teamName }) => ({
    value: String(teamId),
    label: teamName,
  }));

  return (
    <SelectField readonly={readonly}>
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
