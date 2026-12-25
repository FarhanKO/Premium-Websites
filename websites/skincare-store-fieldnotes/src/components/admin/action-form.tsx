"use client";

import * as React from "react";

type Result = { ok?: string; error?: string } | null;

/** A form that keeps what was typed when the server finds a mistake. */
export function ActionForm({ action, children, className, confirm }: { action: (s: Result, f: FormData) => Promise<Result>; children: React.ReactNode; className?: string; confirm?: string }) {
  const [state, run, pending] = React.useActionState(action, null);
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        React.startTransition(() => run(data));
      }}
    >
      <fieldset disabled={pending} style={{ display: "contents" }}>
        {children}
      </fieldset>
      <p role="status" className={state?.error ? "adm-err" : "adm-ok"}>
        {pending ? "Saving…" : (state?.error ?? state?.ok ?? "")}
      </p>
    </form>
  );
}
