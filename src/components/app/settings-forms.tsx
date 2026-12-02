"use client";

import { Copy, ExternalLink } from "lucide-react";
import { useActionState, useId, useState, useTransition } from "react";
import { setAlertChannelAction, type ActionState } from "@/app/(app)/actions";
import { FormMessage, Submit } from "@/components/form-bits";

type Act = (state: ActionState, form: FormData) => Promise<ActionState>;
type Plain = () => Promise<ActionState>;

export function ActionForm({
  action,
  children,
  submit,
  pendingText = "Saving…",
  variant = "ink",
}: {
  action: Act;
  children?: React.ReactNode;
  submit: string;
  pendingText?: string;
  variant?: "ink" | "ghost" | "yellow";
}) {
  const [state, run] = useActionState(action, null);
  return (
    <form action={run} className="space-y-4">
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Submit variant={variant} pendingText={pendingText}>
          {submit}
        </Submit>
        <FormMessage state={state} />
      </div>
      {state?.link && <LinkBox link={state.link} />}
    </form>
  );
}

export function ButtonAction({ action, label, pendingText, variant = "ghost" }: { action: Plain; label: string; pendingText: string; variant?: "ghost" | "ink" | "yellow" }) {
  const [state, run] = useActionState<ActionState, FormData>(() => action(), null);
  return (
    <form action={run} className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Submit variant={variant} pendingText={pendingText}>
          {label}
        </Submit>
        <FormMessage state={state} />
      </div>
      {state?.link && <LinkBox link={state.link} />}
    </form>
  );
}

/** On/off switch for an alert channel; saves the moment it is flipped. */
export function ChannelSwitch({
  channel,
  label,
  hint,
  defaultOn,
  disabled = false,
}: {
  channel: "email" | "telegram";
  label: string;
  hint?: React.ReactNode;
  defaultOn: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  const [on, setOn] = useState(defaultOn && !disabled);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const flip = () => {
    const next = !on;
    setOn(next);
    setError(null);
    start(async () => {
      const res = await setAlertChannelAction(channel, next);
      if (res?.error) {
        setOn(!next);
        setError(res.error);
      }
    });
  };

  return (
    <div className="flex items-center justify-between gap-4 border-b border-rule py-3 first:pt-0">
      <div className="min-w-0">
        <p id={`${id}-label`} className="font-medium">
          {label}
        </p>
        {error ? (
          <p role="status" className="text-[13px] font-medium text-rise">
            {error}
          </p>
        ) : (
          hint && <p className="text-[13px] text-muted">{hint}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-label`}
        disabled={disabled || pending}
        onClick={flip}
        className="group inline-flex shrink-0 items-center gap-2.5 rounded-full disabled:cursor-not-allowed disabled:opacity-45 aria-busy:cursor-wait"
        aria-busy={pending}
      >
        <span
          className={`relative h-7 w-[50px] rounded-full border transition-colors duration-200 ${on ? "border-ink bg-ink" : "border-muted/70 bg-track"}`}
        >
          <span
            className={`absolute top-[2px] left-[2px] size-[22px] rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.3)] transition-transform duration-200 ease-out ${on ? "translate-x-[22px] bg-yellow" : "translate-x-0 bg-card"}`}
          />
        </span>
        <span className="w-8 text-left font-display text-[14px] font-bold tracking-[0.08em] uppercase">{on ? "On" : "Off"}</span>
      </button>
    </div>
  );
}

function LinkBox({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const external = link.startsWith("https://t.me/");
  return (
    <div className="flex items-center gap-2 rounded-[6px] border border-ink bg-card p-2">
      <code className="min-w-0 flex-1 truncate px-1 text-[13px]">{link}</code>
      {external ? (
        <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-ink px-3 text-[14px] font-semibold text-flap">
          Open <ExternalLink aria-hidden className="size-3.5" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))}
          className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-ink px-3 text-[14px] font-semibold text-flap"
        >
          <Copy aria-hidden className="size-3.5" /> {copied ? "Copied" : "Copy"}
        </button>
      )}
    </div>
  );
}
