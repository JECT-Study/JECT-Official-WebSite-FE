import { type ReactNode, type Ref, useEffect, useImperativeHandle } from "react";

import { IconButton, Tooltip } from "@jects/jds";
import { type Editor, EditorContent, useEditor } from "@tiptap/react";

import { cn } from "@/utils/cn";

import { createExtensions } from "./createExtensions";
import { getMailBodyLength } from "./getMailBodyLength";
import { toEditorContent, toMailHtml } from "./serializer";
import { Toolbar } from "./Toolbar";

interface MailEditorHandle {
  focus: () => void;
}

interface MailEditorProps {
  ref?: Ref<MailEditorHandle>;
  label?: ReactNode;
  tooltip?: string;
  helperText?: ReactNode;
  /** toMailHtml로 변환한 HTML이다. 내용이 없으면 빈 문자열이다. */
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  /** 카운터에 최대 글자 수로 표시하며, 실제 입력을 막지는 않는다. */
  counterMax?: number;
  invalid?: boolean;
  readOnly?: boolean;
  required?: boolean;
}

function getValue(editor: Editor) {
  return editor.isEmpty ? "" : toMailHtml(editor.getHTML());
}

export function MailEditor({
  ref,
  label,
  tooltip,
  helperText,
  value = "",
  onChange,
  onBlur,
  placeholder,
  counterMax,
  invalid = false,
  readOnly = false,
  required = false,
}: MailEditorProps) {
  const editor = useEditor({
    extensions: createExtensions(placeholder),
    content: toEditorContent(value),
    editable: !readOnly,
    enableInputRules: false,
    enablePasteRules: ["link"],
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        // Tiptap은 읽기 전용일 때 tabindex를 제거하므로 JDS 필드처럼 포커스할 수 있도록 직접 지정한다.
        tabindex: "0",
        class: cn(
          "mail-editor-content min-h-[160px] resize-y overflow-auto px-12 py-10 font-body text-body-md font-body-normal text-object-bolder outline-none group-data-[readonly=true]:cursor-default group-data-[readonly=true]:resize-none"
        ),
      },
    },
    onUpdate: ({ editor }) => onChange?.(getValue(editor)),
    onBlur: () => onBlur?.(),
  });

  useImperativeHandle(ref, () => ({ focus: () => editor.commands.focus() }), [editor]);

  // useEditor는 리렌더 시 editable 옵션을 반영하지 않는다.
  useEffect(() => {
    editor.setEditable(!readOnly, false);
  }, [editor, readOnly]);

  useEffect(() => {
    if (value === getValue(editor)) return;
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent(toEditorContent(value), { emitUpdate: false })
      .run();
  }, [editor, value]);

  const handleLabelClick = () => {
    // 읽기 전용에서는 focus 명령이 동작하지 않으므로 본문 요소에 직접 포커스한다.
    if (readOnly) editor.view.dom.focus();
    else editor.commands.focus();
  };

  return (
    <div className="flex flex-col">
      {label != null && (
        <span className="mb-4 flex items-center gap-4">
          <span className="flex items-start gap-2">
            <span
              onClick={handleLabelClick}
              className="font-label text-label-sm font-label-normal text-object-neutral"
            >
              {label}
            </span>
            {required && (
              <span className="mt-[-2px] font-label text-label-sm font-label-normal text-feedback-notifying-static-inverse-bold">
                *
              </span>
            )}
          </span>
          {tooltip != null && (
            <Tooltip.Provider>
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <IconButton hierarchy="tertiary" size="2xs" icon="info" />
                </Tooltip.Trigger>
                <Tooltip.Content>{tooltip}</Tooltip.Content>
              </Tooltip.Root>
            </Tooltip.Provider>
          )}
        </span>
      )}
      <div
        data-readonly={readOnly}
        className={cn(
          "group relative flex flex-col overflow-clip rounded-8 border bg-surface-standard transition-[border-color,box-shadow] duration-100 ease-fluent",
          invalid
            ? "border-feedback-destructive-alpha-alternative ring-feedback-destructive-alpha-alternative"
            : "border-stroke-alpha-assistive ring-accent-alpha-alternative",
          // 읽기 전용 본문은 마우스 클릭 시 :focus-visible이 적용되지 않으므로 :focus-within으로 표시한다.
          readOnly ? "focus-within:ring-2" : "has-[:focus-visible]:ring-2",
          !readOnly &&
            (invalid
              ? "focus-within:border-feedback-destructive-normal"
              : "focus-within:border-accent-normal")
        )}
      >
        {!readOnly && <Toolbar editor={editor} />}
        <EditorContent editor={editor} />
      </div>
      {(helperText != null || counterMax != null) && (
        <div
          className={cn(
            "mt-6 flex gap-8 font-label text-label-sm font-label-normal",
            invalid ? "text-feedback-destructive-normal" : "text-object-alternative"
          )}
        >
          {helperText != null && <span>{helperText}</span>}
          {counterMax != null && (
            <span className="ml-auto">
              {getMailBodyLength(value)}/{counterMax}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
