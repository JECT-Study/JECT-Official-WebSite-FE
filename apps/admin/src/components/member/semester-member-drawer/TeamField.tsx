import { SelectField } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  type PathValue,
  useController,
} from "react-hook-form";

import { memberQueries } from "@/apis/member/queries";
import type { Team } from "@/apis/member/schemas";

interface TeamFieldProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, number | null>,
> {
  control: Control<TValues>;
  name: TName;
  semesterId: number | null;
  team: Team | null;
  readonly?: boolean;
}

export function TeamField<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, number | null>,
>({ control, name, semesterId, team, readonly = false }: TeamFieldProps<TValues, TName>) {
  const {
    field: { ref, value, onChange, onBlur },
  } = useController({ name, control });
  const { data: teams, isPending } = useQuery({
    ...memberQueries.teams(semesterId),
    enabled: !readonly,
  });
  const options = ((!readonly && teams) || (team ? [team] : [])).map(({ teamId, teamName }) => ({
    value: String(teamId),
    label: teamName,
  }));

  return (
    <SelectField readonly={readonly} disabled={!readonly && isPending}>
      <SelectField.Label>팀</SelectField.Label>
      <SelectField.Input
        ref={ref}
        name={name}
        options={options}
        placeholder="팀을 선택해주세요"
        value={value == null ? null : String(value)}
        onChange={(nextValue) => onChange(Number(nextValue) as PathValue<TValues, TName>)}
        onBlur={onBlur}
      />
    </SelectField>
  );
}
