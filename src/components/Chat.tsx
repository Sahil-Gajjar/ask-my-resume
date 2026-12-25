"use client";

import { ArrowUp, BriefcaseBusiness, FileText, FolderKanban, ScrollText, Square, Wrench } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { author } from "@/lib/author";
import { MAX_ANSWER_CHARS, MAX_HISTORY, MAX_QUESTION_CHARS, type Message } from "@/lib/limits";
import { JobMatch } from "./JobMatch";
import type { Resume } from "./ResumeApp";

const suggestions = [
  { icon: ScrollText, text: "Give me a short summary" },
  { icon: Wrench, text: "What are the main skills?" },
  { icon: BriefcaseBusiness, text: "How much work experience is there?" },
  { icon: FolderKanban, text: "Which project stands out, and why?" },
];

export function Chat({ resume, onReset }: { resume: Resume; onReset: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<{ question: string; answer: string } | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<"ask" | "match">("ask");
  const request = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    field.current?.focus({ preventScroll: true });
    return () => request.current?.abort();
  }, []);

  useEffect(() => {
    if (messages.length || pending) end.current?.scrollIntoView({ block: "end" });
  }, [messages, pending, error]);

  async function ask(text: string) {
    const question = text.trim();
    if (!question || pending) return;
    const controller = new AbortController();
    request.current = controller;
    setDraft("");
    setError("");
    setPending({ question, answer: "" });

    let answer = "";
    let problem = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: resume.text,
          messages: [...messages.slice(-MAX_HISTORY), { role: "user", text: question }],
        }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        problem = (await response.json()).error;
      } else {
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        for (let part = await reader.read(); !part.done; part = await reader.read()) {
          answer += part.value;
          setPending({ question, answer });
        }
      }
    } catch {
      if (!controller.signal.aborted) problem = "The connection was lost. Please ask again.";
    }

    // Keep only complete question and answer pairs in the history.
    const kept = answer.trim().slice(0, MAX_ANSWER_CHARS);
    if (kept) setMessages((list) => [...list, { role: "user", text: question }, { role: "model", text: kept }]);
    else setDraft((current) => current || question);
    setError(problem);
    setPending(null);
    field.current?.focus({ preventScroll: true });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <div className="grid h-dvh grid-rows-[auto_minmax(0,1fr)]">
      <header className="on-deep bg-deep text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <h1 className="flex min-w-0 items-center gap-2.5 font-semibold" title={resume.name}>
          <FileText aria-hidden className="size-5 shrink-0 text-peach" />
          <span className="truncate">{resume.name}</span>
        </h1>
        <button
          type="button"
          onClick={onReset}
          className="shrink-0 rounded-lg bg-peach px-4 py-2 text-sm font-bold text-ink hover:bg-peach-light"
        >
          Upload another
        </button>
        </div>
      </header>

      <div className="mx-auto grid min-h-0 w-full max-w-7xl gap-6 p-3 sm:p-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <main className="flex min-h-0 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_12px_40px_-16px_rgb(85_18_57/0.3)]">
          <div role="group" aria-label="Choose a tool" className="flex gap-1 border-b border-line px-2 sm:px-4">
            {([["ask", "Ask questions"], ["match", "Match with a job"]] as const).map(([name, label]) => (
              <button
                key={name}
                type="button"
                aria-pressed={view === name}
                onClick={() => setView(name)}
                className="-mb-px border-b-3 border-transparent px-3 py-3.5 font-bold text-muted hover:text-ink aria-pressed:border-brand aria-pressed:text-brand"
              >
                {label}
              </button>
            ))}
          </div>

          {/* Both stay mounted, so switching doesn't lose the chat or the result. */}
          <div className={view === "match" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
            <JobMatch resume={resume} />
          </div>
          <div className={view === "ask" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
            {!messages.length && !pending && (
              <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center py-4">
                <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">What would you like to know?</h2>
                <p className="mt-3 text-lg text-muted">Pick a question or type your own below.</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {suggestions.map(({ icon: Icon, text }) => (
                    <li key={text}>
                      <button
                        type="button"
                        onClick={() => ask(text)}
                        className="group flex h-full w-full items-center gap-3 rounded-xl bg-tint px-4 py-4 text-left font-semibold text-brand-dark transition-colors hover:bg-deep hover:text-white"
                      >
                        <Icon aria-hidden className="size-5 shrink-0 text-brand group-hover:text-peach" />
                        {text}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-5">
              {messages.map((message, index) => (
                <Bubble key={index} {...message} />
              ))}
              {pending && <Bubble role="user" text={pending.question} />}
              {pending && (pending.answer ? <Bubble role="model" text={pending.answer} /> : (
                <p className="animate-pulse text-muted">Reading the resume…</p>
              ))}
            </div>
            <p role="status" className="sr-only">
              {!pending && messages.length > 0 ? messages[messages.length - 1].text : ""}
            </p>
            <p role="alert" className="mt-4 font-medium text-danger empty:hidden">{error}</p>
            <div ref={end} />
          </div>

          <form onSubmit={submit} className="flex items-end gap-2 border-t border-line p-3">
            <textarea
              ref={field}
              value={draft}
              rows={1}
              maxLength={MAX_QUESTION_CHARS}
              aria-label="Your question"
              placeholder="Does this person know AWS?"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  ask(draft);
                }
              }}
              className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none rounded-lg px-3 py-2.5 placeholder:text-muted"
            />
            {/* Separate keys: a shared element would turn into "submit" mid-click and resend the question. */}
            {pending ? (
              <button key="stop" type="button" aria-label="Stop answering" onClick={() => request.current?.abort()} className="grid size-11 shrink-0 place-items-center rounded-lg bg-ink text-white">
                <Square aria-hidden className="size-4 fill-current" />
              </button>
            ) : (
              <button key="ask" type="submit" aria-label="Ask" disabled={!draft.trim()} className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand text-white hover:bg-brand-dark disabled:bg-line disabled:text-muted">
                <ArrowUp aria-hidden className="size-5" />
              </button>
            )}
          </form>
          </div>
          <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line px-4 py-2.5 text-xs text-muted">
            <p>AI can make mistakes. Check important details in the resume.</p>
            <p>
              Made by{" "}
              <a href={author.portfolio} target="_blank" rel="noopener" className="font-bold text-brand underline underline-offset-2 hover:text-brand-dark">
                {author.name}
              </a>
            </p>
          </div>
        </main>

        <aside aria-label="Resume text" className="hidden min-h-0 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_12px_40px_-16px_rgb(85_18_57/0.3)] lg:flex">
          <h2 className="border-b border-line px-6 py-4 font-bold">What the AI can read</h2>
          <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto px-6 py-5 text-sm leading-relaxed [overflow-wrap:anywhere]">
            {resume.text.split("\n").map((line, index) => (
              <p key={index} className={isHeading(line) ? "mt-4 font-bold text-brand" : "text-muted"}>{line}</p>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

// Resume section titles are usually short lines in capitals, such as "WORK EXPERIENCE".
const isHeading = (line: string) => line.length < 40 && /[A-Z]{4}/.test(line) && line === line.toUpperCase();

function Bubble({ role, text }: Message) {
  if (role === "user") {
    return (
      <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand px-4 py-2.5 font-medium text-white [overflow-wrap:anywhere]">
        {text}
      </p>
    );
  }
  return (
    <div className="w-fit max-w-[65ch] space-y-1.5 rounded-2xl rounded-bl-md bg-tint px-4 py-3 leading-relaxed [overflow-wrap:anywhere]">
      {text.split("\n").filter((line) => line.trim()).map((line, index) => {
        const item = line.match(/^\s*[-*•]\s+(.*)/);
        return item ? (
          <p key={index} className="flex gap-2.5">
            <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-brand" />
            <span className="min-w-0">{item[1]}</span>
          </p>
        ) : (
          <p key={index}>{line}</p>
        );
      })}
    </div>
  );
}
