import type { ReactNode } from "react";

import { SelectField, TextField } from "@jects/jds";

import {
  type MailTemplate,
  mailTemplateCategorySchema,
  mailTemplateTypeSchema,
} from "@/apis/mail/schemas";
import { MailEditor } from "@/components/mail/mail-editor/MailEditor";
import {
  MAIL_TEMPLATE_CATEGORY_LABELS,
  MAIL_TEMPLATE_TYPE_LABELS,
  MAIL_VARIABLES,
  MAX_MAIL_BODY_LENGTH,
} from "@/constants/mail";
import { toOptions } from "@/utils/toOptions";

import { MailVariableTable } from "./MailVariableTable";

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
  template: MailTemplate;
}

export function MailTemplateFields({ template }: MailTemplateFieldsProps) {
  return (
    <>
      <FieldSection title="기본 정보">
        <TextField readonly>
          <TextField.Label>템플릿명</TextField.Label>
          <TextField.Input value={template.name} />
        </TextField>
        <SelectField readonly>
          <SelectField.Label>수신 대상</SelectField.Label>
          <SelectField.Input
            options={CATEGORY_OPTIONS}
            value={template.category}
            onChange={() => {}}
          />
        </SelectField>
        <SelectField readonly>
          <SelectField.Label>안내 유형</SelectField.Label>
          <SelectField.Input options={TYPE_OPTIONS} value={template.type} onChange={() => {}} />
        </SelectField>
      </FieldSection>
      <FieldSection title="메일 내용">
        <TextField readonly>
          <TextField.Label>메일 제목</TextField.Label>
          <TextField.Input value={template.subjectTemplate} />
        </TextField>
        <MailEditor
          label="메일 본문"
          tooltip="변수 형식 {변수명}"
          value={template.bodyTemplate}
          counterMax={MAX_MAIL_BODY_LENGTH}
          readOnly
        />
      </FieldSection>
      <FieldSection title="변수 정의">
        <MailVariableTable title="공고명" variable={MAIL_VARIABLES.recruitmentName} />
        <MailVariableTable title="수신자 정보 변수" variable={MAIL_VARIABLES.name} />
      </FieldSection>
    </>
  );
}
