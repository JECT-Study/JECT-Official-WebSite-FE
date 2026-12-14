import { Textarea } from "@jects/jds";
import { useController, useFormContext } from "react-hook-form";

import { MAX_MEMO_LENGTH, type SemesterMemberFormValues } from "./schemas";

interface MemoFieldProps {
  readonly: boolean;
}

export function MemoField({ readonly }: MemoFieldProps) {
  const { control } = useFormContext<SemesterMemberFormValues>();
  const {
    field: { ref, name, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name: "memo", control });

  return (
    <Textarea readonly={readonly} status={error ? "error" : "default"}>
      <Textarea.Label>비고</Textarea.Label>
      <Textarea.Control
        ref={ref}
        name={name}
        maxLength={MAX_MEMO_LENGTH}
        placeholder="비고를 입력해주세요"
        value={value ?? ""}
        onChange={onChange}
        onBlur={onBlur}
      />
      <Textarea.Footer>
        {error && <Textarea.Helper>{error.message}</Textarea.Helper>}
        <Textarea.Counter />
      </Textarea.Footer>
    </Textarea>
  );
}
