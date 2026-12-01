"use client";

import { ArrowRight, Check, LoaderCircle, Paperclip, X } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { completeInquiry, submitInquiry } from "@/app/developer/actions";
import { site } from "@/content/site";
import {
  ACCEPTED_EXTENSIONS,
  BUDGETS,
  FILE_RULES,
  formatBytes,
  isNeed,
  LIMITS,
  NEEDS,
  TIMELINES,
} from "@/lib/inquiries/options";
import type { UploadSlot } from "@/lib/inquiries/types";
import {
  type FieldErrors,
  type FieldName,
  normalizeInquiry,
  validateFile,
  validateFileSet,
  validateInquiry,
} from "@/lib/inquiries/validate";
import { cn } from "@/lib/utils";
import { PRESELECT_EVENT } from "./preselect";
import { Accent, display } from "./type";

type Phase =
  | { name: "editing" }
  | { name: "sending" }
  | { name: "uploading"; percent: number; current: number; total: number }
  | { name: "finishing" }
  | { name: "done"; reference: string; firstName: string; email: string; failedFiles: string[]; warning?: string };

const ERROR = "text-[#9a3b26]";
const FIELD_ORDER: FieldName[] = ["fullName", "email", "company", "needs", "projectTitle", "description", "problem", "referenceLinks", "files"];

/** Uploads one file straight to private storage with progress (fetch has no upload progress). */
function uploadFile(slot: UploadSlot, file: File, onProgress: (loaded: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", slot.signedUrl);
    xhr.setRequestHeader("Content-Type", slot.contentType);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(file);
  });
}

export function InquiryForm() {
  const [round, setRound] = useState(0);
  return <InquiryFormInner key={round} onReset={() => setRound((r) => r + 1)} />;
}

function InquiryFormInner({ onReset }: { onReset: () => void }) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const mountedAt = useRef(0);

  const [needs, setNeeds] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: "editing" });

  const busy = phase.name === "sending" || phase.name === "uploading" || phase.name === "finishing";

  useEffect(() => {
    mountedAt.current = Date.now();
    const onPreselect = (e: Event) => {
      const add = ((e as CustomEvent<string[]>).detail ?? []).filter(isNeed);
      setNeeds((prev) => [...new Set([...prev, ...add])]);
      setErrors((prev) => ({ ...prev, needs: undefined }));
    };
    window.addEventListener(PRESELECT_EVENT, onPreselect);
    return () => window.removeEventListener(PRESELECT_EVENT, onPreselect);
  }, []);

  useEffect(() => {
    if (phase.name === "done") doneRef.current?.focus();
  }, [phase.name]);

  const clearError = (name: FieldName) => errors[name] && setErrors((prev) => ({ ...prev, [name]: undefined }));

  function focusFirstError(errs: FieldErrors) {
    const first = FIELD_ORDER.find((f) => errs[f]);
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const data = new FormData(event.currentTarget);
    const input = normalizeInquiry({
      fullName: data.get("fullName"),
      email: data.get("email"),
      company: data.get("company"),
      needs,
      projectTitle: data.get("projectTitle"),
      description: data.get("description"),
      problem: data.get("problem"),
      referenceLinks: data.get("referenceLinks"),
      budget,
      timeline,
    });
    const fileMeta = files.map((f) => ({ name: f.name, size: f.size }));

    const found = validateInquiry(input);
    const fileProblem = validateFileSet(fileMeta);
    if (fileProblem) found.files = fileProblem;
    if (Object.keys(found).length) {
      setErrors(found);
      setMessage("A few details need another look — they're marked below.");
      focusFirstError(found);
      return;
    }

    setErrors({});
    setMessage(null);
    setPhase({ name: "sending" });

    let result: Awaited<ReturnType<typeof submitInquiry>>;
    try {
      result = await submitInquiry({
        fields: input,
        files: fileMeta,
        website: data.get("website"),
        elapsedMs: Date.now() - mountedAt.current,
      });
    } catch {
      setPhase({ name: "editing" });
      setMessage("I couldn't reach the server. Please check your connection and try again.");
      return;
    }

    if (!result.ok) {
      setPhase({ name: "editing" });
      setErrors(result.errors ?? {});
      setMessage(result.message);
      if (result.errors) focusFirstError(result.errors);
      return;
    }

    const failedFiles: string[] = [];
    let warning: string | undefined;

    if (result.uploads.length) {
      const total = result.uploads.reduce((sum, s) => sum + files[s.index].size, 0);
      let finished = 0;
      for (const [n, slot] of result.uploads.entries()) {
        const file = files[slot.index];
        setPhase({ name: "uploading", percent: Math.round((finished / total) * 100), current: n + 1, total: result.uploads.length });
        try {
          await uploadFile(slot, file, (loaded) =>
            setPhase({
              name: "uploading",
              percent: Math.min(99, Math.round(((finished + loaded) / total) * 100)),
              current: n + 1,
              total: result.uploads.length,
            }),
          );
        } catch {
          failedFiles.push(file.name);
        }
        finished += file.size;
      }

      setPhase({ name: "finishing" });
      const done = await completeInquiry({ inquiryId: result.inquiryId, ticket: result.ticket }).catch(() => null);
      if (!done || !done.ok) warning = done?.message ?? "Your request was saved, but I couldn't confirm the files.";
    }

    setPhase({
      name: "done",
      reference: result.reference,
      firstName: input.fullName.split(" ")[0],
      email: input.email,
      failedFiles,
      warning,
    });
  }

  if (phase.name === "done") {
    return (
      <div className="rounded-[var(--radius-frame)] bg-paper p-6 text-ink sm:p-10 md:p-14" role="status">
        <p className="eyebrow flex items-center gap-3 text-ink-mute">
          <span className="grid size-6 place-items-center rounded-full bg-forest text-paper">
            <Check className="size-3.5" aria-hidden />
          </span>
          Request received · {phase.reference}
        </p>
        <h3 ref={doneRef} tabIndex={-1} className={cn(display, "mt-8 text-[clamp(2.4rem,5vw,4rem)] outline-none")}>
          Thank you, <Accent>{phase.firstName}.</Accent>
        </h3>
        <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ink-soft">
          Your request is in. A confirmation is on its way to <strong className="font-medium text-ink">{phase.email}</strong>,
          and I&rsquo;ll read everything myself and reply to you there. Keep the reference{" "}
          <span className="font-mono text-[0.9em] text-ink">{phase.reference}</span> in case you need it.
        </p>
        {(phase.failedFiles.length > 0 || phase.warning) && (
          <div className="mt-6 max-w-xl rounded-xl border border-[#9a3b26]/30 bg-[#9a3b26]/5 p-4 text-sm leading-relaxed text-ink-soft">
            {phase.failedFiles.length > 0 && (
              <p>
                {phase.failedFiles.length === 1 ? "One file" : "Some files"} didn&rsquo;t upload ({phase.failedFiles.join(", ")}).
                Just reply to the confirmation email with {phase.failedFiles.length === 1 ? "it" : "them"} attached.
              </p>
            )}
            {phase.warning && <p className={phase.failedFiles.length ? "mt-2" : ""}>{phase.warning}</p>}
          </div>
        )}
        <button
          type="button"
          onClick={onReset}
          className="mt-10 inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          Send another request
        </button>
      </div>
    );
  }

  const status =
    phase.name === "sending"
      ? "Sending your request…"
      : phase.name === "uploading"
        ? `Uploading ${phase.total > 1 ? `file ${phase.current} of ${phase.total}` : "your file"}… ${phase.percent}%`
        : phase.name === "finishing"
          ? "Almost done…"
          : "";

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="request-title"
      className="rounded-[var(--radius-frame)] bg-paper p-5 text-ink sm:p-8 md:p-12"
    >
      <p className="max-w-xl text-[0.95rem] leading-relaxed text-ink-soft">
        Fields marked <span className="text-ink">required</span> are all I need. Everything else is optional — add what you
        know, skip what you don&rsquo;t.
      </p>

      {message && (
        <div role="alert" className={cn("mt-6 rounded-xl border border-[#9a3b26]/30 bg-[#9a3b26]/5 px-4 py-3 text-sm", ERROR)}>
          {message}
        </div>
      )}

      {/* Honeypot: invisible to people, irresistible to bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <fieldset disabled={busy} className="contents">
        <Group number="01" title="About you">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={id("name")} label="Full name" required error={errors.fullName}>
              {(a) => (
                <input
                  {...a}
                  data-field="fullName"
                  name="fullName"
                  autoComplete="name"
                  maxLength={LIMITS.fullName.max}
                  onChange={() => clearError("fullName")}
                  className={inputClass}
                />
              )}
            </Field>
            <Field id={id("email")} label="Email address" required error={errors.email}>
              {(a) => (
                <input
                  {...a}
                  data-field="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={LIMITS.email.max}
                  onChange={() => clearError("email")}
                  className={inputClass}
                />
              )}
            </Field>
            <Field id={id("company")} label="Business or company" optional error={errors.company} className="sm:col-span-2">
              {(a) => (
                <input
                  {...a}
                  data-field="company"
                  name="company"
                  autoComplete="organization"
                  maxLength={LIMITS.company.max}
                  className={inputClass}
                />
              )}
            </Field>
          </div>
        </Group>

        <Group number="02" title="What do you need?">
          <fieldset
            aria-describedby={`${id("needs")}-hint${errors.needs ? ` ${id("needs")}-error` : ""}`}
            aria-invalid={Boolean(errors.needs) || undefined}
          >
            <legend className="text-[0.95rem] font-medium">
              Choose everything that might apply <span className="font-normal text-ink-mute">(required)</span>
            </legend>
            <p id={`${id("needs")}-hint`} className="mt-1 text-sm text-ink-mute">
              Not sure what to call it? “Something else” is a perfectly good answer.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {NEEDS.map((n, i) => (
                <Choice
                  key={n.value}
                  type="checkbox"
                  name="needs"
                  value={n.value}
                  label={n.label}
                  checked={needs.includes(n.value)}
                  dataField={i === 0 ? "needs" : undefined}
                  onChange={(checked) => {
                    setNeeds((prev) => (checked ? [...prev, n.value] : prev.filter((v) => v !== n.value)));
                    clearError("needs");
                  }}
                />
              ))}
            </div>
            {errors.needs && (
              <p id={`${id("needs")}-error`} className={cn("mt-3 text-sm", ERROR)}>
                {errors.needs}
              </p>
            )}
          </fieldset>
        </Group>

        <Group number="03" title="Your project">
          <div className="grid gap-6">
            <Field id={id("title")} label="Project title" optional hint="A working name is fine." error={errors.projectTitle}>
              {(a) => (
                <input
                  {...a}
                  data-field="projectTitle"
                  name="projectTitle"
                  maxLength={LIMITS.projectTitle.max}
                  placeholder="e.g. A booking site for my yoga studio"
                  className={inputClass}
                />
              )}
            </Field>
            <Field
              id={id("description")}
              label="Describe your idea"
              required
              hint="What would you like to build, and who is it for? A few sentences in your own words are enough."
              error={errors.description}
            >
              {(a) => (
                <textarea
                  {...a}
                  data-field="description"
                  name="description"
                  rows={6}
                  maxLength={LIMITS.description.max}
                  onChange={() => clearError("description")}
                  placeholder="I run a small guesthouse and spend hours answering the same booking questions by email…"
                  className={cn(inputClass, "min-h-40 resize-y leading-relaxed")}
                />
              )}
            </Field>
            <Field
              id={id("problem")}
              label="What problem are you trying to solve?"
              optional
              hint="What isn't working today — or what would be better if this existed?"
              error={errors.problem}
            >
              {(a) => (
                <textarea
                  {...a}
                  data-field="problem"
                  name="problem"
                  rows={3}
                  maxLength={LIMITS.problem.max}
                  className={cn(inputClass, "resize-y leading-relaxed")}
                />
              )}
            </Field>
            <Field
              id={id("refs")}
              label="Reference websites or inspiration"
              optional
              hint="Sites or apps you like — or dislike. One per line."
              error={errors.referenceLinks}
            >
              {(a) => (
                <textarea
                  {...a}
                  data-field="referenceLinks"
                  name="referenceLinks"
                  rows={2}
                  maxLength={LIMITS.referenceLinks.max}
                  placeholder="https://"
                  className={cn(inputClass, "resize-y font-mono text-sm leading-relaxed")}
                />
              )}
            </Field>
            <FileField
              id={id("files")}
              files={files}
              error={errors.files}
              onChange={(next) => {
                setFiles(next);
                clearError("files");
              }}
            />
          </div>
        </Group>

        <Group number="04" title="Budget & timeline">
          <div className="grid gap-8">
            <ChoiceGroup
              legend="Budget"
              hint="A rough range helps me suggest the right approach. Not sure? That's fine."
              name="budget"
              options={BUDGETS}
              value={budget}
              onChange={setBudget}
            />
            <ChoiceGroup legend="Timeline" name="timeline" options={TIMELINES} value={timeline} onChange={setTimeline} />
          </div>
        </Group>

        <div className="mt-10 flex flex-col gap-5 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-sm text-xs leading-relaxed text-ink-mute">
            Your details are used only to reply to this request — never shared, never added to a mailing list.
          </p>
          <button
            type="submit"
            className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-ink px-8 font-mono text-xs tracking-[0.12em] text-paper uppercase transition-colors hover:bg-forest disabled:cursor-wait disabled:opacity-80"
          >
            {busy ? (
              <>
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
                {phase.name === "uploading" ? `Uploading ${phase.percent}%` : "Sending"}
              </>
            ) : (
              <>
                Send my request
                <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
              </>
            )}
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {status}
        </p>
      </fieldset>

      <p className="mt-6 text-xs text-ink-mute">
        Something not working? Email me at{" "}
        <a href={`mailto:${site.email}`} className="underline underline-offset-2 hover:text-ink">
          {site.email}
        </a>
        .
      </p>
    </form>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────────

const inputClass =
  "w-full rounded-xl border border-line bg-white/55 px-4 py-3 text-base text-ink placeholder:text-ink-mute/60 transition-colors hover:border-ink-mute focus:border-ink focus:bg-white focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive aria-[invalid=true]:border-[#9a3b26] disabled:opacity-60";

function Group({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 grid gap-5 border-t border-line pt-8 md:grid-cols-[9.5rem_1fr] md:gap-8" aria-label={title}>
      <h3 className="eyebrow pt-1 text-ink-mute">
        {number} — {title}
      </h3>
      <div>{children}</div>
    </section>
  );
}

type A11yProps = { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean; "aria-required"?: boolean };

function Field({
  id,
  label,
  required,
  optional,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: (props: A11yProps) => React.ReactNode;
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[0.95rem] font-medium">
        {label}{" "}
        {required && <span className="font-normal text-ink-mute">(required)</span>}
        {optional && <span className="font-normal text-ink-mute">(optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-mute">
          {hint}
        </p>
      )}
      <div className="mt-2.5">
        {children({
          id,
          "aria-describedby": describedBy,
          "aria-invalid": error ? true : undefined,
          "aria-required": required || undefined,
        })}
      </div>
      {error && (
        <p id={`${id}-error`} className={cn("mt-2 text-sm", ERROR)}>
          {error}
        </p>
      )}
    </div>
  );
}

function Choice({
  type,
  name,
  value,
  label,
  checked,
  onChange,
  dataField,
}: {
  type: "checkbox" | "radio";
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  dataField?: string;
}) {
  return (
    <label className="relative cursor-pointer">
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        data-field={dataField}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[0.925rem] transition-colors select-none",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-olive",
          checked ? "border-ink bg-ink text-paper" : "border-line bg-white/55 text-ink-soft hover:border-ink-mute hover:text-ink",
        )}
      >
        {checked && <Check className="-ml-1 size-3.5" aria-hidden />}
        {label}
      </span>
    </label>
  );
}

function ChoiceGroup({
  legend,
  hint,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  hint?: string;
  name: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  const hintId = useId();
  return (
    <fieldset aria-describedby={hint ? hintId : undefined}>
      <legend className="text-[0.95rem] font-medium">
        {legend} <span className="font-normal text-ink-mute">(optional)</span>
      </legend>
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-ink-mute">
          {hint}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {options.map((o) => (
          <Choice
            key={o.value}
            type="radio"
            name={name}
            value={o.value}
            label={o.label}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
        ))}
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="px-3 py-2.5 text-sm text-ink-mute underline-offset-2 hover:text-ink hover:underline"
          >
            Clear
          </button>
        )}
      </div>
    </fieldset>
  );
}

function FileField({
  id,
  files,
  error,
  onChange,
}: {
  id: string;
  files: File[];
  error?: string;
  onChange: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);

  const add = (list: FileList | null) => {
    if (!list?.length) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!next.some((x) => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified)) next.push(f);
    }
    onChange(next);
  };

  return (
    <div>
      <p className="text-[0.95rem] font-medium" id={`${id}-label`}>
        Files <span className="font-normal text-ink-mute">(optional)</span>
      </p>
      <p id={`${id}-hint`} className="mt-1 text-sm text-ink-mute">
        Sketches, documents, screenshots, a logo — whatever helps. Up to {FILE_RULES.maxFiles} files,{" "}
        {formatBytes(FILE_RULES.maxBytes)} each.
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          add(e.dataTransfer.files);
        }}
        className={cn(
          "mt-2.5 rounded-xl border border-dashed px-5 py-7 text-center transition-colors",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-olive has-[:focus-visible]:outline",
          dragging ? "border-ink bg-white" : error ? "border-[#9a3b26]" : "border-ink-mute/50 bg-white/35",
        )}
      >
        <input
          id={id}
          type="file"
          multiple
          data-field="files"
          accept={ACCEPTED_EXTENSIONS.map((e) => `.${e}`).join(",")}
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
          aria-invalid={error ? true : undefined}
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />
        <label htmlFor={id} className="inline-flex cursor-pointer flex-col items-center gap-2 text-[0.95rem] text-ink-soft">
          <Paperclip className="size-5 text-ink-mute" aria-hidden />
          <span>
            <span className="text-ink underline underline-offset-4">Choose files</span> or drop them here
          </span>
          <span className="eyebrow text-ink-mute">PDF · Images · Office docs · Text · ZIP</span>
        </label>
      </div>

      {files.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2" aria-label="Selected files">
          {files.map((f, i) => {
            const problem = validateFile({ name: f.name, size: f.size });
            return (
              <li
                key={`${f.name}-${f.size}-${f.lastModified}`}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-4 py-2.5 text-sm",
                  problem ? "border-[#9a3b26]/40 bg-[#9a3b26]/5" : "border-line bg-white/55",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-ink">{f.name}</span>
                  <span className={cn("block text-xs", problem ? ERROR : "text-ink-mute")}>
                    {problem ?? formatBytes(f.size)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                  aria-label={`Remove ${f.name}`}
                  className="grid size-8 shrink-0 place-items-center rounded-full text-ink-mute transition-colors hover:bg-paper-deep hover:text-ink"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {error && (
        <p id={`${id}-error`} className={cn("mt-2 text-sm", ERROR)}>
          {error}
        </p>
      )}
    </div>
  );
}
