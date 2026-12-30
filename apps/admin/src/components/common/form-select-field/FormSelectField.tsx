import { SelectField, type SelectOption } from "@jects/jds";
import {
  type Control,
  type FieldPathByValue,
  type FieldValues,
  type PathValue,
  useController,
} from "react-hook-form";

interface FormSelectOption<TValue extends string> extends SelectOption {
  value: TValue;
}

interface FormSelectFieldProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | null>,
> {
  control: Control<TValues>;
  name: TName;
  label: string;
  placeholder: string;
  options: FormSelectOption<Extract<PathValue<TValues, TName>, string>>[];
  tooltip?: string;
  readonly?: boolean;
  required?: boolean;
}

export function FormSelectField<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | null>,
>({
  control,
  name,
  label,
  placeholder,
  options,
  tooltip,
  readonly = false,
  required,
}: FormSelectFieldProps<TValues, TName>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ name, control });

  return (
    <SelectField readonly={readonly} required={required} status={error ? "error" : "default"}>
      <SelectField.Label tooltip={tooltip}>{label}</SelectField.Label>
      <SelectField.Input
        ref={ref}
        name={name}
        options={options}
        placeholder={placeholder}
        value={value ?? null}
        onChange={onChange}
        onBlur={onBlur}
      />
      {error && <SelectField.Helper>{error.message}</SelectField.Helper>}
    </SelectField>
  );
}
