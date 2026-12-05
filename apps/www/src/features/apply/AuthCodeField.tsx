"use client";

import { BlockButton, TextField, type TextFieldProps } from "@jects/jds";
import { useFormContext, useFormState, useWatch } from "react-hook-form";

import { FieldTimer } from "@/components/common/field-timer";
import { TextFieldWithButton } from "@/components/common/text-field-with-button";
import { authCodeSchema, type EmailAuthFormValues } from "@/features/apply/schemas";
import type { AuthCodeStatus } from "@/hooks/auth/useAuthCodeVerification";

interface AuthCodeFeedback {
  status: TextFieldProps["status"];
  helper: string;
}

const AUTH_CODE_FEEDBACK: Record<AuthCodeStatus, AuthCodeFeedback> = {
  idle: { status: "default", helper: "유효 시간 내에 입력해주세요." },
  pending: { status: "default", helper: "유효 시간 내에 입력해주세요." },
  verified: { status: "success", helper: "인증에 성공했습니다." },
  expired: { status: "error", helper: "유효 시간이 만료되었습니다." },
  mismatch: { status: "error", helper: "인증번호가 올바르지 않습니다." },
};

interface AuthCodeFieldProps {
  deadline: number;
  validSeconds: number;
  status: AuthCodeStatus;
  onVerify: () => void;
  onChange: () => void;
}

export function AuthCodeField({
  deadline,
  validSeconds,
  status,
  onVerify,
  onChange,
}: AuthCodeFieldProps) {
  const { control, register } = useFormContext<EmailAuthFormValues>();
  const authCode = useWatch({ control, name: "authCode" });
  const { errors } = useFormState({ control, name: "authCode" });

  const error = authCode ? errors.authCode : undefined;
  const isVerified = status === "verified";
  const isVerifying = status === "pending";
  const canVerify = status === "idle" || status === "mismatch" || isVerifying;
  const isVerifyDisabled = !authCodeSchema.safeParse(authCode).success || !canVerify;

  const feedback: AuthCodeFeedback =
    status === "idle" && error?.message
      ? { status: "error", helper: error.message }
      : AUTH_CODE_FEEDBACK[status];

  return (
    <TextFieldWithButton
      label="인증번호"
      status={feedback.status}
      readonly={isVerified}
      button={
        <BlockButton
          type="button"
          hierarchy="primary"
          size="md"
          disabled={isVerifyDisabled}
          loading={isVerifying}
          onClick={onVerify}
        >
          인증하기
        </BlockButton>
      }
      footer={
        <>
          <TextField.Helper>{feedback.helper}</TextField.Helper>
          {!isVerified && (
            <FieldTimer key={deadline} deadline={deadline} totalSeconds={validSeconds} />
          )}
        </>
      }
    >
      <TextField.Input
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="인증번호를 입력해주세요"
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) {
            return;
          }

          event.preventDefault();

          if (!isVerifyDisabled && !isVerifying) {
            onVerify();
          }
        }}
        {...register("authCode", { onChange })}
      />
    </TextFieldWithButton>
  );
}
