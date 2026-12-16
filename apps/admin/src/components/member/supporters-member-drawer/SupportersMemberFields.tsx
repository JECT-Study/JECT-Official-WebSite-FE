import { TextField } from "@jects/jds";
import { useFormContext, useWatch } from "react-hook-form";

import { MemberDateField } from "@/components/member/member-fields/MemberDateField";
import { MemberMemoField } from "@/components/member/member-fields/MemberMemoField";
import { MemberSelectField } from "@/components/member/member-fields/MemberSelectField";
import { MemberTextField } from "@/components/member/member-fields/MemberTextField";
import {
  MAX_ACTIVITY_CERT_NUMBER_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_MEMO_LENGTH,
  MAX_NAME_LENGTH,
} from "@/components/member/member-fields/schemas";
import { JOB_FAMILIES, JOB_FAMILY_LABELS } from "@/constants/jobFamily";
import {
  ACTIVITY_STATUS_LABELS,
  FIXED_MEMBER_FIELD_TOOLTIP,
  RECRUIT_TYPE_DETAIL_LABELS,
  RECRUIT_TYPE_DETAILS,
  SUPPORTERS_MEMBER_ACTIVITY_STATUSES,
  SUPPORTERS_MEMBER_JOB_FAMILIES,
} from "@/constants/member";
import { toOptions } from "@/utils/toOptions";

import type { SupportersMemberFormValues } from "./schemas";

const JOB_FAMILY_OPTIONS = toOptions(JOB_FAMILIES, JOB_FAMILY_LABELS);
const CREATE_JOB_FAMILY_OPTIONS = toOptions(SUPPORTERS_MEMBER_JOB_FAMILIES, JOB_FAMILY_LABELS);
const RECRUIT_TYPE_DETAIL_OPTIONS = toOptions(RECRUIT_TYPE_DETAILS, RECRUIT_TYPE_DETAIL_LABELS);
const ACTIVITY_STATUS_OPTIONS = toOptions(
  SUPPORTERS_MEMBER_ACTIVITY_STATUSES,
  ACTIVITY_STATUS_LABELS
);

interface SupportersMemberFieldsProps {
  isEditing: boolean;
  isCreating?: boolean;
}

export function SupportersMemberFields({
  isEditing,
  isCreating = false,
}: SupportersMemberFieldsProps) {
  const { control } = useFormContext<SupportersMemberFormValues>();
  const [startDate, endDate] = useWatch({ control, name: ["startDate", "endDate"] });

  return (
    <div className="flex flex-col gap-16 px-margin-lg pt-8 pb-20">
      <div className="grid grid-cols-1 items-start gap-12 tablet:grid-cols-2">
        <MemberTextField
          control={control}
          name="name"
          label="이름"
          placeholder="김젝트"
          maxLength={MAX_NAME_LENGTH}
          readonly={!isEditing}
          required
        />
        <MemberTextField
          control={control}
          name="phoneNumber"
          label="휴대폰 번호"
          placeholder="01012345678"
          inputMode="numeric"
          readonly={!isEditing}
          required
        />
        <MemberTextField
          control={control}
          name="email"
          label="이메일"
          placeholder="itclubject@ject.kr"
          type="email"
          maxLength={MAX_EMAIL_LENGTH}
          readonly={!isEditing}
          required
        />
        <TextField readonly required>
          <TextField.Label>소속</TextField.Label>
          <TextField.Input value="운영 서포터즈" readOnly />
        </TextField>
        <MemberSelectField
          control={control}
          name="jobFamily"
          label="포지션"
          placeholder="포지션을 선택해주세요"
          options={isCreating ? CREATE_JOB_FAMILY_OPTIONS : JOB_FAMILY_OPTIONS}
          tooltip={isCreating ? FIXED_MEMBER_FIELD_TOOLTIP : undefined}
          readonly={!isCreating}
          required
        />
        <MemberSelectField
          control={control}
          name="recruitTypeDetail"
          label="모집 단위"
          placeholder="모집 단위를 선택해주세요"
          options={RECRUIT_TYPE_DETAIL_OPTIONS}
          tooltip={isCreating ? FIXED_MEMBER_FIELD_TOOLTIP : undefined}
          readonly={!isCreating}
          required
        />
        <MemberSelectField
          control={control}
          name="activityStatus"
          label="활동 상태"
          placeholder="활동 상태를 선택해주세요"
          options={ACTIVITY_STATUS_OPTIONS}
          readonly={!isEditing}
          required
        />
        <MemberTextField
          control={control}
          name="activityCertNumber"
          label="활동 증명서 번호"
          placeholder="활동 증명서 번호를 입력해주세요"
          maxLength={MAX_ACTIVITY_CERT_NUMBER_LENGTH}
          readonly={!isEditing}
        />
        <MemberDateField
          key={`startDate-${isEditing}`}
          control={control}
          name="startDate"
          label="활동 시작일"
          readonly={!isEditing}
        />
        <MemberDateField
          key={`endDate-${isEditing}`}
          control={control}
          name="endDate"
          label="활동 종료일"
          tooltip="시작일 입력 시 활성화"
          readonly={!isEditing}
          disabled={isEditing && startDate === "" && endDate === ""}
        />
      </div>
      <MemberMemoField
        control={control}
        name="memo"
        maxLength={MAX_MEMO_LENGTH}
        readonly={!isEditing}
      />
    </div>
  );
}
