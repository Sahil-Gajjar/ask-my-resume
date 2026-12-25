"use client";

import { useState } from "react";

// Fixed example answers about the sample resume, so the demo uses no AI quota.
const examples = [
  {
    label: "AWS",
    question: "Do they know AWS?",
    answer: "Yes. CredoVerify uses EC2 for hosting, S3 for files, and SNS with Lambda for notifications and emails.",
  },
  {
    label: "Python",
    question: "Do they know Python?",
    answer: "The resume doesn’t mention this. It lists JavaScript and TypeScript.",
  },
  {
    label: "Results",
    question: "Any results with numbers?",
    answer: "Yes. CredoVerify is used by 3,000+ agencies and has processed 45,000+ loan applications.",
  },
];

export function Preview() {
  const [current, setCurrent] = useState(0);
  const { question, answer } = examples[current];

  return (
    <section aria-label="Example with Sahil Gajjar’s resume" className="mx-auto w-full max-w-xl">
      <div className="relative pb-44 sm:pb-36">
        <div
          aria-hidden
          className="w-[88%] animate-rise rounded-lg bg-white px-6 pt-7 pb-28 text-[0.8rem] leading-relaxed text-muted shadow-[0_30px_80px_-20px_rgb(30_4_20/0.6)] sm:px-9 sm:pt-9 sm:pb-36 sm:text-sm"
        >
          <p className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Sahil Gajjar</p>
          <p>Full Stack Developer, Gujarat</p>
          <p className="mt-5 border-b border-line pb-1 font-bold text-brand">Skills</p>
          <p className="mt-2">JavaScript, TypeScript, React.js, Next.js, Node.js, Express.js, MongoDB, PostgreSQL, AWS, Git</p>
          <p className="mt-5 border-b border-line pb-1 font-bold text-brand">Projects</p>
          <p className="mt-2 font-semibold text-ink">CredoVerify</p>
          <p>Loan verification platform used by 3,000+ agencies.</p>
          <p>45,000+ loan applications processed so far.</p>
          <p>Hosted on AWS EC2, with files stored in S3.</p>
        </div>

        <div className="absolute right-0 bottom-0 w-[86%] animate-rise rounded-2xl bg-page p-4 text-ink shadow-[0_30px_70px_-15px_rgb(30_4_20/0.65)] [animation-delay:180ms] sm:w-[78%] sm:p-5">
          <div aria-live="polite" className="min-h-44 sm:min-h-40">
            <div key={current} className="animate-answer">
              <p className="ml-auto w-fit rounded-2xl rounded-br-md bg-brand px-4 py-2.5 font-medium text-white">{question}</p>
              <p className="mt-3 rounded-2xl rounded-bl-md bg-white px-4 py-3 leading-relaxed">{answer}</p>
            </div>
          </div>
          <div role="group" aria-label="Choose an example question" className="mt-4 grid grid-cols-3 gap-2">
            {examples.map(({ label }, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={index === current}
                onClick={() => setCurrent(index)}
                className="rounded-lg border border-line bg-white py-2.5 text-sm font-bold text-brand-dark transition-colors hover:border-brand aria-pressed:border-deep aria-pressed:bg-deep aria-pressed:text-white"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
