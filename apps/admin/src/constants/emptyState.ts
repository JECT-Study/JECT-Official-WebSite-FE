import type { EmptyStateProps } from "@jects/jds";

export type EmptyStateContent = Pick<EmptyStateProps, "header" | "body">;

const RETRY_BODY = "잠시 후 다시 시도해주세요.";
const LOAD_ERROR_BODY = "일시적인 오류가 발생했어요.\n문제가 계속되면 관리자에게 문의해 주세요.";

export const EMPTY_STATE_CONTENT = {
  pageNotFound: {
    header: "페이지를 찾을 수 없습니다",
    body: "잘못된 주소를 입력했거나, 삭제된 페이지예요.",
  },
  pageLoadFailed: {
    header: "페이지를 불러오지 못했습니다",
    body: RETRY_BODY,
  },
  recruitsEmpty: {
    header: "현재 등록된 공고가 없습니다",
    body: "새로운 공고가 등록되면 확인할 수 있어요.",
  },
  recruitsLoadFailed: {
    header: "공고 목록을 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  submittedAppliesEmpty: {
    header: "제출 완료된 지원서가 없습니다",
    body: "지원서가 제출되면 확인할 수 있어요.",
  },
  draftAppliesEmpty: {
    header: "임시 저장된 지원서가 없습니다",
    body: "지원서가 임시 저장되면 확인할 수 있어요.",
  },
  appliesFilteredEmpty: {
    header: "선택한 조건에 맞는 지원서가 없습니다",
    body: "필터 조건을 바꾸거나 해제해 보세요.",
  },
  appliesLoadFailed: {
    header: "지원서 목록을 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  applyDeleted: {
    header: "이미 삭제된 지원서입니다",
    body: "목록에서 다른 지원서를 선택해주세요.",
  },
  draftApplyUnavailable: {
    header: "삭제되었거나 이미 제출된 지원서입니다",
    body: "목록에서 다른 지원서를 선택해주세요.",
  },
  applyLoadFailed: {
    header: "지원서를 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  waitlistOrdersEmpty: {
    header: "예비 합격자가 없어요",
    body: "지원자를 예비 합격으로 변경하면 이곳에 표시돼요.",
  },
  waitlistOrdersLoadFailed: {
    header: "예비 합격자 목록을 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  membersEmpty: {
    header: "등록된 구성원이 없습니다",
    body: "구성원을 추가하면 확인할 수 있어요.",
  },
  membersFilteredEmpty: {
    header: "선택한 조건에 맞는 구성원이 없습니다",
    body: "필터 조건을 바꾸거나 해제해 보세요.",
  },
  memberDeleted: {
    header: "이미 삭제된 구성원입니다",
    body: "목록에서 다른 구성원을 선택해주세요.",
  },
  memberCreateUnavailable: {
    header: "구성원을 추가할 수 없어요",
    body: LOAD_ERROR_BODY,
  },
  semesterEventsLoadFailed: {
    header: "행사 목록을 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  memberLoadFailed: {
    header: "구성원 정보를 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  membersLoadFailed: {
    header: "구성원 목록을 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  mailTemplatesEmpty: {
    header: "메일 템플릿이 없습니다",
    body: "메일 템플릿이 추가되면 확인할 수 있어요.",
  },
  mailTemplatesFilteredEmpty: {
    header: "선택한 조건에 맞는 메일 템플릿이 없습니다",
    body: "필터 조건을 바꾸거나 해제해 보세요.",
  },
  mailTemplatesLoadFailed: {
    header: "메일 템플릿 목록을 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  mailTemplateDeleted: {
    header: "이미 삭제된 메일 템플릿입니다",
    body: "목록에서 다른 메일 템플릿을 선택해주세요.",
  },
  mailTemplateLoadFailed: {
    header: "메일 템플릿을 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  accountsEmpty: {
    body: "조건에 맞는 계정이 없습니다.",
  },
  accountsForbidden: {
    body: "계정 목록을 조회할 권한이 없습니다.",
  },
  accountsLoadFailed: {
    header: "계정 목록을 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
  accountNotFound: {
    header: "존재하지 않는 계정입니다",
    body: "목록에서 다른 계정을 선택해주세요.",
  },
  accountLoadFailed: {
    header: "계정 정보를 불러오지 못했어요",
    body: LOAD_ERROR_BODY,
  },
} satisfies Record<string, EmptyStateContent>;
