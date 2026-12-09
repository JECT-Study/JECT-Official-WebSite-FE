import { useInfiniteQuery } from "@tanstack/react-query";

import { memberQueries } from "@/apis/member/queries";
import { MemberListSection } from "@/components/member/member-list-section/MemberListSection";
import { SupportersMembersTable } from "@/components/member/supporters-members-table/SupportersMembersTable";
import { MEMBER_PAGE_SIZE } from "@/constants/member";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";

export default function SupportersMembersPage() {
  const query = useInfiniteQuery({
    ...memberQueries.supportersList({ size: MEMBER_PAGE_SIZE }),
    meta: { refetchErrorToast: TOAST_CONTENT.loadMembersFailed },
  });

  return (
    <>
      <title>{PAGE_TITLE.supporterMembers}</title>
      <MemberListSection query={query}>
        {(members, loading) => (
          <SupportersMembersTable
            members={members}
            loading={loading}
            skeletonRowCount={MEMBER_PAGE_SIZE}
          />
        )}
      </MemberListSection>
    </>
  );
}
