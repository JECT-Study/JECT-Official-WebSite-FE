import { useFormContext, useWatch } from "react-hook-form";

import { careerDetailsSchema, experiencePeriodSchema, regionSchema } from "@/apis/apply/schemas";
import { MemberMemoField } from "@/components/member/member-fields/MemberMemoField";
import { MemberSelectField } from "@/components/member/member-fields/MemberSelectField";
import { MemberTextField } from "@/components/member/member-fields/MemberTextField";
import {
  MAX_EMAIL_LENGTH,
  MAX_MEMO_LENGTH,
  MAX_NAME_LENGTH,
} from "@/components/member/member-fields/schemas";
import { InterestedDomainsField } from "@/components/member/semester-member-drawer/InterestedDomainsField";
import type { SemesterMemberCreateFormValues } from "@/components/member/semester-member-drawer/schemas";
import { TeamField } from "@/components/member/semester-member-drawer/TeamField";
import { CAREER_DETAILS_LABELS, EXPERIENCE_PERIOD_LABELS, REGION_LABELS } from "@/constants/apply";
import { JOB_FAMILY_LABELS } from "@/constants/jobFamily";
import {
  ACTIVITY_STATUS_LABELS,
  FIXED_MEMBER_FIELD_TOOLTIP,
  RECRUIT_TYPE_DETAIL_LABELS,
  RECRUIT_TYPE_DETAILS,
  SEMESTER_MEMBER_ACTIVITY_STATUSES,
  SEMESTER_MEMBER_JOB_FAMILIES,
} from "@/constants/member";
import { toOptions } from "@/utils/toOptions";

import { SemesterField } from "./SemesterField";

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

export function SemesterMemberCreateFields() {
  const { control } = useFormContext<SemesterMemberCreateFormValues>();
  const semesterId = useWatch({ control, name: "semesterId" });

  return (
    <div className="flex flex-col gap-16 px-margin-lg pt-8 pb-20">
      <div className="grid grid-cols-1 items-start gap-12 tablet:grid-cols-2">
        <MemberSelectField
          control={control}
          name="jobFamily"
          label="포지션"
          placeholder="포지션을 선택해주세요"
          options={JOB_FAMILY_OPTIONS}
          tooltip={FIXED_MEMBER_FIELD_TOOLTIP}
          required
        />
        <MemberSelectField
          control={control}
          name="recruitTypeDetail"
          label="모집 단위"
          placeholder="모집 단위를 선택해주세요"
          options={RECRUIT_TYPE_DETAIL_OPTIONS}
          tooltip={FIXED_MEMBER_FIELD_TOOLTIP}
          required
        />
        <SemesterField tooltip={FIXED_MEMBER_FIELD_TOOLTIP} />
        <MemberTextField
          control={control}
          name="name"
          label="이름"
          placeholder="김젝트"
          maxLength={MAX_NAME_LENGTH}
          required
        />
        <MemberTextField
          control={control}
          name="phoneNumber"
          label="휴대폰 번호"
          placeholder="01012345678"
          inputMode="numeric"
          required
        />
        <MemberTextField
          control={control}
          name="email"
          label="이메일"
          placeholder="itclubject@ject.kr"
          type="email"
          maxLength={MAX_EMAIL_LENGTH}
          required
        />
        <MemberSelectField
          control={control}
          name="careerDetails"
          label="구성원 신분"
          placeholder="구성원 신분을 선택해주세요"
          options={CAREER_DETAILS_OPTIONS}
          required
        />
        <MemberSelectField
          control={control}
          name="activityStatus"
          label="활동 상태"
          placeholder="활동 상태를 선택해주세요"
          options={ACTIVITY_STATUS_OPTIONS}
          required
        />
        <MemberSelectField
          control={control}
          name="region"
          label="거주 지역"
          placeholder="거주 지역을 선택해주세요"
          options={REGION_OPTIONS}
        />
        <MemberSelectField
          control={control}
          name="experiencePeriod"
          label="직무 관련 경험 기간"
          placeholder="직무 관련 경험 기간을 선택해주세요"
          options={EXPERIENCE_PERIOD_OPTIONS}
        />
        <InterestedDomainsField control={control} name="interestedDomains" />
        <TeamField control={control} name="teamId" semesterId={semesterId} team={null} />
      </div>
      <MemberMemoField control={control} name="memo" maxLength={MAX_MEMO_LENGTH} />
    </div>
  );
}
