import { useFormContext } from "react-hook-form";

import { careerDetailsSchema, regionSchema } from "@/apis/apply/schemas";
import { careerLevelSchema } from "@/apis/member/schemas";
import { MemberMemoField } from "@/components/member/member-fields/MemberMemoField";
import { MemberSelectField } from "@/components/member/member-fields/MemberSelectField";
import { MemberTextField } from "@/components/member/member-fields/MemberTextField";
import {
  MAX_ACTIVITY_CERT_NUMBER_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_MEMO_LENGTH,
  MAX_NAME_LENGTH,
} from "@/components/member/member-fields/schemas";
import { CAREER_DETAILS_LABELS, REGION_LABELS } from "@/constants/apply";
import { JOB_FAMILIES, JOB_FAMILY_LABELS } from "@/constants/jobFamily";
import {
  ACTIVITY_STATUS_LABELS,
  AVAILABILITIES,
  AVAILABILITY_LABELS,
  CAREER_LEVEL_LABELS,
  FIXED_MEMBER_FIELD_TOOLTIP,
  MAKERS_MEMBER_ACTIVITY_STATUSES,
  MAKERS_MEMBER_JOB_FAMILIES,
  MAKERS_TEAM_NAMES,
  MAKERS_TEAMS,
  RECRUIT_TYPE_DETAIL_LABELS,
  RECRUIT_TYPE_DETAILS,
} from "@/constants/member";
import { toOptions } from "@/utils/toOptions";

import {
  type MakersMemberFormValues,
  MAX_COMPANY_LENGTH,
  MAX_EXPERT_TOPICS_LENGTH,
  MAX_SKILLS_LENGTH,
} from "./schemas";

const MAKERS_TEAM_OPTIONS = toOptions(MAKERS_TEAMS, MAKERS_TEAM_NAMES);
const JOB_FAMILY_OPTIONS = toOptions(JOB_FAMILIES, JOB_FAMILY_LABELS);
const CREATE_JOB_FAMILY_OPTIONS = toOptions(MAKERS_MEMBER_JOB_FAMILIES, JOB_FAMILY_LABELS);
const RECRUIT_TYPE_DETAIL_OPTIONS = toOptions(RECRUIT_TYPE_DETAILS, RECRUIT_TYPE_DETAIL_LABELS);
const CAREER_DETAILS_OPTIONS = toOptions(careerDetailsSchema.options, CAREER_DETAILS_LABELS);
const CAREER_LEVEL_OPTIONS = toOptions(careerLevelSchema.options, CAREER_LEVEL_LABELS);
const ACTIVITY_STATUS_OPTIONS = toOptions(MAKERS_MEMBER_ACTIVITY_STATUSES, ACTIVITY_STATUS_LABELS);
const REGION_OPTIONS = toOptions(regionSchema.options, REGION_LABELS);
const AVAILABILITY_OPTIONS = toOptions(AVAILABILITIES, AVAILABILITY_LABELS);

interface MakersMemberFieldsProps {
  isEditing: boolean;
  isCreating?: boolean;
}

export function MakersMemberFields({ isEditing, isCreating = false }: MakersMemberFieldsProps) {
  const { control } = useFormContext<MakersMemberFormValues>();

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
        <MemberSelectField
          control={control}
          name="makersTeam"
          label="소속"
          placeholder="소속을 선택해주세요"
          options={MAKERS_TEAM_OPTIONS}
          readonly={!isEditing}
          required
        />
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
          name="careerDetails"
          label="현재 신분"
          placeholder="현재 신분을 선택해주세요"
          options={CAREER_DETAILS_OPTIONS}
          readonly={!isEditing}
          required
        />
        <MemberSelectField
          control={control}
          name="careerLevel"
          label="경력"
          placeholder="경력을 선택해주세요"
          options={CAREER_LEVEL_OPTIONS}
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
          name="mentoringAvailability"
          label="멘토링 가능 여부"
          placeholder="멘토링 가능 여부를 선택해주세요"
          options={AVAILABILITY_OPTIONS}
          readonly={!isEditing}
        />
        <MemberSelectField
          control={control}
          name="projectSupplementAvailability"
          label="프로젝트 보충 가능 여부"
          placeholder="프로젝트 보충 가능 여부를 선택해주세요"
          options={AVAILABILITY_OPTIONS}
          readonly={!isEditing}
        />
        <MemberSelectField
          control={control}
          name="speakerAvailability"
          label="연사 가능 여부"
          placeholder="연사 가능 여부를 선택해주세요"
          options={AVAILABILITY_OPTIONS}
          readonly={!isEditing}
        />
        <MemberTextField
          control={control}
          name="company"
          label="현재 혹은 이전 회사"
          placeholder="회사명을 입력해주세요"
          maxLength={MAX_COMPANY_LENGTH}
          readonly={!isEditing}
        />
      </div>
      <div className="flex flex-col gap-12">
        <MemberTextField
          control={control}
          name="activityCertNumber"
          label="활동 증명서 번호"
          placeholder="활동 증명서 번호를 입력해주세요"
          maxLength={MAX_ACTIVITY_CERT_NUMBER_LENGTH}
          readonly={!isEditing}
        />
        <MemberTextField
          control={control}
          name="expertTopics"
          label="공유 가능한 전문 주제"
          placeholder="공유 가능한 전문 주제를 입력해주세요"
          maxLength={MAX_EXPERT_TOPICS_LENGTH}
          readonly={!isEditing}
        />
        <MemberTextField
          control={control}
          name="skills"
          label="보유 기술"
          placeholder="보유 기술을 입력해주세요"
          maxLength={MAX_SKILLS_LENGTH}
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
