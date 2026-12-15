import { z } from "zod";

import type { EditSupportersMemberRequest } from "@/apis/member/api";
import {
  activityStatusSchema,
  recruitTypeDetailSchema,
  type SupportersMemberDetail,
} from "@/apis/member/schemas";
import { jobFamilySchema } from "@/apis/schemas";
import {
  activityCertNumberSchema,
  isDateValue,
  memberEmailSchema,
  memberNameSchema,
  memberPhoneNumberSchema,
  memoSchema,
  optionalDateSchema,
} from "@/components/member/member-fields/schemas";

const SAVED_DATE_REQUIRED_MESSAGE = "저장된 날짜는 비울 수 없어요.";

export const supportersMemberFormSchema = z.object({
  name: memberNameSchema,
  phoneNumber: memberPhoneNumberSchema,
  email: memberEmailSchema,
  jobFamily: jobFamilySchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  activityStatus: activityStatusSchema,
  activityCertNumber: activityCertNumberSchema,
  startDate: optionalDateSchema,
  endDate: optionalDateSchema,
  memo: memoSchema,
});

export type SupportersMemberFormValues = z.infer<typeof supportersMemberFormSchema>;

interface ActivityPeriod {
  startDate: string;
  endDate: string;
}

function refineActivityPeriod({ startDate, endDate }: ActivityPeriod, ctx: z.RefinementCtx) {
  if (startDate === "" && endDate !== "") {
    ctx.addIssue({ code: "custom", message: "활동 시작일을 입력해주세요.", path: ["startDate"] });
  }
  if (isDateValue(startDate) && isDateValue(endDate) && endDate < startDate) {
    ctx.addIssue({
      code: "custom",
      message: "활동 종료일은 시작일 이후로 선택해주세요.",
      path: ["endDate"],
    });
  }
}

export function createSupportersMemberFormSchema(member: SupportersMemberDetail) {
  return supportersMemberFormSchema.superRefine((values, ctx) => {
    if (member.startDate && values.startDate === "") {
      ctx.addIssue({ code: "custom", message: SAVED_DATE_REQUIRED_MESSAGE, path: ["startDate"] });
    }
    if (member.endDate && values.endDate === "") {
      ctx.addIssue({ code: "custom", message: SAVED_DATE_REQUIRED_MESSAGE, path: ["endDate"] });
    }
    refineActivityPeriod(values, ctx);
  });
}

export function toSupportersMemberFormValues(
  member: SupportersMemberDetail
): SupportersMemberFormValues {
  return {
    name: member.name ?? "",
    phoneNumber: member.phoneNumber ?? "",
    email: member.email,
    jobFamily: member.jobFamily,
    recruitTypeDetail: member.recruitTypeDetail,
    activityStatus: member.activityStatus,
    activityCertNumber: member.activityCertNumber ?? "",
    startDate: member.startDate ?? "",
    endDate: member.endDate ?? "",
    memo: member.memo ?? "",
  };
}

export function toEditSupportersMemberRequest(
  values: SupportersMemberFormValues
): EditSupportersMemberRequest {
  return {
    name: values.name,
    phoneNumber: values.phoneNumber,
    email: values.email,
    activityStatus: values.activityStatus,
    activityCertNumber: values.activityCertNumber,
    startDate: values.startDate || undefined,
    endDate: values.endDate || undefined,
    memo: values.memo,
  };
}
