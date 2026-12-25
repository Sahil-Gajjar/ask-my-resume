"use client";

import { useState } from "react";
import { Chat } from "./Chat";
import { Footer } from "./Footer";
import { Upload } from "./Upload";

export type Resume = { name: string; text: string };

// The resume lives only in this state, so refreshing the page clears it.
export function ResumeApp() {
  const [resume, setResume] = useState<Resume | null>(null);
  if (resume) return <Chat resume={resume} onReset={() => setResume(null)} />;
  return (
    <>
      <Upload onReady={setResume} />
      <Footer />
    </>
  );
}
