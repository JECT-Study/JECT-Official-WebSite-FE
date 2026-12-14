import type { ThemeVariant } from "@jects/jds";

import type { JobFamily } from "@/apis/schemas";

interface JobFamilyBadge {
  label: string;
  color: ThemeVariant;
}

export const JOB_FAMILIES = [
  "FE",
  "BE",
  "APP",
  "PM",
  "PD",
  "OPS",
  "INFRA",
  "BX",
  "ER",
] as const satisfies readonly JobFamily[];

export const JOB_FAMILY_LABELS: Record<JobFamily, string> = {
  FE: "프론트엔드 개발자",
  BE: "백엔드 개발자",
  APP: "앱 개발자",
  PM: "프로덕트 매니저",
  PD: "프로덕트 디자이너",
  OPS: "운영팀",
  INFRA: "인프라팀",
  BX: "BX팀",
  ER: "대외협력팀",
};

export const JOB_FAMILY_BADGES: Record<JobFamily, JobFamilyBadge> = {
  FE: { label: JOB_FAMILY_LABELS.FE, color: "green" },
  BE: { label: JOB_FAMILY_LABELS.BE, color: "sky" },
  APP: { label: JOB_FAMILY_LABELS.APP, color: "indigo" },
  PM: { label: JOB_FAMILY_LABELS.PM, color: "orange" },
  PD: { label: JOB_FAMILY_LABELS.PD, color: "purple" },
  OPS: { label: JOB_FAMILY_LABELS.OPS, color: "lime" },
  INFRA: { label: JOB_FAMILY_LABELS.INFRA, color: "sky" },
  BX: { label: JOB_FAMILY_LABELS.BX, color: "purple" },
  ER: { label: JOB_FAMILY_LABELS.ER, color: "orange" },
};
