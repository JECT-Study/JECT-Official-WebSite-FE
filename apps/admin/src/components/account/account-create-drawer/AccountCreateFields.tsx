import { RadioGroup, SelectField, TextField } from "@jects/jds";
import { Controller, useFormContext } from "react-hook-form";

import { ACCOUNT_ROLE_LABELS, ACCOUNT_ROLES } from "@/constants/account";
import { toOptions } from "@/utils/toOptions";

import {
  type AccountCreateFormValues,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PASSWORD_LENGTH,
} from "./schemas";

const ROLE_OPTIONS = toOptions(ACCOUNT_ROLES, ACCOUNT_ROLE_LABELS);

const ACTIVE_OPTIONS = [
  { value: "active", label: "활성" },
  { value: "inactive", label: "비활성" },
];

export function AccountCreateFields() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<AccountCreateFormValues>();

  return (
    <>
      <section className="flex flex-col gap-12 border-b border-stroke-alpha-subtler px-margin-lg py-20">
        <TextField status={errors.email ? "error" : "default"}>
          <TextField.Label>이메일</TextField.Label>
          <TextField.Input
            type="email"
            placeholder="example@ject.com"
            maxLength={MAX_EMAIL_LENGTH}
            autoComplete="off"
            withClearButton
            {...register("email")}
          />
          {errors.email && (
            <TextField.Footer>
              <TextField.Helper>{errors.email.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
        {/* new-password로 지정해야 브라우저가 로그인한 관리자의 저장된 비밀번호를 채우지 않는다. */}
        <TextField status={errors.password ? "error" : "default"}>
          <TextField.Label>비밀번호</TextField.Label>
          <TextField.Input
            type="password"
            placeholder="비밀번호를 입력해주세요"
            maxLength={MAX_PASSWORD_LENGTH}
            autoComplete="new-password"
            {...register("password", { deps: "passwordConfirm" })}
          />
          {errors.password && (
            <TextField.Footer>
              <TextField.Helper>{errors.password.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
        <TextField status={errors.passwordConfirm ? "error" : "default"}>
          <TextField.Label>비밀번호 확인</TextField.Label>
          <TextField.Input
            type="password"
            placeholder="비밀번호를 한 번 더 입력해주세요"
            maxLength={MAX_PASSWORD_LENGTH}
            autoComplete="new-password"
            {...register("passwordConfirm")}
          />
          {errors.passwordConfirm && (
            <TextField.Footer>
              <TextField.Helper>{errors.passwordConfirm.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
      </section>
      <section className="flex flex-col gap-12 border-b border-stroke-alpha-subtler px-margin-lg py-20">
        <TextField status={errors.name ? "error" : "default"}>
          <TextField.Label>이름</TextField.Label>
          <TextField.Input
            placeholder="김젝트"
            maxLength={MAX_NAME_LENGTH}
            withClearButton
            {...register("name")}
          />
          {errors.name && (
            <TextField.Footer>
              <TextField.Helper>{errors.name.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
        <SelectField status={errors.role ? "error" : "default"}>
          <SelectField.Label>계정 유형</SelectField.Label>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <SelectField.Input
                ref={field.ref}
                name={field.name}
                options={ROLE_OPTIONS}
                placeholder="계정 유형을 선택해주세요"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          {errors.role && <SelectField.Helper>{errors.role.message}</SelectField.Helper>}
        </SelectField>
      </section>
      <section className="flex flex-col gap-12 px-margin-lg py-20">
        <p id="account-active-label" className="text-label-md font-label-bold text-object-bolder">
          계정 상태
        </p>
        {/* TODO: 생성 API가 active를 받기 전까지 서버가 항상 활성으로 만들므로 선택을 막아 둔다. */}
        <Controller
          control={control}
          name="active"
          render={({ field }) => (
            <RadioGroup
              size="lg"
              aria-labelledby="account-active-label"
              options={ACTIVE_OPTIONS}
              value={field.value ? "active" : "inactive"}
              onChange={(value) => field.onChange(value === "active")}
              disabled
            />
          )}
        />
      </section>
    </>
  );
}
