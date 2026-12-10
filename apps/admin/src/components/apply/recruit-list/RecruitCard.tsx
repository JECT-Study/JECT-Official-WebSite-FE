import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { Card, ContentBadge, Divider, Skeleton } from "@jects/jds";
import { Link } from "react-router-dom";

import type { ApplyManagementRecruit } from "@/apis/recruit/schemas";
import { TextSkeleton } from "@/components/common/text-skeleton/TextSkeleton";
import { JOB_FAMILY_BADGES } from "@/constants/jobFamily";
import { parseDate, parseKstDate } from "@/utils/date";

interface RouterLinkProps extends Omit<ComponentPropsWithoutRef<"a">, "href"> {
  href: string;
}

function RouterLink({ href, ...props }: RouterLinkProps) {
  return <Link to={href} {...props} />;
}

function formatPeriod(startDate: string, endDate: string): string {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  const endYear = start.year === end.year ? "" : `${end.year}. `;

  return `${start.year}. ${start.month}. ${start.day}. - ${endYear}${end.month}. ${end.day}.`;
}

function getDeadlineLabel(endDate: string): string {
  const now = new Date();

  if (parseKstDate(endDate) < now) return "모집 마감";

  const endDayStart = parseKstDate(`${endDate.slice(0, 10)}T00:00:00`);
  const daysLeft = Math.ceil((endDayStart.getTime() - now.getTime()) / 86_400_000);

  return daysLeft <= 0 ? "마감 D-Day" : `마감 D-${daysLeft}`;
}

function getFallbackTitle({
  recruitType,
  semesterName,
  jobFamily,
}: ApplyManagementRecruit): string {
  const prefix = {
    SEMESTER: `[젝트 ${semesterName}]`,
    MAKERS: "젝트 메이커스",
    SUPPORTERS: "젝트 운영 서포터즈",
  }[recruitType];

  return `${prefix} ${JOB_FAMILY_BADGES[jobFamily].label} 모집`;
}

interface RecruitCardLayoutProps {
  title: ReactNode;
  badges: ReactNode;
  period: ReactNode;
  applyCount: ReactNode;
  results?: ReactNode;
  href?: string;
}

function RecruitCardLayout({
  title,
  badges,
  period,
  applyCount,
  results,
  href,
}: RecruitCardLayoutProps) {
  const metaItems = [
    { label: "모집 기간", value: period },
    { label: "지원서", value: applyCount },
    ...(results === undefined ? [] : [{ label: "합/불/예비", value: results }]),
  ];

  return (
    <Card.Root variant="plate" interactive={href !== undefined} className="overflow-hidden">
      <div className="flex flex-col gap-12 border-b border-stroke-subtle p-margin-sm">
        <Card.Title className="text-title-1 font-title-subtle break-keep whitespace-normal">
          {title}
        </Card.Title>
        <div className="flex flex-wrap items-center gap-8">{badges}</div>
      </div>
      <div className="flex flex-col gap-x-24 gap-y-8 bg-surface-standard px-margin-sm pt-margin-xs pb-margin-sm desktop:flex-row desktop:flex-wrap">
        {metaItems.map(({ label, value }) => (
          <div key={label} className="flex items-center gap-12 text-label-sm desktop:gap-8">
            <span className="w-72 shrink-0 font-label-normal text-object-neutral desktop:w-auto">
              {label}
            </span>
            <Divider orientation="vertical" className="h-12 self-center max-desktop:hidden" />
            <span className="font-label-bold text-object-bolder">{value}</span>
          </div>
        ))}
      </div>
      {href && <Card.Overlay href={href} linkAs={RouterLink} />}
    </Card.Root>
  );
}

interface RecruitCardProps {
  recruit: ApplyManagementRecruit;
  href: string;
  showResults: boolean;
}

export function RecruitCard({ recruit, href, showResults }: RecruitCardProps) {
  const {
    title,
    jobFamily,
    startDate,
    endDate,
    submittedApplyCount,
    passedCount,
    failedCount,
    waitlistedCount,
  } = recruit;

  return (
    <RecruitCardLayout
      title={title ?? getFallbackTitle(recruit)}
      badges={
        <>
          <ContentBadge variant={JOB_FAMILY_BADGES[jobFamily].color} badgeStyle="alpha" size="xs">
            {JOB_FAMILY_BADGES[jobFamily].label}
          </ContentBadge>
          <ContentBadge hierarchy="tertiary" badgeStyle="alpha" size="xs">
            {getDeadlineLabel(endDate)}
          </ContentBadge>
        </>
      }
      period={formatPeriod(startDate, endDate)}
      // TODO: 응답에 임시 저장 지원서 수가 추가되면 임시 저장 공고에는 그 값을 표시한다.
      applyCount={submittedApplyCount}
      results={showResults ? `${passedCount}/${failedCount}/${waitlistedCount}` : undefined}
      href={href}
    />
  );
}

interface RecruitCardSkeletonProps {
  showResults: boolean;
}

export function RecruitCardSkeleton({ showResults }: RecruitCardSkeletonProps) {
  return (
    <RecruitCardLayout
      title={<TextSkeleton width={280} />}
      badges={
        <>
          <Skeleton width={86} height={18} radius="4" />
          <Skeleton width={55} height={18} radius="4" />
        </>
      }
      period={<TextSkeleton width={104} />}
      applyCount={<TextSkeleton width={16} />}
      results={showResults ? <TextSkeleton width={40} /> : undefined}
    />
  );
}
