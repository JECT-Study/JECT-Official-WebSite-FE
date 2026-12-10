import { Icon } from "@jects/jds";

import { EmptyValue } from "./EmptyValue";

interface NoteCellProps {
  hasNote: boolean;
}

export function NoteCell({ hasNote }: NoteCellProps) {
  if (!hasNote) return <EmptyValue />;

  return <Icon name="sticky-note" size="lg" className="text-object-alternative" />;
}
