import { LabelButton } from "@jects/jds";

interface CreatingActionsProps {
  disabled?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onCreate: () => void;
}

export function CreatingActions({ disabled, loading, onCancel, onCreate }: CreatingActionsProps) {
  return (
    <div className="flex items-center gap-16">
      <LabelButton hierarchy="tertiary" size="md" disabled={disabled || loading} onClick={onCancel}>
        작성 취소
      </LabelButton>
      <LabelButton
        hierarchy="accent"
        size="md"
        disabled={disabled}
        loading={loading}
        onClick={onCreate}
      >
        추가하기
      </LabelButton>
    </div>
  );
}
