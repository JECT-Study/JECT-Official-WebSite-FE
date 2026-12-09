import { ContentBadge } from "@jects/jds";

import type { JobFamily } from "@/apis/schemas";
import { EmptyValue } from "@/components/common/data-table";
import { JOB_FAMILY_BADGES } from "@/constants/jobFamily";

interface JobFamilyBadgeProps {
  jobFamily: JobFamily | null;
}

export function JobFamilyBadge({ jobFamily }: JobFamilyBadgeProps) {
  if (jobFamily === null) return <EmptyValue />;

  const { label, color } = JOB_FAMILY_BADGES[jobFamily];
  return (
    <ContentBadge size="sm" variant={color} badgeStyle="alpha">
      {label}
    </ContentBadge>
  );
}
