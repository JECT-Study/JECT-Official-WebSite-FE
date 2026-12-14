import { careerDetailsSchema, experiencePeriodSchema, regionSchema } from "@/apis/apply/schemas";
import type { Team } from "@/apis/member/schemas";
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
import { MemoField } from "./MemoField";
import { SemesterMemberSelectField } from "./SemesterMemberSelectField";
import { SemesterMemberTextField } from "./SemesterMemberTextField";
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
  team: Team | null;
}

export function BasicInfoFields({ team }: BasicInfoFieldsProps) {
  return (
    <div className="flex flex-col gap-16 border-b border-stroke-alpha-subtler px-margin-lg pt-8 pb-20">
      <div className="grid grid-cols-1 items-start gap-12 tablet:grid-cols-2">
        <SemesterMemberSelectField
          name="jobFamily"
          label="포지션"
          placeholder="포지션을 선택해주세요"
          options={JOB_FAMILY_OPTIONS}
          required
        />
        <SemesterMemberSelectField
          name="recruitTypeDetail"
          label="모집 단위"
          placeholder="모집 단위를 선택해주세요"
          options={RECRUIT_TYPE_DETAIL_OPTIONS}
          required
        />
        <SemesterMemberTextField
          name="semesterName"
          label="기수"
          placeholder="기수를 선택해주세요"
          required
        />
        <SemesterMemberTextField name="name" label="이름" placeholder="김젝트" required />
        <SemesterMemberTextField
          name="phoneNumber"
          label="휴대폰 번호"
          placeholder="01012345678"
          inputMode="numeric"
          required
        />
        <SemesterMemberTextField
          name="email"
          label="이메일"
          placeholder="itclubject@ject.kr"
          type="email"
          required
        />
        <SemesterMemberSelectField
          name="careerDetails"
          label="구성원 신분"
          placeholder="구성원 신분을 선택해주세요"
          options={CAREER_DETAILS_OPTIONS}
          required
        />
        <SemesterMemberSelectField
          name="activityStatus"
          label="활동 상태"
          placeholder="활동 상태를 선택해주세요"
          options={ACTIVITY_STATUS_OPTIONS}
          required
        />
        <SemesterMemberSelectField
          name="region"
          label="거주 지역"
          placeholder="거주 지역을 선택해주세요"
          options={REGION_OPTIONS}
        />
        <SemesterMemberSelectField
          name="experiencePeriod"
          label="직무 관련 경험 기간"
          placeholder="직무 관련 경험 기간을 선택해주세요"
          options={EXPERIENCE_PERIOD_OPTIONS}
        />
        <InterestedDomainsField />
        <TeamField team={team} />
        <SemesterMemberTextField
          name="activityCertNumber"
          label="완주증 번호"
          placeholder="완주증 번호를 입력해주세요"
        />
      </div>
      <MemoField />
    </div>
  );
}
