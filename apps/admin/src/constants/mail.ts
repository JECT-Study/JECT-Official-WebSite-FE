import type { MailTemplateCategory, MailTemplateType } from "@/apis/mail/schemas";
import type { RecruitType } from "@/apis/schemas";

export const MAIL_TEMPLATE_PAGE_SIZE = 10;

export const MAIL_TEMPLATE_CATEGORY_LABELS: Record<MailTemplateCategory, string> = {
  GENERAL: "공통",
  CLUB_MEMBER: "일반 구성원",
  MAKERS: "메이커스",
  SUPPORTERS: "운영 서포터즈",
};

export const MAIL_RECRUIT_TYPE_LABELS: Record<RecruitType, string> = {
  SEMESTER: "일반 구성원",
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

export const MAX_MAIL_BODY_LENGTH = 500;

export interface MailVariable {
  key: string;
  label: string;
  description: string;
  example: string;
}

export const MAIL_VARIABLES = {
  recruitmentName: {
    key: "{recruitment_name}",
    label: "공고명",
    description: "메일 발송 전 단계에서 선택한 공고의 전체 명칭",
    example: "젝트 5기 프론트엔드 개발자(FE) 모집",
  },
  name: {
    key: "{name}",
    label: "수신자 이름",
    description: "데이터베이스에 등록된 수신자의 이름",
    example: "김젝트",
  },
} as const satisfies Record<string, MailVariable>;
