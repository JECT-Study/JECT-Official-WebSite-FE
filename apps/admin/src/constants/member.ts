import type {
  ActivityStatus,
  MakersTeam,
  ParticipationStatus,
  RecruitTypeDetail,
} from "@/apis/member/schemas";
import type { JobFamily } from "@/apis/schemas";

export const MEMBER_PAGE_SIZE = 30;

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

export const MAKERS_TEAM_LABELS: Record<MakersTeam, string> = {
  TEAM_1: "1팀",
  TEAM_2: "2팀",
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
