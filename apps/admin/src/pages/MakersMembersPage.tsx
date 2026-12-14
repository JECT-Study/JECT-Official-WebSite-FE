import { useRef } from "react";

import { useInfiniteQuery } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { MakersMembersTable } from "@/components/member/makers-members-table/MakersMembersTable";
import { MemberListSection } from "@/components/member/member-list-section/MemberListSection";
import { MEMBER_PAGE_SIZE } from "@/constants/member";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";

export default function MakersMembersPage() {
  const listRef = useRef<HTMLDivElement>(null);
  const query = useInfiniteQuery({
    ...memberQueries.makersList({ size: MEMBER_PAGE_SIZE }),
    meta: { refetchErrorToast: TOAST_CONTENT.loadMembersFailed },
  });

  return (
    <>
      <title>{PAGE_TITLE.makerMembers}</title>
      <MemberListSection
        query={query}
        deleteMembers={memberApi.deleteMakersMembers}
        listRef={listRef}
      >
        {(tableProps) => <MakersMembersTable {...tableProps} />}
      </MemberListSection>
    </>
  );
}
