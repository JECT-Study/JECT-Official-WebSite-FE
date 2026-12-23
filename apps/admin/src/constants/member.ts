import type {
  ActivityStatus,
  Availability,
  CareerLevel,
  MakersTeam,
  ParticipationStatus,
  RecruitTypeDetail,
} from "@/apis/member/schemas";
import type { JobFamily } from "@/apis/schemas";

export const MEMBER_PAGE_SIZE = 30;

export const FIXED_MEMBER_FIELD_TOOLTIP = "해당 항목은 추후 수정 불가";

export const SEMESTER_MEMBER_JOB_FAMILIES = [
  "FE",
  "BE",
  "APP",
  "PM",
  "PD",
] as const satisfies readonly JobFamily[];

export const SEMESTER_MEMBER_ACTIVITY_STATUSES = [
  "ACTIVE",
  "COMPLETED",
  "WITHDRAWN",
] as const satisfies readonly ActivityStatus[];

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  ACTIVE: "활동 중",
  COMPLETED: "완주",
  WITHDRAWN: "탈퇴",
  ENDED: "활동 종료",
  DROPOUT: "중도 이탈",
};

export const RECRUIT_TYPE_DETAILS = [
  "REGULAR",
  "NEW",
  "REFILL",
] as const satisfies readonly RecruitTypeDetail[];

export const RECRUIT_TYPE_DETAIL_LABELS: Record<RecruitTypeDetail, string> = {
  REGULAR: "정규 모집",
  NEW: "신규 모집",
  REFILL: "충원 모집",
};

export const MAKERS_MEMBER_JOB_FAMILIES = [
  "FE",
  "BE",
  "PM",
  "PD",
] as const satisfies readonly JobFamily[];

export const MAKERS_MEMBER_ACTIVITY_STATUSES = [
  "ACTIVE",
  "ENDED",
  "DROPOUT",
] as const satisfies readonly ActivityStatus[];

export const SUPPORTERS_MEMBER_JOB_FAMILIES = [
  "OPS",
  "INFRA",
  "BX",
  "ER",
] as const satisfies readonly JobFamily[];

export const SUPPORTERS_MEMBER_ACTIVITY_STATUSES = [
  "ACTIVE",
  "ENDED",
  "DROPOUT",
] as const satisfies readonly ActivityStatus[];

export const MAKERS_TEAMS = ["TEAM_1", "TEAM_2"] as const satisfies readonly MakersTeam[];

export const MAKERS_TEAM_LABELS: Record<MakersTeam, string> = {
  TEAM_1: "1팀",
  TEAM_2: "2팀",
};

export const MAKERS_TEAM_NAMES: Record<MakersTeam, string> = {
  TEAM_1: "메이커스 1팀",
  TEAM_2: "메이커스 2팀",
};

export const EVENT_PARTICIPATION_STATUSES = [
  "ATTENDED",
  "ABSENT",
] as const satisfies readonly ParticipationStatus[];

export const SURVEY_PARTICIPATION_STATUSES = [
  "PARTICIPATED",
  "NOT_PARTICIPATED",
] as const satisfies readonly ParticipationStatus[];

export const PARTICIPATION_STATUS_LABELS: Record<ParticipationStatus, string> = {
  ATTENDED: "참석",
  ABSENT: "미참석",
  PARTICIPATED: "참여",
  NOT_PARTICIPATED: "미참여",
};

export const AVAILABILITIES = [
  "HIGHLY_AVAILABLE",
  "AVAILABLE_BY_TOPIC",
  "CONSIDER_LATER",
  "UNAVAILABLE",
] as const satisfies readonly Availability[];

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  UNAVAILABLE: "불가능",
  CONSIDER_LATER: "추후 고려",
  AVAILABLE_BY_TOPIC: "주제에 따라 가능",
  HIGHLY_AVAILABLE: "적극 가능",
};

export const CAREER_LEVEL_LABELS: Record<CareerLevel, string> = {
  JOB_SEEKING: "취업 준비 중",
  JUNIOR: "주니어(1~3년차)",
  MIDDLE: "미들(4~7년차)",
  SENIOR: "시니어(8년차~)",
};
