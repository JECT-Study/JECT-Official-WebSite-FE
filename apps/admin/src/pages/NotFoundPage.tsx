import { EmptyState } from "@jects/jds";
import { useNavigate } from "react-router-dom";

import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { PAGE_TITLE } from "@/constants/pageTitle";
import { ROUTES } from "@/constants/routes";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <title>{PAGE_TITLE.notFound}</title>
      <EmptyState
        {...EMPTY_STATE_CONTENT.pageNotFound}
        primaryAction={{ children: "홈으로 이동", onClick: () => navigate(ROUTES.home) }}
      />
    </div>
  );
}
