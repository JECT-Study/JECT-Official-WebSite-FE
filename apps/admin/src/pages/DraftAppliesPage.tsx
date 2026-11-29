import RecruitList from "@/components/apply/recruit-list/RecruitList";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { routeTo } from "@/constants/routes";

export default function DraftAppliesPage() {
  return (
    <>
      <title>{PAGE_TITLE.draftApplies}</title>
      <RecruitList status="TEMP_SAVED" getRecruitHref={routeTo.draftRecruitApplies} />
    </>
  );
}
