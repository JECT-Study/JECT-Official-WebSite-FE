import type { ReactNode } from "react";

import { SelectField, TextField } from "@jects/jds";
import { Controller, useFormContext } from "react-hook-form";

import { mailTemplateCategorySchema, mailTemplateTypeSchema } from "@/apis/mail/schemas";
import { MailEditor } from "@/components/mail/mail-editor/MailEditor";
import {
  MAIL_TEMPLATE_CATEGORY_LABELS,
  MAIL_TEMPLATE_TYPE_LABELS,
  MAIL_VARIABLES,
  MAX_MAIL_BODY_LENGTH,
} from "@/constants/mail";
import { toOptions } from "@/utils/toOptions";

import { MailVariableTable } from "./MailVariableTable";
import {
  type MailTemplateFormValues,
  MAX_MAIL_SUBJECT_LENGTH,
  MAX_TEMPLATE_NAME_LENGTH,
} from "./schemas";

const CATEGORY_OPTIONS = toOptions(
  mailTemplateCategorySchema.options,
  MAIL_TEMPLATE_CATEGORY_LABELS
);
const TYPE_OPTIONS = toOptions(mailTemplateTypeSchema.options, MAIL_TEMPLATE_TYPE_LABELS);

interface FieldSectionProps {
  title: string;
  children: ReactNode;
}

function FieldSection({ title, children }: FieldSectionProps) {
  return (
    <section className="flex flex-col gap-12 border-b border-stroke-alpha-subtler px-margin-lg py-20 last:border-b-0">
      <h3 className="text-label-md font-label-normal text-object-bolder">{title}</h3>
      {children}
    </section>
  );
}

interface MailTemplateFieldsProps {
  isEditing: boolean;
}

export function MailTemplateFields({ isEditing }: MailTemplateFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<MailTemplateFormValues>();

  return (
    <>
      <FieldSection title="기본 정보">
        <TextField readonly={!isEditing} status={errors.name ? "error" : "default"}>
          <TextField.Label>템플릿명</TextField.Label>
          <TextField.Input
            placeholder="템플릿명을 입력해주세요"
            maxLength={MAX_TEMPLATE_NAME_LENGTH}
            autoComplete="off"
            withClearButton={isEditing}
            {...register("name")}
          />
          {errors.name && (
            <TextField.Footer>
              <TextField.Helper>{errors.name.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
        <SelectField readonly={!isEditing} status={errors.category ? "error" : "default"}>
          <SelectField.Label>수신 대상</SelectField.Label>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <SelectField.Input
                ref={field.ref}
                name={field.name}
                options={CATEGORY_OPTIONS}
                placeholder="수신 대상을 선택해주세요"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          {errors.category && <SelectField.Helper>{errors.category.message}</SelectField.Helper>}
        </SelectField>
        <SelectField readonly={!isEditing} status={errors.type ? "error" : "default"}>
          <SelectField.Label>안내 유형</SelectField.Label>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <SelectField.Input
                ref={field.ref}
                name={field.name}
                options={TYPE_OPTIONS}
                placeholder="안내 유형을 선택해주세요"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          {errors.type && <SelectField.Helper>{errors.type.message}</SelectField.Helper>}
        </SelectField>
      </FieldSection>
      <FieldSection title="메일 내용">
        <TextField readonly={!isEditing} status={errors.subjectTemplate ? "error" : "default"}>
          <TextField.Label>메일 제목</TextField.Label>
          <TextField.Input
            placeholder="[젝트] {name}님, 지원 결과 안내"
            maxLength={MAX_MAIL_SUBJECT_LENGTH}
            autoComplete="off"
            withClearButton={isEditing}
            {...register("subjectTemplate")}
          />
          {errors.subjectTemplate && (
            <TextField.Footer>
              <TextField.Helper>{errors.subjectTemplate.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
        <Controller
          control={control}
          name="bodyTemplate"
          render={({ field }) => (
            <MailEditor
              ref={field.ref}
              label="메일 본문"
              tooltip="변수 형식 {변수명}"
              placeholder="메일 본문을 입력해주세요"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              helperText={errors.bodyTemplate?.message}
              counterMax={MAX_MAIL_BODY_LENGTH}
              invalid={errors.bodyTemplate != null}
              readOnly={!isEditing}
            />
          )}
        />
      </FieldSection>
      <FieldSection title="변수 정의">
        <MailVariableTable title="공고명" variable={MAIL_VARIABLES.recruitmentName} />
        <MailVariableTable title="수신자 정보 변수" variable={MAIL_VARIABLES.name} />
      </FieldSection>
    </>
  );
}
