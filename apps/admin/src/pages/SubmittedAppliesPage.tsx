import { RecruitListSection } from "@/components/apply/recruit-list/RecruitListSection";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { routeTo } from "@/constants/routes";

export default function SubmittedAppliesPage() {
  return (
    <>
      <title>{PAGE_TITLE.submittedApplies}</title>
      <RecruitListSection status="SUBMITTED" getRecruitHref={routeTo.submittedRecruitApplies} />
    </>
  );
}
