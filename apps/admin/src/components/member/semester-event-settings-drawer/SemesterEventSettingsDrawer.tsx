import { useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { type DialogContent, showDialog } from "@ject/ui/dialog";
import { IconButton, LabelButton, SelectField, Spinner, Tabs } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import { semesterQueries } from "@/apis/semester/queries";
import type { Semester, SemesterEventType } from "@/apis/semester/schemas";
import { Drawer } from "@/components/common/drawer/Drawer";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { TOAST_CONTENT } from "@/constants/toast";
import { useEditSemesterEventsMutation } from "@/hooks/semester/useEditSemesterEventsMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import { cn } from "@/utils/cn";

import {
  MAX_SEMESTER_EVENTS,
  semesterEventsFormSchema,
  type SemesterEventsFormValues,
  toSemesterEventsChanges,
  toSemesterEventsFormValues,
} from "./schemas";
import { SemesterEventFields } from "./SemesterEventFields";

interface SemesterEventTab {
  type: SemesterEventType;
  label: string;
  title: string;
}

const SEMESTER_EVENT_TABS = [
  { type: "EVENT", label: "필수 행사", title: "필수 행사 참석 여부" },
  { type: "SURVEY", label: "만족도 조사", title: "만족도 조사 참여 여부" },
] as const satisfies readonly SemesterEventTab[];

function getLatestSemesterId(semesters: Semester[] = []) {
  if (semesters.length === 0) return null;
  return Math.max(...semesters.map(({ id }) => id));
}

interface SemesterEventSettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SemesterEventSettingsDrawer({ open, onClose }: SemesterEventSettingsDrawerProps) {
  const {
    data: semesters,
    isPending: isSemestersPending,
    isError: isSemestersError,
    refetch: refetchSemesters,
  } = useQuery({
    ...semesterQueries.list(),
    enabled: open,
    meta: { refetchErrorToast: TOAST_CONTENT.loadSemesterEventsFailed },
  });
  const [selectedSemesterId, setSelectedSemesterId] = useState<number | null>(null);
  const semesterId = selectedSemesterId ?? getLatestSemesterId(semesters);
  const [selectedTab, setSelectedTab] = useState<(typeof SEMESTER_EVENT_TABS)[number]>(
    SEMESTER_EVENT_TABS[0]
  );
  const [isEditing, setIsEditing] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const {
    data: savedEvents,
    isError: isEventsError,
    isFetching,
    refetch: refetchEvents,
  } = useQuery({
    ...semesterQueries.events(semesterId, selectedTab.type),
    enabled: open,
    meta: { refetchErrorToast: TOAST_CONTENT.loadSemesterEventsFailed },
  });
  const eventsLoading = useDelayedLoading(
    open && (isSemestersPending || (semesterId != null && !savedEvents && !isEventsError))
  );
  const form = useForm<SemesterEventsFormValues>({
    resolver: zodResolver(semesterEventsFormSchema),
    values: savedEvents && toSemesterEventsFormValues(savedEvents),
  });
  const { isDirty } = form.formState;
  const editingEventCount = useWatch({ control: form.control, name: "events" })?.length ?? 0;
  const eventCount = isEditing ? editingEventCount : (savedEvents?.length ?? 0);
  const { mutate: editEvents, isPending: isSaving } = useEditSemesterEventsMutation();

  const cancelEditing = () => {
    form.reset();
    setIsEditing(false);
  };

  const confirmDiscard = (dialogContent: DialogContent, onDiscard: () => void) => {
    if (!isDirty) return onDiscard();
    void showDialog(dialogContent, { onPrimaryClick: onDiscard });
  };

  const changeSemester = (value: string) => {
    confirmDiscard(DIALOG_CONTENT.changeSemester, () => {
      cancelEditing();
      setSelectedSemesterId(Number(value));
    });
  };

  const changeTab = (value: string) => {
    const nextTab = SEMESTER_EVENT_TABS.find(({ type }) => type === value);
    if (!nextTab) return;
    confirmDiscard(DIALOG_CONTENT.changeSemesterEventType, () => {
      cancelEditing();
      setSelectedTab(nextTab);
    });
  };

  const closeDrawer = () => {
    if (isSaving) return;
    confirmDiscard(DIALOG_CONTENT.leaveSemesterEvents, onClose);
  };

  const saveEditing = form.handleSubmit((values) => {
    if (!savedEvents || semesterId == null) return;

    const changes = toSemesterEventsChanges(savedEvents, values);
    const hasChanges =
      changes.deletedIds.length > 0 || changes.created.length > 0 || changes.updated.length > 0;
    if (!hasChanges) {
      cancelEditing();
      return;
    }

    editEvents({ semesterId, type: selectedTab.type, ...changes }, { onSuccess: cancelEditing });
  });

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) closeDrawer();
      }}
      onCloseComplete={cancelEditing}
      title="기수별 활동 정보 설정"
      headerAction={
        <IconButton
          hierarchy="tertiary"
          size="2xl"
          icon="x"
          disabled={isSaving}
          onClick={closeDrawer}
        />
      }
    >
      <div className="flex flex-col gap-32 px-margin-lg pt-24 pb-40">
        <SelectField>
          <SelectField.Label>기수</SelectField.Label>
          <SelectField.Input
            options={(semesters ?? []).map(({ id, name }) => ({ value: String(id), label: name }))}
            placeholder="기수를 선택해주세요"
            value={semesterId == null ? null : String(semesterId)}
            disabled={isSaving}
            onChange={changeSemester}
          />
        </SelectField>
        <Tabs.Root
          value={selectedTab.type}
          onValueChange={changeTab}
          className="flex flex-col gap-32"
        >
          <Tabs.List>
            {SEMESTER_EVENT_TABS.map(({ type, label }) => (
              <Tabs.Trigger key={type} value={type} disabled={isSaving}>
                {label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <section className="flex flex-col gap-24">
            <div className="flex items-center gap-24">
              <div className="flex flex-1 items-center gap-16">
                <h3 className="font-title text-title-1 font-title-subtle text-object-bolder">
                  {selectedTab.title}
                </h3>
                <span className="text-label-md font-label-normal text-object-static-alternative">
                  {eventCount}/{MAX_SEMESTER_EVENTS}
                </span>
              </div>
              {isEditing ? (
                <div className="flex items-center gap-16">
                  <LabelButton
                    hierarchy="tertiary"
                    size="md"
                    disabled={isSaving}
                    onClick={cancelEditing}
                  >
                    취소
                  </LabelButton>
                  <LabelButton
                    hierarchy="accent"
                    size="md"
                    disabled={isSaving}
                    onClick={() => void saveEditing()}
                  >
                    편집 완료
                  </LabelButton>
                </div>
              ) : (
                <LabelButton
                  hierarchy="tertiary"
                  size="md"
                  prefixIcon="pencil"
                  disabled={!savedEvents || isFetching || isEventsError}
                  onClick={() => setIsEditing(true)}
                >
                  목록 편집
                </LabelButton>
              )}
            </div>
            {((isSemestersError && !semesters) || (isEventsError && !savedEvents)) && (
              <LoadErrorState
                {...EMPTY_STATE_CONTENT.semesterEventsLoadFailed}
                onRetry={() => void (isSemestersError ? refetchSemesters() : refetchEvents())}
              />
            )}
            {eventsLoading.isLoading && (
              <div className="flex justify-center py-40">
                <Spinner size="xl" className={cn(!eventsLoading.isVisible && "invisible")} />
              </div>
            )}
            {savedEvents && !eventsLoading.isLoading && (
              <FormProvider {...form}>
                <form onSubmit={(event) => event.preventDefault()}>
                  <fieldset disabled={isSaving} className="min-w-0">
                    <SemesterEventFields isEditing={isEditing} addButtonRef={addButtonRef} />
                  </fieldset>
                </form>
              </FormProvider>
            )}
          </section>
        </Tabs.Root>
      </div>
    </Drawer>
  );
}
