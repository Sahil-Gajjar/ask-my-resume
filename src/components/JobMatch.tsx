"use client";

import { Check, LoaderCircle, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_JOB_CHARS, MIN_JOB_CHARS, type JobMatch as Result } from "@/lib/limits";
import type { Resume } from "./ResumeApp";

export function JobMatch({ resume }: { resume: Resume }) {
  const [job, setJob] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const request = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);

  async function compare(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (job.trim().length < MIN_JOB_CHARS) {
      setError("Please paste the full job description, including the skills it asks for.");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: resume.text, job }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) setError(data.error);
      else if (data.matched.length + data.missing.length === 0) {
        setError("No job requirements were found in this text. Please paste the full job description.");
      } else setResult(data);
    } catch {
      if (!controller.signal.aborted) setError("The connection was lost. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    const total = result.matched.length + result.missing.length;
    // Skills proven by the same line share one entry.
    const proofs = new Map<string, string[]>();
    for (const { requirement, proof } of result.matched) proofs.set(proof, [...(proofs.get(proof) ?? []), requirement]);
    return (
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <h2 ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-tight text-balance outline-none">
          {result.matched.length} of {total} requirements found
        </h2>
        <p className="mt-2 text-muted">Based only on what the resume says. Check the proof for each match.</p>

        {result.matched.length > 0 && (
          <section className="mt-7">
            <h3 className="text-lg font-bold">In the resume</h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {[...proofs].map(([proof, requirements]) => (
                <li key={proof} className="flex gap-3 py-3.5">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-ok" />
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <p className="font-bold">{requirements.join(", ")}</p>
                    <blockquote className="mt-0.5 text-muted">“{proof}”</blockquote>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {result.missing.length > 0 && (
          <section className="mt-7">
            <h3 className="text-lg font-bold">Not found in the resume</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {result.missing.map((requirement, index) => (
                <li key={index} className="flex items-center gap-2 rounded-lg bg-tint px-3 py-2 font-semibold text-brand-dark">
                  <X aria-hidden className="size-4 shrink-0" />
                  {requirement}
                </li>
              ))}
            </ul>
          </section>
        )}

        <button type="button" onClick={() => setResult(null)} className="mt-8 rounded-lg bg-brand px-5 py-3 font-bold text-white hover:bg-brand-dark">
          Compare another job
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={compare} className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 sm:p-6">
      <h2 className="text-3xl font-bold tracking-tight text-balance">Match with a job</h2>
      <label htmlFor="job" className="mt-2 text-muted">
        Paste a job description to see which requirements the resume proves, and which are missing.
      </label>
      <textarea
        id="job"
        value={job}
        maxLength={MAX_JOB_CHARS}
        disabled={busy}
        onChange={(event) => {
          setJob(event.target.value);
          setError("");
        }}
        placeholder="We are looking for a Full Stack Developer with React, Node.js, MongoDB…"
        className="mt-4 min-h-48 flex-1 resize-none rounded-xl border border-line p-4 leading-relaxed placeholder:text-muted disabled:text-muted"
      />
      <p role="alert" className="mt-3 font-medium text-danger empty:hidden">{error}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" disabled={busy || !job.trim()} className="flex items-center gap-2.5 rounded-lg bg-brand px-5 py-3 font-bold text-white hover:bg-brand-dark disabled:bg-line disabled:text-muted">
          {busy && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
          {busy ? "Comparing…" : "Compare"}
        </button>
        <p className="text-sm text-muted">The text is sent to Google Gemini. This app doesn’t save it.</p>
      </div>
    </form>
  );
}
