import { Textarea } from "@jects/jds";
import { useController, useFormContext } from "react-hook-form";

import { MAX_MEMO_LENGTH, type SemesterMemberFormValues } from "./schemas";

export function MemoField() {
  const { control } = useFormContext<SemesterMemberFormValues>();
  const {
    field: { ref, name, value, onChange, onBlur },
  } = useController({ name: "memo", control });

  return (
    <Textarea readonly>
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
        <Textarea.Counter />
      </Textarea.Footer>
    </Textarea>
  );
}
