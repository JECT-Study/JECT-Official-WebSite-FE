import { MultiSelectField } from "@jects/jds";
import { useController, useFormContext } from "react-hook-form";

import { INTERESTED_DOMAIN_LABELS } from "@/constants/apply";
import { toOptions } from "@/utils/toOptions";

import { MAX_INTERESTED_DOMAINS, type SemesterMemberFormValues } from "./schemas";

const INTERESTED_DOMAIN_OPTIONS = toOptions(
  Object.keys(INTERESTED_DOMAIN_LABELS),
  INTERESTED_DOMAIN_LABELS
);

export function InterestedDomainsField() {
  const { control } = useFormContext<SemesterMemberFormValues>();
  const {
    field: { ref, name, value, onChange, onBlur },
  } = useController({ name: "interestedDomains", control });

  return (
    <MultiSelectField readonly>
      <MultiSelectField.Label tooltip={`최대 ${MAX_INTERESTED_DOMAINS}개까지 선택`}>
        관심 도메인
      </MultiSelectField.Label>
      <MultiSelectField.Input
        ref={ref}
        name={name}
        options={INTERESTED_DOMAIN_OPTIONS}
        placeholder="관심 도메인을 선택해주세요"
        value={value ?? []}
        onChange={onChange}
        onBlur={onBlur}
      />
    </MultiSelectField>
  );
}
