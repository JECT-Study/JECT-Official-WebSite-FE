export const ROUTES = {
  home: "/",
  login: "/login",
  submittedApplies: "/applies/submitted",
  submittedRecruitApplies: "/applies/submitted/:recruitId",
  draftApplies: "/applies/drafts",
  draftRecruitApplies: "/applies/drafts/:recruitId",
  members: "/members",
  makersMembers: "/members/makers",
  supportersMembers: "/members/supporters",
  mailTemplates: "/mails/templates",
  mailSend: "/mails/send",
  accounts: "/accounts",
} as const;

/** 동적 세그먼트를 채운 이동 경로를 만든다. `<Link to>`에는 이 함수의 반환값을 사용한다. */
export const routeTo = {
  home: () => ROUTES.home,
  login: (redirectPath: string) => `${ROUTES.login}?redirect=${encodeURIComponent(redirectPath)}`,
  submittedRecruitApplies: (recruitId: number) => `${ROUTES.submittedApplies}/${recruitId}`,
  draftRecruitApplies: (recruitId: number) => `${ROUTES.draftApplies}/${recruitId}`,
} as const;
