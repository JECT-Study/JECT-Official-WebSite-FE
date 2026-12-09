import { MultiSelectField, SelectField, Textarea, TextField } from "@jects/jds";
import { Controller, useFormContext } from "react-hook-form";

import type { SelectionResult } from "@/apis/apply/schemas";
import {
  careerDetailsSchema,
  experiencePeriodSchema,
  regionSchema,
  selectionResultSchema,
} from "@/apis/apply/schemas";
import { recruitTypeSchema } from "@/apis/schemas";
import {
  CAREER_DETAILS_LABELS,
  EXPERIENCE_PERIOD_LABELS,
  INTERESTED_DOMAIN_LABELS,
  REGION_LABELS,
  SELECTION_RESULT_LABELS,
} from "@/constants/apply";
import { JOB_FAMILIES, JOB_FAMILY_LABELS } from "@/constants/jobFamily";
import { RECRUIT_TYPE_LABELS } from "@/constants/recruitType";
import { toOptions } from "@/utils/toOptions";

import { type ApplyFormValues, MAX_INTERESTED_DOMAINS, MAX_NOTE_LENGTH } from "./schemas";

const JOB_FAMILY_OPTIONS = toOptions(JOB_FAMILIES, JOB_FAMILY_LABELS);
const RECRUIT_TYPE_OPTIONS = toOptions(recruitTypeSchema.options, RECRUIT_TYPE_LABELS);
const CAREER_DETAILS_OPTIONS = toOptions(careerDetailsSchema.options, CAREER_DETAILS_LABELS);
const REGION_OPTIONS = toOptions(regionSchema.options, REGION_LABELS);
const EXPERIENCE_PERIOD_OPTIONS = toOptions(
  experiencePeriodSchema.options,
  EXPERIENCE_PERIOD_LABELS
);
const INTERESTED_DOMAIN_OPTIONS = toOptions(
  Object.keys(INTERESTED_DOMAIN_LABELS),
  INTERESTED_DOMAIN_LABELS
);
const SELECTION_RESULT_OPTIONS = toOptions(selectionResultSchema.options, SELECTION_RESULT_LABELS);

// 임시 저장 지원서 폼에는 합격 여부가 없다.
interface BasicInfoFormValues extends ApplyFormValues {
  selectionResult?: SelectionResult;
}

interface BasicInfoFieldsProps {
  isEditing: boolean;
  waitlistNumber?: number | null;
  selectionResultDisabled?: boolean;
}

export function BasicInfoFields({
  isEditing,
  waitlistNumber,
  selectionResultDisabled,
}: BasicInfoFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<BasicInfoFormValues>();

  return (
    <div className="flex flex-col gap-16 border-b border-stroke-alpha-subtler px-margin-lg pt-8 pb-20">
      <div className="grid grid-cols-1 items-start gap-12 tablet:grid-cols-2">
        <SelectField readonly required>
          <SelectField.Label>포지션</SelectField.Label>
          <Controller
            control={control}
            name="jobFamily"
            render={({ field }) => (
              <SelectField.Input
                options={JOB_FAMILY_OPTIONS}
                value={field.value ?? null}
                onChange={field.onChange}
              />
            )}
          />
        </SelectField>
        <SelectField readonly required>
          <SelectField.Label>모집 단위</SelectField.Label>
          <Controller
            control={control}
            name="recruitType"
            render={({ field }) => (
              <SelectField.Input
                options={RECRUIT_TYPE_OPTIONS}
                value={field.value ?? null}
                onChange={field.onChange}
              />
            )}
          />
        </SelectField>
        <TextField readonly={!isEditing} required status={errors.name ? "error" : "default"}>
          <TextField.Label>이름</TextField.Label>
          <TextField.Input withClearButton {...register("name")} />
          {errors.name && (
            <TextField.Footer>
              <TextField.Helper>{errors.name.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
        <TextField readonly={!isEditing} required status={errors.phoneNumber ? "error" : "default"}>
          <TextField.Label>휴대폰 번호</TextField.Label>
          <TextField.Input inputMode="numeric" withClearButton {...register("phoneNumber")} />
          {errors.phoneNumber && (
            <TextField.Footer>
              <TextField.Helper>{errors.phoneNumber.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
        <SelectField readonly={!isEditing} required>
          <SelectField.Label>지원자 신분</SelectField.Label>
          <Controller
            control={control}
            name="careerDetails"
            render={({ field }) => (
              <SelectField.Input
                options={CAREER_DETAILS_OPTIONS}
                value={field.value ?? null}
                onChange={field.onChange}
              />
            )}
          />
        </SelectField>
        <TextField readonly={!isEditing} required status={errors.email ? "error" : "default"}>
          <TextField.Label>이메일</TextField.Label>
          <TextField.Input type="email" withClearButton {...register("email")} />
          {errors.email && (
            <TextField.Footer>
              <TextField.Helper>{errors.email.message}</TextField.Helper>
            </TextField.Footer>
          )}
        </TextField>
        <SelectField readonly={!isEditing}>
          <SelectField.Label>거주 지역</SelectField.Label>
          <Controller
            control={control}
            name="region"
            render={({ field }) => (
              <SelectField.Input
                options={REGION_OPTIONS}
                value={field.value ?? null}
                onChange={field.onChange}
              />
            )}
          />
        </SelectField>
        <SelectField readonly={!isEditing}>
          <SelectField.Label>직무 관련 경험 기간</SelectField.Label>
          <Controller
            control={control}
            name="experiencePeriod"
            render={({ field }) => (
              <SelectField.Input
                options={EXPERIENCE_PERIOD_OPTIONS}
                value={field.value ?? null}
                onChange={field.onChange}
              />
            )}
          />
        </SelectField>
        <MultiSelectField
          readonly={!isEditing}
          status={errors.interestedDomains ? "error" : "default"}
        >
          <MultiSelectField.Label tooltip={`최대 ${MAX_INTERESTED_DOMAINS}개까지 선택`}>
            관심 도메인
          </MultiSelectField.Label>
          <Controller
            control={control}
            name="interestedDomains"
            render={({ field }) => (
              <MultiSelectField.Input
                options={INTERESTED_DOMAIN_OPTIONS}
                maxValues={MAX_INTERESTED_DOMAINS}
                value={field.value ?? []}
                onChange={field.onChange}
              />
            )}
          />
          {errors.interestedDomains && (
            <MultiSelectField.Footer>
              <MultiSelectField.Helper>{errors.interestedDomains.message}</MultiSelectField.Helper>
            </MultiSelectField.Footer>
          )}
        </MultiSelectField>
        <SelectField readonly={!isEditing} disabled={selectionResultDisabled}>
          <SelectField.Label>합격 여부</SelectField.Label>
          <Controller
            control={control}
            name="selectionResult"
            disabled={selectionResultDisabled}
            render={({ field }) => (
              <SelectField.Input
                options={SELECTION_RESULT_OPTIONS}
                placeholder="옵션을 선택해주세요"
                value={field.value ?? null}
                onChange={field.onChange}
              />
            )}
          />
        </SelectField>
        <TextField readonly disabled={selectionResultDisabled}>
          <TextField.Label tooltip="지원서 목록에서 변경">예비 번호</TextField.Label>
          <TextField.Input
            placeholder="예비 합격 상태일 때 확인할 수 있어요"
            value={waitlistNumber ?? ""}
          />
        </TextField>
      </div>
      <Textarea readonly={!isEditing}>
        <Textarea.Label>비고</Textarea.Label>
        <Textarea.Control
          maxLength={MAX_NOTE_LENGTH}
          placeholder={isEditing ? "비고를 입력해주세요" : undefined}
          {...register("note")}
        />
        <Textarea.Footer>
          <Textarea.Counter />
        </Textarea.Footer>
      </Textarea>
    </div>
  );
}
