import { useRef, useState } from "react";

import { useInfiniteQuery } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { MakersMemberCreateDrawer } from "@/components/member/makers-member-create-drawer/MakersMemberCreateDrawer";
import { MakersMemberDrawer } from "@/components/member/makers-member-drawer/MakersMemberDrawer";
import { MakersMembersTable } from "@/components/member/makers-members-table/MakersMembersTable";
import { MemberListSection } from "@/components/member/member-list-section/MemberListSection";
import { MEMBER_PAGE_SIZE } from "@/constants/member";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { TOAST_CONTENT } from "@/constants/toast";

export default function MakersMembersPage() {
  const listRef = useRef<HTMLDivElement>(null);
  const [openedMemberActivityId, setOpenedMemberActivityId] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
  const query = useInfiniteQuery({
    ...memberQueries.makersList({ size: MEMBER_PAGE_SIZE }),
    meta: { refetchErrorToast: TOAST_CONTENT.loadMembersFailed },
  });

  return (
    <>
      <title>{PAGE_TITLE.makersMembers}</title>
      <MemberListSection
        query={query}
        deleteMembers={memberApi.deleteMakersMembers}
        onAddMember={() => setIsCreateDrawerOpen(true)}
        listRef={listRef}
      >
        {(tableProps) => (
          <MakersMembersTable
            {...tableProps}
            onRowClick={(member) => {
              setOpenedMemberActivityId(member.memberActivityId);
              setIsDrawerOpen(true);
            }}
          />
        )}
      </MemberListSection>
      {openedMemberActivityId !== null && (
        <MakersMemberDrawer
          key={openedMemberActivityId}
          memberActivityId={openedMemberActivityId}
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          fallbackFocusRef={listRef}
        />
      )}
      <MakersMemberCreateDrawer
        open={isCreateDrawerOpen}
        onClose={() => setIsCreateDrawerOpen(false)}
        fallbackFocusRef={listRef}
      />
    </>
  );
}
