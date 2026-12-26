import type { RefObject } from "react";

import type { MailTemplate } from "@/apis/mail/schemas";
import { Drawer } from "@/components/common/drawer/Drawer";

import { MailTemplateFields } from "./MailTemplateFields";

interface MailTemplateDrawerProps {
  template: MailTemplate;
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function MailTemplateDrawer({
  template,
  open,
  onClose,
  fallbackFocusRef,
}: MailTemplateDrawerProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={template.name}
      maxWidth={840}
      fallbackFocusRef={fallbackFocusRef}
    >
      <MailTemplateFields template={template} />
    </Drawer>
  );
}
