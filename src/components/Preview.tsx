"use client";

import { useState, type ReactNode } from "react";

// Fixed example answers about the sample resume, so the demo uses no AI quota.
const examples = [
  {
    label: "AWS",
    question: "Do they know AWS?",
    answer: "Yes. At WebOsmotic they handle production deployments on AWS EC2, and set up notifications with Lambda and SNS.",
  },
  {
    label: "Python",
    question: "Do they know Python?",
    answer: "The resume doesn’t mention this. It lists JavaScript and TypeScript.",
  },
  {
    label: "Projects",
    question: "What have they built?",
    answer: "Ask My Resume, an open-source app that answers questions about a resume PDF. It is built with Next.js, TypeScript and the Gemini API.",
  },
];

export function Preview() {
  const [current, setCurrent] = useState(0);
  const { question, answer } = examples[current];

  return (
    <section aria-label="Example with Sahil Gajjar’s resume" className="mx-auto w-full max-w-xl">
      <div className="relative pb-48 sm:pb-36">
        <div
          aria-hidden
          className="w-[94%] animate-rise rounded-lg bg-white px-6 pt-6 pb-24 text-[0.8rem] leading-normal text-muted shadow-[0_30px_80px_-20px_rgb(30_4_20/0.6)] sm:px-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <p className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Sahil Gajjar</p>
            <p className="font-semibold text-brand">Full Stack Developer, Gujarat</p>
          </div>
          <p className="mt-1.5">
            Full Stack Developer with 2+ years of experience building web applications with MongoDB, Express.js, React.js
            and Node.js.
          </p>

          <div className="mt-3 grid gap-x-7 gap-y-3 sm:grid-cols-[1.55fr_1fr]">
            <div className="space-y-3">
              <Section title="Experience">
                <p className="font-semibold text-ink">WebOsmotic Private Limited</p>
                <p>MERN Stack, Nov 2024 – Present</p>
                <p>Builds full-stack web apps and REST APIs, and handles AWS deployments.</p>
                <p className="mt-1.5">
                  <span className="font-semibold text-ink">SetBlue</span>, Internship, Jul – Aug 2024
                </p>
              </Section>
              <Section title="Projects">
                <p className="font-semibold text-ink">Ask My Resume</p>
                <p>Answers questions about a resume PDF and matches it with a job, showing proof.</p>
                <p>Built with Next.js, TypeScript and the Gemini API.</p>
              </Section>
            </div>
            <div className="space-y-3">
              <Section title="Skills">
                <p>JavaScript, TypeScript</p>
                <p>React.js, Next.js, Redux Toolkit, Tailwind CSS</p>
                <p>Node.js, Express.js, REST APIs, JWT</p>
                <p>MongoDB, PostgreSQL</p>
                <p>AWS, Git, Postman</p>
              </Section>
              <Section title="Education">
                <p className="font-semibold text-ink">B.E. Computer Engineering</p>
                <p>2021 – 2025, CGPA 8.33</p>
              </Section>
            </div>
          </div>
        </div>

        <div className="absolute right-0 bottom-0 w-[86%] animate-rise rounded-2xl bg-page p-4 text-ink shadow-[0_30px_70px_-15px_rgb(30_4_20/0.65)] [animation-delay:180ms] sm:w-[84%] sm:p-5">
          <div aria-live="polite" className="min-h-46 sm:min-h-33">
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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1 border-b border-line pb-1 font-bold text-brand">{title}</p>
      {children}
    </div>
  );
}
