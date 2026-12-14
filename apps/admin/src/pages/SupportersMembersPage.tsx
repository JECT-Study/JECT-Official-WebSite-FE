import { useRef } from "react";

import { useInfiniteQuery } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { MemberListSection } from "@/components/member/member-list-section/MemberListSection";
import { SupportersMembersTable } from "@/components/member/supporters-members-table/SupportersMembersTable";
import { MEMBER_PAGE_SIZE } from "@/constants/member";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";

export default function SupportersMembersPage() {
  const listRef = useRef<HTMLDivElement>(null);
  const query = useInfiniteQuery({
    ...memberQueries.supportersList({ size: MEMBER_PAGE_SIZE }),
    meta: { refetchErrorToast: TOAST_CONTENT.loadMembersFailed },
  });

  return (
    <>
      <title>{PAGE_TITLE.supporterMembers}</title>
      <MemberListSection
        query={query}
        deleteMembers={memberApi.deleteSupportersMembers}
        listRef={listRef}
      >
        {(tableProps) => <SupportersMembersTable {...tableProps} />}
      </MemberListSection>
    </>
  );
}
