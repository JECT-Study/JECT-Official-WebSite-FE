"use client";

import { BlockButton } from "@jects/jds";
import { useFormContext, useFormState } from "react-hook-form";

interface StepSubmitButtonProps {
  disabled?: boolean;
  loading: boolean;
}

export function StepSubmitButton({ disabled = false, loading }: StepSubmitButtonProps) {
  const { control } = useFormContext();
  const { isValid } = useFormState({ control });

  return (
    <BlockButton
      type="submit"
      hierarchy="accent"
      size="md"
      suffixIcon="arrow-right"
      className="self-start"
      disabled={disabled || !isValid}
      loading={loading}
    >
      다음 단계로 진행하기
    </BlockButton>
  );
}
