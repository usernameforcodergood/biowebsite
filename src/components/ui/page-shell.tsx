import { ViewTransition } from "react";

/** Wraps every page, so moving between routes cross-fades (see globals.css). */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
