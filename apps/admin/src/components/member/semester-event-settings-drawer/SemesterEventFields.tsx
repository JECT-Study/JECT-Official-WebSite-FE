import type { RefObject } from "react";

import { showDialog } from "@ject/ui/dialog";
import { BlockButton, IconButton, TextField } from "@jects/jds";
import { useFieldArray, useFormContext } from "react-hook-form";

import { DIALOG_CONTENT } from "@/constants/dialog";

import { MAX_SEMESTER_EVENTS, type SemesterEventsFormValues } from "./schemas";

interface SemesterEventFieldsProps {
  isEditing: boolean;
  addButtonRef: RefObject<HTMLButtonElement | null>;
}

export function SemesterEventFields({ isEditing, addButtonRef }: SemesterEventFieldsProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<SemesterEventsFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "events" });

  const openDeleteDialog = (index: number) => {
    void showDialog(DIALOG_CONTENT.deleteSemesterEventField, {
      onPrimaryClick: () => remove(index),
      fallbackFocusRef: addButtonRef,
    });
  };

  return (
    <div className="flex flex-col gap-28">
      {fields.length > 0 && (
        <div className="flex flex-col gap-20">
          {fields.map((field, index) => {
            const error = errors.events?.[index]?.name;

            return (
              <TextField key={field.id} readonly={!isEditing} status={error ? "error" : "default"}>
                <TextField.Label>{index + 1}</TextField.Label>
                <div className="flex items-center gap-10">
                  <TextField.Input
                    {...register(`events.${index}.name`)}
                    className="flex-1"
                    placeholder="필드명을 작성해주세요"
                  />
                  {isEditing && (
                    <IconButton
                      hierarchy="tertiary"
                      size="lg"
                      icon="x"
                      onClick={() => openDeleteDialog(index)}
                    />
                  )}
                </div>
                {error && (
                  <TextField.Footer>
                    <TextField.Helper>{error.message}</TextField.Helper>
                  </TextField.Footer>
                )}
              </TextField>
            );
          })}
        </div>
      )}
      <BlockButton
        ref={addButtonRef}
        hierarchy="secondary"
        variant="outlined"
        size="md"
        prefixIcon="plus"
        className="w-full"
        disabled={!isEditing || fields.length >= MAX_SEMESTER_EVENTS}
        onClick={() => append({ eventId: null, name: "" })}
      >
        필드 추가
      </BlockButton>
    </div>
  );
}
