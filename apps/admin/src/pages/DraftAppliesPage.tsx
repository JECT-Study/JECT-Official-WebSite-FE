import { RecruitListSection } from "@/components/apply/recruit-list/RecruitListSection";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { routeTo } from "@/constants/routes";

export default function DraftAppliesPage() {
  return (
    <>
      <title>{PAGE_TITLE.draftApplies}</title>
      <RecruitListSection status="TEMP_SAVED" getRecruitHref={routeTo.draftRecruitApplies} />
    </>
  );
}
