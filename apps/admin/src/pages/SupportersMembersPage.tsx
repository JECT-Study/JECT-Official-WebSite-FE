import { useRef, useState } from "react";

import { useInfiniteQuery } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { MemberListSection } from "@/components/member/member-list-section/MemberListSection";
import { SupportersMemberCreateDrawer } from "@/components/member/supporters-member-create-drawer/SupportersMemberCreateDrawer";
import { SupportersMemberDrawer } from "@/components/member/supporters-member-drawer/SupportersMemberDrawer";
import { SupportersMembersTable } from "@/components/member/supporters-members-table/SupportersMembersTable";
import { MEMBER_PAGE_SIZE } from "@/constants/member";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";

export default function SupportersMembersPage() {
  const listRef = useRef<HTMLDivElement>(null);
  const [openedMemberActivityId, setOpenedMemberActivityId] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
  const query = useInfiniteQuery({
    ...memberQueries.supportersList({ size: MEMBER_PAGE_SIZE }),
    meta: { refetchErrorToast: TOAST_CONTENT.loadMembersFailed },
  });

  return (
    <>
      <title>{PAGE_TITLE.supportersMembers}</title>
      <MemberListSection
        query={query}
        deleteMembers={memberApi.deleteSupportersMembers}
        onAddMember={() => setIsCreateDrawerOpen(true)}
        listRef={listRef}
      >
        {(tableProps) => (
          <SupportersMembersTable
            {...tableProps}
            onRowClick={(member) => {
              setOpenedMemberActivityId(member.memberActivityId);
              setIsDrawerOpen(true);
            }}
          />
        )}
      </MemberListSection>
      {openedMemberActivityId !== null && (
        <SupportersMemberDrawer
          key={openedMemberActivityId}
          memberActivityId={openedMemberActivityId}
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          fallbackFocusRef={listRef}
        />
      )}
      <SupportersMemberCreateDrawer
        open={isCreateDrawerOpen}
        onClose={() => setIsCreateDrawerOpen(false)}
        fallbackFocusRef={listRef}
      />
    </>
  );
}
