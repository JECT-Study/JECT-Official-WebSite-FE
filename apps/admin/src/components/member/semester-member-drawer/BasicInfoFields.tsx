import { useFormContext } from "react-hook-form";

import { careerDetailsSchema, experiencePeriodSchema, regionSchema } from "@/apis/apply/schemas";
import type { Team } from "@/apis/member/schemas";
import { MemberMemoField } from "@/components/member/member-fields/MemberMemoField";
import { MemberSelectField } from "@/components/member/member-fields/MemberSelectField";
import { MemberTextField } from "@/components/member/member-fields/MemberTextField";
import {
  MAX_ACTIVITY_CERT_NUMBER_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_MEMO_LENGTH,
  MAX_NAME_LENGTH,
} from "@/components/member/member-fields/schemas";
import { CAREER_DETAILS_LABELS, EXPERIENCE_PERIOD_LABELS, REGION_LABELS } from "@/constants/apply";
import { JOB_FAMILY_LABELS } from "@/constants/jobFamily";
import {
  ACTIVITY_STATUS_LABELS,
  RECRUIT_TYPE_DETAIL_LABELS,
  RECRUIT_TYPE_DETAILS,
  SEMESTER_MEMBER_ACTIVITY_STATUSES,
  SEMESTER_MEMBER_JOB_FAMILIES,
} from "@/constants/member";
import { toOptions } from "@/utils/toOptions";

import { InterestedDomainsField } from "./InterestedDomainsField";
import type { SemesterMemberFormValues } from "./schemas";
import { TeamField } from "./TeamField";

const JOB_FAMILY_OPTIONS = toOptions(SEMESTER_MEMBER_JOB_FAMILIES, JOB_FAMILY_LABELS);
const RECRUIT_TYPE_DETAIL_OPTIONS = toOptions(RECRUIT_TYPE_DETAILS, RECRUIT_TYPE_DETAIL_LABELS);
const CAREER_DETAILS_OPTIONS = toOptions(careerDetailsSchema.options, CAREER_DETAILS_LABELS);
const ACTIVITY_STATUS_OPTIONS = toOptions(
  SEMESTER_MEMBER_ACTIVITY_STATUSES,
  ACTIVITY_STATUS_LABELS
);
const REGION_OPTIONS = toOptions(regionSchema.options, REGION_LABELS);
const EXPERIENCE_PERIOD_OPTIONS = toOptions(
  experiencePeriodSchema.options,
  EXPERIENCE_PERIOD_LABELS
);

interface BasicInfoFieldsProps {
  isEditing: boolean;
  semesterId: number;
  team: Team | null;
}

export function BasicInfoFields({ isEditing, semesterId, team }: BasicInfoFieldsProps) {
  const { control } = useFormContext<SemesterMemberFormValues>();

  return (
    <div className="flex flex-col gap-16 border-b border-stroke-alpha-subtler px-margin-lg pt-8 pb-20">
      <div className="grid grid-cols-1 items-start gap-12 tablet:grid-cols-2">
        <MemberSelectField
          control={control}
          name="jobFamily"
          label="포지션"
          placeholder="포지션을 선택해주세요"
          options={JOB_FAMILY_OPTIONS}
          readonly
          required
        />
        <MemberSelectField
          control={control}
          name="recruitTypeDetail"
          label="모집 단위"
          placeholder="모집 단위를 선택해주세요"
          options={RECRUIT_TYPE_DETAIL_OPTIONS}
          readonly
          required
        />
        <MemberTextField
          control={control}
          name="semesterName"
          label="기수"
          placeholder="기수를 선택해주세요"
          readonly
          required
        />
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
        <MemberSelectField
          control={control}
          name="careerDetails"
          label="구성원 신분"
          placeholder="구성원 신분을 선택해주세요"
          options={CAREER_DETAILS_OPTIONS}
          readonly={!isEditing}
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
        <MemberSelectField
          control={control}
          name="region"
          label="거주 지역"
          placeholder="거주 지역을 선택해주세요"
          options={REGION_OPTIONS}
          readonly={!isEditing}
        />
        <MemberSelectField
          control={control}
          name="experiencePeriod"
          label="직무 관련 경험 기간"
          placeholder="직무 관련 경험 기간을 선택해주세요"
          options={EXPERIENCE_PERIOD_OPTIONS}
          readonly={!isEditing}
        />
        <InterestedDomainsField control={control} name="interestedDomains" readonly={!isEditing} />
        <TeamField
          control={control}
          name="teamId"
          semesterId={semesterId}
          team={team}
          readonly={!isEditing}
        />
        <MemberTextField
          control={control}
          name="activityCertNumber"
          label="완주증 번호"
          placeholder="완주증 번호를 입력해주세요"
          maxLength={MAX_ACTIVITY_CERT_NUMBER_LENGTH}
          readonly={!isEditing}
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
