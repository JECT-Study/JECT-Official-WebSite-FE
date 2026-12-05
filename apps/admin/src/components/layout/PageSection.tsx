import type { ReactNode } from "react";

interface PageSectionProps {
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

export function PageSection({ title, actions, children }: PageSectionProps) {
  return (
    <section className="flex flex-col">
      <div className="flex items-center gap-28 px-margin-lg py-12 desktop:px-margin-xl">
        <h2 className="min-w-0 flex-1 text-title-2 font-title-subtle break-keep text-object-boldest">
          {title}
        </h2>
        {actions && (
          <div className="flex shrink-0 items-center gap-16 max-desktop:hidden">{actions}</div>
        )}
      </div>
      <div className="flex flex-col gap-12 px-margin-lg py-16 desktop:px-margin-xl">{children}</div>
    </section>
  );
}
