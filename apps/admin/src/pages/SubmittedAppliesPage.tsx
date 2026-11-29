import RecruitList from "@/components/apply/recruit-list/RecruitList";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { routeTo } from "@/constants/routes";

export default function SubmittedAppliesPage() {
  return (
    <>
      <title>{PAGE_TITLE.submittedApplies}</title>
      <RecruitList status="SUBMITTED" getRecruitHref={routeTo.submittedRecruitApplies} />
    </>
  );
}
