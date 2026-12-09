import { useInfiniteQuery } from "@tanstack/react-query";

import { memberQueries } from "@/apis/member/queries";
import { MemberListSection } from "@/components/member/member-list-section/MemberListSection";
import { SemesterMembersTable } from "@/components/member/semester-members-table/SemesterMembersTable";
import { MEMBER_PAGE_SIZE } from "@/constants/member";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";

export default function MembersPage() {
  const query = useInfiniteQuery({
    ...memberQueries.semesterList({ size: MEMBER_PAGE_SIZE }),
    meta: { refetchErrorToast: TOAST_CONTENT.loadMembersFailed },
  });

  return (
    <>
      <title>{PAGE_TITLE.members}</title>
      <MemberListSection query={query}>
        {(members, loading) => (
          <SemesterMembersTable
            members={members}
            loading={loading}
            skeletonRowCount={MEMBER_PAGE_SIZE}
          />
        )}
      </MemberListSection>
    </>
  );
}
