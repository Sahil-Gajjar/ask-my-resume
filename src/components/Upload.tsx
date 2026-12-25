"use client";

import { FileUp, LoaderCircle } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { MAX_FILE_BYTES } from "@/lib/limits";
import { Preview } from "./Preview";
import type { Resume } from "./ResumeApp";

export function Upload({ onReady }: { onReady: (resume: Resume) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  async function upload(getFile: () => Promise<File> | File) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const file = await getFile();
      if (file.size > MAX_FILE_BYTES) {
        setError("This file is larger than 4 MB. Please upload a smaller PDF.");
        return;
      }
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/parse", { method: "POST", body: form });
      const data = await response.json();
      if (response.ok) onReady({ name: file.name, text: data.text });
      else setError(data.error);
    } catch {
      setError("The upload failed. Check your internet connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) upload(() => file);
  }

  const loadSample = async () => {
    const response = await fetch("/sample-resume.pdf");
    if (!response.ok) throw new Error("Sample not found");
    return new File([await response.blob()], "sample-resume.pdf", { type: "application/pdf" });
  };

  return (
    <main>
      <div className="on-deep overflow-hidden bg-deep text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-14 px-5 py-12 sm:px-8 lg:min-h-[92dvh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:py-14">
          <div>
            <h1 className="text-5xl font-bold leading-[1.02] tracking-[-0.035em] text-balance sm:text-6xl xl:text-7xl">
              Ask a resume anything
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-mist">
              Upload a PDF to ask about skills and experience, or match it with a job. Answers come only from what the resume says.
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={() => input.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={drop}
              className={`group mt-8 flex w-full max-w-lg flex-col items-center rounded-3xl border-2 border-dashed p-7 transition-colors sm:p-9 ${
                dragging ? "border-peach bg-white/15" : "border-white/35 bg-white/[0.07] hover:border-peach"
              }`}
            >
              <span className="flex items-center gap-2.5 rounded-xl bg-peach px-6 py-3.5 text-lg font-bold text-ink transition-colors group-hover:bg-peach-light">
                {busy ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <FileUp aria-hidden className="size-5" />}
                {busy ? "Reading the resume…" : "Choose a resume PDF"}
              </span>
              <span className="mt-3.5 text-mist">or drop it here, up to 4 MB</span>
            </button>
            <input
              ref={input}
              type="file"
              accept="application/pdf,.pdf"
              aria-label="Resume PDF"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) upload(() => file);
              }}
            />

            <p role="alert" className="mt-4 max-w-lg rounded-xl bg-white px-4 py-3 font-medium text-danger empty:hidden">{error}</p>

            <button
              type="button"
              disabled={busy}
              onClick={() => upload(loadSample)}
              className="mt-4 py-2 font-semibold text-peach underline underline-offset-4 hover:text-peach-light"
            >
              Try it with a sample resume
            </button>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-mist">
              <strong className="text-white">Before you upload:</strong> this app doesn’t save your resume, but its text
              is sent to Google Gemini, and Google may use it to improve its products. Remove your phone number, address
              and other private details first, and only upload a resume you have permission to share.
            </p>
          </div>

          <Preview />
        </div>
      </div>

      <section className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">Questions worth asking</h2>
        <div className="grid gap-10 sm:grid-cols-2">
          {questions.map(({ title, items }) => (
            <div key={title}>
              <h3 className="text-lg font-bold text-brand">{title}</h3>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {items.map((item) => (
                  <li key={item} className="py-3.5 text-lg">{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

const questions = [
  {
    title: "If you’re hiring",
    items: ["Where was AWS actually used?", "Which skills are listed but never shown in a project?", "What did they do in their latest job?"],
  },
  {
    title: "If it’s your resume",
    items: ["What would a recruiter learn in ten seconds?", "Which results have numbers?", "What is unclear or missing dates?"],
  },
];
