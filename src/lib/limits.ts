// Shared by the browser and the server.
export const MAX_FILE_BYTES = 4 * 1024 * 1024; // Vercel rejects request bodies over 4.5 MB
export const MAX_PAGES = 10;
export const MAX_RESUME_CHARS = 30_000;
export const MAX_QUESTION_CHARS = 500;
export const MAX_ANSWER_CHARS = 8_000;
export const MAX_HISTORY = 10;
export const MIN_JOB_CHARS = 40;
export const MAX_JOB_CHARS = 10_000;

export type JobMatch = {
  matched: { requirement: string; proof: string }[];
  missing: string[];
};

export type Message = { role: "user" | "model"; text: string };
