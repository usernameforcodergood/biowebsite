"use client";

import { ArrowRight, Check, LoaderCircle, Paperclip, X } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { completeInquiry, submitInquiry } from "@/app/actions";
import { site } from "@/content/site";
import {
  ACCEPTED_EXTENSIONS,
  BUDGETS,
  FILE_LIMITS,
  FILE_RULES,
  type FileRoute,
  formatBytes,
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
import { buttonClass, quietButtonClass } from "@/components/ui/button";

type Phase =
  | { name: "editing" }
  | { name: "sending" }
  | { name: "uploading"; percent: number; current: number; total: number }
  | { name: "finishing" }
  | {
      name: "done";
      reference: string;
      firstName: string;
      email: string;
      receipt: boolean;
      failedFiles: string[];
      warning?: string;
    };

const ERROR = "text-alert";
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

/** `fileRoute`: whether files are attached to the email or go to storage. */
export function InquiryForm({ fileRoute }: { fileRoute: FileRoute }) {
  const [round, setRound] = useState(0);
  return <InquiryFormInner key={round} fileRoute={fileRoute} onReset={() => setRound((r) => r + 1)} />;
}

function InquiryFormInner({ fileRoute, onReset }: { fileRoute: FileRoute; onReset: () => void }) {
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
  /** Said under the button. It takes the focus when no field is to blame. */
  const [notice, setNotice] = useState<{ text: string; focus: boolean } | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: "editing" });

  const busy = phase.name === "sending" || phase.name === "uploading" || phase.name === "finishing";

  useEffect(() => {
    mountedAt.current = Date.now();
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
    const fileProblem = validateFileSet(fileMeta, fileRoute);
    if (fileProblem) found.files = fileProblem;
    if (Object.keys(found).length) {
      setErrors(found);
      setNotice({ text: "A few details need another look. They're marked above.", focus: false });
      focusFirstError(found);
      return;
    }

    setErrors({});
    setNotice(null);
    setPhase({ name: "sending" });

    let attached: FormData | undefined;
    if (fileRoute === "email" && files.length) {
      attached = new FormData();
      for (const f of files) attached.append("file", f);
    }

    let result: Awaited<ReturnType<typeof submitInquiry>>;
    try {
      result = await submitInquiry(
        {
          fields: input,
          files: fileMeta,
          website: data.get("website"),
          elapsedMs: Date.now() - mountedAt.current,
        },
        attached,
      );
    } catch {
      setPhase({ name: "editing" });
      setNotice({ text: "I couldn't reach the server. Please check your connection and try again.", focus: true });
      return;
    }

    if (!result.ok) {
      setPhase({ name: "editing" });
      setErrors(result.errors ?? {});
      setNotice({ text: result.message, focus: !result.errors });
      if (result.errors) focusFirstError(result.errors);
      return;
    }

    const failedFiles = [...result.missing];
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
      receipt: result.receipt,
      failedFiles,
      warning,
    });
  }

  if (phase.name === "done") {
    return (
      <div className="rounded-[4px] bg-smoke p-6 sm:p-10 md:p-14" role="status">
        <p className="flex items-center gap-3 text-bone-soft">
          <span className="grid size-6 place-items-center rounded-full bg-verdigris text-graphite">
            <Check className="size-3.5" aria-hidden />
          </span>
          Request received, reference {phase.reference}
        </p>
        <h2 ref={doneRef} tabIndex={-1} className="title-xl mt-8 outline-none">
          Thank you, {phase.firstName}.
        </h2>
        <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-bone-soft">
          Your request is in.{" "}
          {phase.receipt ? (
            <>
              A confirmation is on its way to <strong className="font-medium text-bone">{phase.email}</strong>, and I&rsquo;ll
              read everything myself and reply to you there.
            </>
          ) : (
            <>
              I&rsquo;ll read everything myself and reply to you at{" "}
              <strong className="font-medium text-bone">{phase.email}</strong>.
            </>
          )}{" "}
          Keep the reference{" "}
          <span className="font-mono text-[0.9em] text-bone">{phase.reference}</span> in case you need it.
        </p>
        {(phase.failedFiles.length > 0 || phase.warning) && (
          <div className="mt-6 max-w-xl rounded-[3px] border border-alert/40 bg-alert/10 p-4 text-sm leading-relaxed text-bone-soft">
            {phase.failedFiles.length > 0 && (
              <p>
                {phase.failedFiles.length === 1 ? "One file" : "Some files"} didn&rsquo;t arrive ({phase.failedFiles.join(", ")}).
                Please send {phase.failedFiles.length === 1 ? "it" : "them"} to me at{" "}
                <a href={`mailto:${site.email}`} className="underline underline-offset-2 hover:text-bone">
                  {site.email}
                </a>
                .
              </p>
            )}
            {phase.warning && <p className={phase.failedFiles.length ? "mt-2" : ""}>{phase.warning}</p>}
          </div>
        )}
        <button
          type="button"
          onClick={onReset}
          className={cn(quietButtonClass, "mt-10")}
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
      className="rounded-[4px] bg-smoke p-5 sm:p-8 md:p-12"
    >
      <p className="max-w-xl text-[0.95rem] leading-relaxed text-bone-soft">
        Fields marked <span className="text-bone">required</span> are all I need. Everything else is optional: add what you
        know, skip what you don&rsquo;t.
      </p>

      {/* Honeypot: invisible to people, irresistible to bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <fieldset disabled={busy} className="contents">
        <Group title="About you">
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

        <Group title="What do you need?">
          <fieldset
            aria-describedby={`${id("needs")}-hint${errors.needs ? ` ${id("needs")}-error` : ""}`}
            aria-invalid={Boolean(errors.needs) || undefined}
          >
            <legend className="text-[0.95rem] font-medium">
              Choose everything that might apply <span className="font-normal text-bone-mute">(required)</span>
            </legend>
            <p id={`${id("needs")}-hint`} className="mt-1 text-sm text-bone-mute">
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

        <Group title="Your project">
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
              hint="What isn't working today, or what would be better if this existed?"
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
              hint="Sites or apps you like or dislike, one per line."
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
              route={fileRoute}
              error={errors.files}
              onChange={(next) => {
                setFiles(next);
                // Said now rather than after everything has been written.
                setErrors((prev) => ({ ...prev, files: validateFileSet(next, fileRoute) ?? undefined }));
              }}
            />
          </div>
        </Group>

        <Group title="Budget & timeline">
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
          <p className="max-w-sm text-xs leading-relaxed text-bone-mute">
            Your details are used only to reply to this request. They are never shared or added to a mailing list.
          </p>
          <button
            type="submit"
            className={cn(buttonClass, "group shrink-0")}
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
        {notice && <Notice focus={notice.focus}>{notice.text}</Notice>}
      </fieldset>

      <p className="mt-6 text-xs text-bone-mute">
        Something not working? Email me at{" "}
        <a href={`mailto:${site.email}`} className="underline underline-offset-2 hover:text-bone">
          {site.email}
        </a>
        .
      </p>
    </form>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────────

/** What went wrong, right under the button that was pressed. */
function Notice({ focus, children }: { focus: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focus) return;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest" });
  }, [focus]);
  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className={cn("mt-6 scroll-mb-8 rounded-[3px] border border-alert/40 bg-alert/10 px-4 py-3 text-sm outline-none", ERROR)}
    >
      {children}
    </div>
  );
}

const inputClass =
  "w-full rounded-[3px] border border-line-strong bg-graphite px-4 py-3 text-base text-bone placeholder:text-bone-mute transition-colors hover:border-bone-mute focus:border-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verdigris aria-[invalid=true]:border-alert disabled:opacity-60";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 grid gap-5 border-t border-line pt-8 md:grid-cols-[11rem_1fr] md:gap-8" aria-label={title}>
      <h2 className="title-md">{title}</h2>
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
        {required && <span className="font-normal text-bone-mute">(required)</span>}
        {optional && <span className="font-normal text-bone-mute">(optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-bone-mute">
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
          "inline-flex items-center gap-2 rounded-[3px] border px-4 py-2.5 text-[0.9688rem] transition-colors select-none",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-verdigris",
          checked ? "border-bone bg-bone text-graphite" : "border-line-strong bg-graphite text-bone-soft hover:border-bone-mute hover:text-bone",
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
        {legend} <span className="font-normal text-bone-mute">(optional)</span>
      </legend>
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-bone-mute">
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
            className="px-3 py-2.5 text-sm text-bone-mute underline-offset-2 hover:text-bone hover:underline"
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
  route,
  onChange,
}: {
  id: string;
  files: File[];
  error?: string;
  route: FileRoute;
  onChange: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const limits = FILE_LIMITS[route];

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
        Files <span className="font-normal text-bone-mute">(optional)</span>
      </p>
      <p id={`${id}-hint`} className="mt-1 text-sm text-bone-mute">
        Sketches, documents, screenshots, a logo: whatever helps. Up to {FILE_RULES.maxFiles} files,{" "}
        {route === "email"
          ? `${formatBytes(limits.total)} together. For anything larger, share a link instead.`
          : `${formatBytes(limits.each)} each.`}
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
          "mt-2.5 rounded-[3px] border border-dashed px-5 py-7 text-center transition-colors",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verdigris has-[:focus-visible]:outline",
          dragging ? "border-bone bg-plate" : error ? "border-alert" : "border-line-strong bg-graphite",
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
        <label htmlFor={id} className="inline-flex cursor-pointer flex-col items-center gap-2 text-[0.95rem] text-bone-soft">
          <Paperclip className="size-5 text-bone-mute" aria-hidden />
          <span>
            <span className="text-bone underline underline-offset-4">Choose files</span> or drop them here
          </span>
          <span className="text-sm text-bone-mute">PDF, images, Office documents, text or ZIP</span>
        </label>
      </div>

      {files.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2" aria-label="Selected files">
          {files.map((f, i) => {
            const problem = validateFile(f, route);
            return (
              <li
                key={`${f.name}-${f.size}-${f.lastModified}`}
                className={cn(
                  "flex items-center gap-3 rounded-[3px] border px-4 py-2.5 text-sm",
                  problem ? "border-alert/40 bg-alert/10" : "border-line bg-graphite",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-bone">{f.name}</span>
                  <span className={cn("block text-xs", problem ? ERROR : "text-bone-mute")}>
                    {problem ?? formatBytes(f.size)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                  aria-label={`Remove ${f.name}`}
                  className="grid size-8 shrink-0 place-items-center rounded-full text-bone-mute transition-colors hover:bg-plate hover:text-bone"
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
