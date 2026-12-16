import { Textarea } from "@jects/jds";
import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  useController,
} from "react-hook-form";

interface MemberMemoFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPathByValue<TValues, string>;
  maxLength: number;
  readonly?: boolean;
}

export function MemberMemoField<TValues extends FieldValues>({
  control,
  name,
  maxLength,
  readonly = false,
}: MemberMemoFieldProps<TValues>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });

  return (
    <Textarea readonly={readonly} status={error ? "error" : "default"}>
      <Textarea.Label>비고</Textarea.Label>
      <Textarea.Control
        ref={ref}
        name={name}
        maxLength={maxLength}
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
