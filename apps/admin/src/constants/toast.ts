import type { ToastBaseProps, ToastHandler } from "@jects/jds";

export interface ToastContent extends Pick<ToastBaseProps, "title" | "description"> {
  variant: keyof ToastHandler;
}

const RETRY_DESCRIPTION = "잠시 후 다시 시도해주세요.";

export const TOAST_CONTENT = {
  loginInvalidCredentials: {
    variant: "destructive",
    title: "로그인할 수 없어요",
    description: "이메일 또는 비밀번호를 확인해주세요.",
  },
  loginAccountDeactivated: {
    variant: "destructive",
    title: "계정이 비활성화됐어요",
    description: "관리자에게 문의해주세요.",
  },
  loginAttemptsExceeded: {
    variant: "destructive",
    title: "로그인 시도를 초과했어요",
    description: RETRY_DESCRIPTION,
  },
  loginFailed: {
    variant: "destructive",
    title: "로그인에 실패했어요",
    description: RETRY_DESCRIPTION,
  },
  logoutFailed: {
    variant: "destructive",
    title: "로그아웃에 실패했어요",
    description: RETRY_DESCRIPTION,
  },
  accountsDeactivated: {
    variant: "positive",
    title: "계정을 비활성화했어요",
  },
  accountActionForbidden: {
    variant: "destructive",
    title: "해당 기능을 수행할 권한이 없어요",
  },
  deactivateSelfNotAllowed: {
    variant: "destructive",
    title: "본인 계정은 비활성화할 수 없어요",
  },
  loadRecruitsFailed: {
    variant: "destructive",
    title: "공고 목록을 불러오지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  accountCreated: {
    variant: "positive",
    title: "관리자 계정을 추가했어요",
  },
  createAccountFailed: {
    variant: "destructive",
    title: "관리자 계정을 추가하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  accountEdited: {
    variant: "positive",
    title: "변경사항을 저장했어요",
  },
  editAccountFailed: {
    variant: "destructive",
    title: "관리자 계정을 저장하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  accountNotFound: {
    variant: "destructive",
    title: "존재하지 않는 계정이에요",
  },
  changeOwnRoleNotAllowed: {
    variant: "destructive",
    title: "본인 계정의 계정 유형은 변경할 수 없어요",
  },
  loadAccountsFailed: {
    variant: "destructive",
    title: "계정 목록을 불러오지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  deactivateIncludesNotFoundAccounts: {
    variant: "destructive",
    title: "존재하지 않는 계정이 포함되어 있어요",
    description: "목록을 확인한 뒤 다시 시도해주세요.",
  },
  deactivateFailed: {
    variant: "destructive",
    title: "비활성화에 실패했어요",
  },
  loadAppliesFailed: {
    variant: "destructive",
    title: "지원서 목록을 불러오지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  membersDeleted: {
    variant: "positive",
    title: "선택한 항목을 삭제했어요",
  },
  membersAlreadyDeleted: {
    variant: "basic",
    title: "이미 삭제된 구성원이에요",
  },
  deleteMembersFailed: {
    variant: "destructive",
    title: "구성원을 삭제하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  semesterMemberCreated: {
    variant: "positive",
    title: "일반 구성원을 추가했어요",
  },
  makersMemberCreated: {
    variant: "positive",
    title: "메이커스 팀 구성원을 추가했어요",
  },
  supportersMemberCreated: {
    variant: "positive",
    title: "운영 서포터즈 구성원을 추가했어요",
  },
  createMemberFailed: {
    variant: "destructive",
    title: "구성원을 추가하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  semesterActivityAlreadyExists: {
    variant: "destructive",
    title: "이미 선택한 기수에 등록된 구성원이에요",
  },
  memberEdited: {
    variant: "positive",
    title: "변경사항을 저장했어요",
  },
  editMemberFailed: {
    variant: "destructive",
    title: "구성원 정보를 저장하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  memberEmailDuplicated: {
    variant: "destructive",
    title: "이미 사용 중인 이메일이에요",
  },
  eventParticipationEdited: {
    variant: "positive",
    title: "변경사항을 저장했어요",
  },
  eventParticipationOutdated: {
    variant: "destructive",
    title: "행사 목록이 변경되었어요",
    description: "참여 여부를 다시 선택해주세요.",
  },
  editEventParticipationFailed: {
    variant: "destructive",
    title: "참여 여부를 저장하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  loadSemesterEventsFailed: {
    variant: "destructive",
    title: "행사 목록을 불러오지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  semesterEventsEdited: {
    variant: "positive",
    title: "변경사항을 저장했어요",
  },
  semesterEventsOutdated: {
    variant: "destructive",
    title: "행사 목록이 변경되었어요",
    description: "목록을 다시 편집해주세요.",
  },
  editSemesterEventsFailed: {
    variant: "destructive",
    title: "행사 목록을 저장하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  makersActivityAlreadyActive: {
    variant: "destructive",
    title: "이미 활동 중인 메이커스 팀 활동이 있어요",
    description: "기존 활동을 종료한 뒤 다시 시도해주세요.",
  },
  supportersActivityAlreadyActive: {
    variant: "destructive",
    title: "이미 활동 중인 운영 서포터즈 활동이 있어요",
    description: "기존 활동을 종료한 뒤 다시 시도해주세요.",
  },
  memberDeleted: {
    variant: "positive",
    title: "구성원을 삭제했어요",
  },
  loadMembersFailed: {
    variant: "destructive",
    title: "구성원 목록을 불러오지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  loadMailTemplatesFailed: {
    variant: "destructive",
    title: "메일 템플릿 목록을 불러오지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  mailTemplateCreated: {
    variant: "positive",
    title: "메일 템플릿을 추가했어요",
  },
  createMailTemplateFailed: {
    variant: "destructive",
    title: "메일 템플릿을 추가하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  mailTemplateEdited: {
    variant: "positive",
    title: "변경사항을 저장했어요",
  },
  mailTemplateDeleted: {
    variant: "positive",
    title: "메일 템플릿을 삭제했어요",
  },
  mailTemplatesDeleted: (count: number) => ({
    variant: "positive",
    title: `메일 템플릿 ${count}건을 삭제했어요`,
  }),
  deleteMailTemplatesFailed: {
    variant: "destructive",
    title: "메일 템플릿을 삭제하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  mailTemplateAlreadyDeleted: {
    variant: "basic",
    title: "이미 삭제된 메일 템플릿이에요",
  },
  editMailTemplateFailed: {
    variant: "destructive",
    title: "메일 템플릿을 저장하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  appliesDeleted: (count: number) => ({
    variant: "positive",
    title: `${count}개를 삭제했어요`,
  }),
  appliesAlreadyDeleted: {
    variant: "basic",
    title: "이미 삭제된 지원서예요",
  },
  deleteConfirmedAppliesNotAllowed: {
    variant: "destructive",
    title: "검토가 확정된 공고의 지원서는 삭제할 수 없어요",
  },
  deleteAppliesFailed: {
    variant: "destructive",
    title: "지원서를 삭제하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  selectionResultsUpdated: (count: number, label: string) => ({
    variant: "positive",
    title: `${count}개를 ${label} 상태로 변경했어요`,
  }),
  updateIncludesDeletedApplies: {
    variant: "destructive",
    title: "이미 삭제된 지원서가 포함되어 있어요",
    description: "새로고침 후 다시 시도해주세요.",
  },
  updateConfirmedAppliesNotAllowed: {
    variant: "destructive",
    title: "검토가 확정된 공고의 지원서는 변경할 수 없어요",
  },
  updateSelectionResultsFailed: (label: string) => ({
    variant: "destructive",
    title: `${label} 상태로 변경하지 못했어요`,
    description: RETRY_DESCRIPTION,
  }),
  applyEdited: {
    variant: "positive",
    title: "변경사항을 저장했어요",
  },
  editApplyFailed: {
    variant: "destructive",
    title: "지원서를 저장하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  applyDeleted: {
    variant: "positive",
    title: "지원서를 삭제했어요",
  },
  applyAlreadyDeleted: {
    variant: "destructive",
    title: "이미 삭제된 지원서예요",
  },
  downloadFileFailed: {
    variant: "destructive",
    title: "파일을 다운로드하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  waitlistOrderEdited: {
    variant: "positive",
    title: "예비번호 순서를 저장했어요",
  },
  waitlistOrderOutdated: {
    variant: "destructive",
    title: "예비 합격자 목록이 변경되었어요",
    description: "순서를 다시 조정해주세요.",
  },
  editWaitlistOrderFailed: {
    variant: "destructive",
    title: "예비번호 순서를 저장하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
  registerMembersFailed: {
    variant: "destructive",
    title: "구성원 등록에 실패해 검토 확정이 취소되었어요",
    description: RETRY_DESCRIPTION,
  },
  recruitAlreadyCompleted: {
    variant: "basic",
    title: "이미 검토가 확정된 공고예요",
  },
  completeRecruitFailed: {
    variant: "destructive",
    title: "검토를 확정하지 못했어요",
    description: RETRY_DESCRIPTION,
  },
} satisfies Record<string, ToastContent | ((...args: never[]) => ToastContent)>;
