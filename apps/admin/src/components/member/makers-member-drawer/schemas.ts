import { z } from "zod";

import { careerDetailsSchema, regionSchema } from "@/apis/apply/schemas";
import type { EditMakersMemberRequest } from "@/apis/member/api";
import {
  activityStatusSchema,
  availabilitySchema,
  careerLevelSchema,
  type MakersMemberDetail,
  makersTeamSchema,
  recruitTypeDetailSchema,
} from "@/apis/member/schemas";
import { jobFamilySchema } from "@/apis/schemas";
import {
  activityCertNumberSchema,
  maxLengthMessage,
  memberEmailSchema,
  memberNameSchema,
  memberPhoneNumberSchema,
  memoSchema,
  requiredSelect,
} from "@/components/member/member-fields/schemas";

export const MAX_COMPANY_LENGTH = 30;
export const MAX_EXPERT_TOPICS_LENGTH = 30;
export const MAX_SKILLS_LENGTH = 255;

export const makersMemberFormSchema = z.object({
  name: memberNameSchema,
  phoneNumber: memberPhoneNumberSchema,
  email: memberEmailSchema,
  makersTeam: requiredSelect(makersTeamSchema, "소속을 선택해주세요."),
  jobFamily: jobFamilySchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  careerDetails: requiredSelect(careerDetailsSchema, "현재 신분을 선택해주세요."),
  careerLevel: requiredSelect(careerLevelSchema, "경력을 선택해주세요."),
  activityStatus: activityStatusSchema,
  region: regionSchema.nullable(),
  mentoringAvailability: availabilitySchema.nullable(),
  projectSupplementAvailability: availabilitySchema.nullable(),
  speakerAvailability: availabilitySchema.nullable(),
  company: z.string().max(MAX_COMPANY_LENGTH, maxLengthMessage(MAX_COMPANY_LENGTH)),
  activityCertNumber: activityCertNumberSchema,
  expertTopics: z
    .string()
    .max(MAX_EXPERT_TOPICS_LENGTH, maxLengthMessage(MAX_EXPERT_TOPICS_LENGTH)),
  skills: z.string().max(MAX_SKILLS_LENGTH, maxLengthMessage(MAX_SKILLS_LENGTH)),
  memo: memoSchema,
});

export type MakersMemberFormValues = z.infer<typeof makersMemberFormSchema>;

export function toMakersMemberFormValues(member: MakersMemberDetail): MakersMemberFormValues {
  return {
    name: member.name ?? "",
    phoneNumber: member.phoneNumber ?? "",
    email: member.email,
    makersTeam: member.makersTeam,
    jobFamily: member.jobFamily,
    recruitTypeDetail: member.recruitTypeDetail,
    careerDetails: member.careerDetails,
    careerLevel: member.careerLevel,
    activityStatus: member.activityStatus,
    region: member.region,
    mentoringAvailability: member.mentoringAvailability,
    projectSupplementAvailability: member.projectSupplementAvailability,
    speakerAvailability: member.speakerAvailability,
    company: member.company ?? "",
    activityCertNumber: member.activityCertNumber ?? "",
    expertTopics: member.expertTopics ?? "",
    skills: member.skills ?? "",
    memo: member.memo ?? "",
  };
}

export function toEditMakersMemberRequest(values: MakersMemberFormValues): EditMakersMemberRequest {
  return {
    name: values.name,
    phoneNumber: values.phoneNumber,
    email: values.email,
    makersTeam: values.makersTeam ?? undefined,
    careerDetails: values.careerDetails ?? undefined,
    careerLevel: values.careerLevel ?? undefined,
    activityStatus: values.activityStatus,
    region: values.region ?? undefined,
    mentoringAvailability: values.mentoringAvailability ?? undefined,
    projectSupplementAvailability: values.projectSupplementAvailability ?? undefined,
    speakerAvailability: values.speakerAvailability ?? undefined,
    company: values.company,
    activityCertNumber: values.activityCertNumber,
    expertTopics: values.expertTopics,
    skills: values.skills,
    memo: values.memo,
  };
}
