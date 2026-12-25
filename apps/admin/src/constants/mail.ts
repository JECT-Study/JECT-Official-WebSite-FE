import type { MailTemplateCategory, MailTemplateType } from "@/apis/mail/schemas";

export const MAIL_TEMPLATE_PAGE_SIZE = 10;

export const MAIL_TEMPLATE_CATEGORY_LABELS: Record<MailTemplateCategory, string> = {
  GENERAL: "공통",
  CLUB_MEMBER: "일반 구성원",
  MAKERS: "메이커스",
  SUPPORTERS: "운영 서포터즈",
};

export const MAIL_TEMPLATE_TYPE_LABELS: Record<MailTemplateType, string> = {
  FIRST_PASS: "1차 합격",
  FINAL_PASS: "최종 합격",
  STANDBY_PASS: "예비 합격",
  REJECT: "불합격",
  ETC: "기타",
};
