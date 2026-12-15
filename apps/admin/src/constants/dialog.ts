import type { DialogContent } from "@ject/ui/dialog";

export const DIALOG_CONTENT = {
  deactivateAccounts: (count: number) => ({
    header: `계정 ${count}개를 비활성화하시겠습니까?`,
    body: "비활성화한 계정은 백오피스에 로그인할 수 없습니다.",
    primaryLabel: "비활성화",
    secondaryLabel: "취소",
    destructive: true,
  }),
  updateSelectionResults: (count: number, label: string) => ({
    header: `선택한 ${count}개 항목을 ${label} 상태로 변경합니다`,
    body: `${label} 상태는 언제든 변경할 수 있어요.`,
    primaryLabel: "변경",
    secondaryLabel: "취소",
  }),
  deleteApplies: (count: number) => ({
    header: `선택한 ${count}개 항목을 삭제합니다`,
    body: "삭제 후에는 되돌릴 수 없으니 유의해주세요.",
    primaryLabel: "삭제",
    secondaryLabel: "취소",
    destructive: true,
  }),
  deleteMembers: {
    header: "선택한 항목을 삭제합니다",
    body: "삭제 후에는 되돌릴 수 없으니 유의해주세요.",
    primaryLabel: "삭제",
    secondaryLabel: "취소",
    destructive: true,
  },
  createSemesterMember: {
    header: "일반 구성원을 추가합니다",
    body: "상위 3개 항목 이외에는 추가 후에도 수정할 수 있어요.",
    primaryLabel: "추가",
    secondaryLabel: "취소",
  },
  discardSemesterMemberCreation: {
    header: "일반 구성원 추가를 취소합니다",
    body: "입력한 내용은 저장되지 않아요.",
    primaryLabel: "계속 입력",
    secondaryLabel: "취소",
  },
  saveMember: {
    header: "변경사항을 저장합니다",
    body: "저장하면 수정한 내용이 반영돼요.",
    primaryLabel: "저장",
    secondaryLabel: "취소",
  },
  discardMemberChanges: {
    header: "변경사항이 저장되지 않습니다",
    body: "저장하지 않은 수정 내용은 반영되지 않아요.",
    primaryLabel: "계속 편집",
    secondaryLabel: "편집 취소",
  },
  deleteMember: {
    header: "구성원을 삭제합니다",
    body: "삭제 후에는 되돌릴 수 없으니 유의해주세요.",
    primaryLabel: "삭제",
    secondaryLabel: "취소",
    destructive: true,
  },
  deleteSemesterEventField: {
    header: "필드를 삭제합니다",
    body: "작성한 필드명은 저장되지 않아요.",
    primaryLabel: "삭제",
    secondaryLabel: "계속 작성",
  },
  changeSemester: {
    header: "기수를 변경합니다",
    body: "편집 중인 내용은 저장되지 않아요.",
    primaryLabel: "변경",
    secondaryLabel: "취소",
  },
  changeSemesterEventType: {
    header: "탭을 변경합니다",
    body: "편집 중인 내용은 저장되지 않아요.",
    primaryLabel: "변경",
    secondaryLabel: "취소",
  },
  leaveSemesterEvents: {
    header: "수정 중인 내용이 저장되지 않습니다",
    body: "나가시겠습니까?",
    primaryLabel: "나가기",
    secondaryLabel: "취소",
  },
  saveApply: {
    header: "변경사항을 저장합니다",
    body: "저장하면 수정한 내용이 반영돼요.",
    primaryLabel: "저장",
    secondaryLabel: "취소",
  },
  discardApplyChanges: {
    header: "변경사항이 저장되지 않습니다",
    body: "저장하지 않은 수정 내용은 반영되지 않아요.",
    primaryLabel: "계속 편집",
    secondaryLabel: "편집 취소",
  },
  deleteApply: {
    header: "지원서를 삭제합니다",
    body: "삭제 후에는 되돌릴 수 없으니 유의해주세요.",
    primaryLabel: "삭제",
    secondaryLabel: "취소",
    destructive: true,
  },
  saveWaitlistOrder: {
    header: "변경사항을 저장합니다",
    body: "저장하면 변경한 예비번호 순서가 반영돼요.",
    primaryLabel: "저장",
    secondaryLabel: "취소",
  },
  discardWaitlistOrderChanges: {
    header: "변경사항이 저장되지 않습니다",
    body: "저장하지 않은 예비번호 순서는 반영되지 않아요.",
    primaryLabel: "계속 수정",
    secondaryLabel: "저장 안함",
  },
  undecidedAppliesRemain: {
    header: "검토를 확정할 수 없습니다",
    body: "아직 상태가 지정되지 않은 지원자가 있습니다. 모든 지원자를 합격, 불합격, 예비 합격 중 하나로 설정해주세요.",
    primaryLabel: "확인",
  },
  completeRecruit: {
    header: "해당 공고의 검토를 확정합니다",
    body: "확정 후에는 되돌릴 수 없으니 유의해주세요.",
    primaryLabel: "확정",
    secondaryLabel: "취소",
  },
  // TODO: @ject/ui 다이얼로그에 buttonLayout 옵션이 추가되면 버튼을 세로로 배치한다.
  recruitCompleted: {
    header: "공고 검토를 확정했습니다",
    body: "검토가 확정되어 해당 공고의 지원서 내용을 더 이상 수정할 수 없어요.",
    primaryLabel: "확인",
  },
} satisfies Record<string, DialogContent | ((...args: never[]) => DialogContent)>;
