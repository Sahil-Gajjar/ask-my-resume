import { extractText, getDocumentProxy } from "unpdf";
import { MAX_FILE_BYTES, MAX_PAGES, MAX_RESUME_CHARS } from "@/lib/limits";
import { isRateLimited } from "@/lib/rate-limit";

const fail = (error: string, status: number) => Response.json({ error }, { status });

// Reads the PDF in memory and returns its text. Nothing is saved or logged.
export async function POST(request: Request) {
  if (isRateLimited(request, "parse", 10)) {
    return fail("Too many uploads. Please wait a minute and try again.", 429);
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return fail("The upload didn't arrive correctly. Please try again.", 400);
  }
  if (!(file instanceof File)) return fail("Please choose a PDF file.", 400);
  if (file.size > MAX_FILE_BYTES) return fail("This file is larger than 4 MB. Please upload a smaller PDF.", 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder("latin1").decode(bytes.subarray(0, 1024)).includes("%PDF-")) {
    return fail("This isn't a PDF. Please save your resume as a PDF and upload it again.", 415);
  }

  let text: string;
  try {
    const pdf = await getDocumentProxy(bytes);
    if (pdf.numPages > MAX_PAGES) return fail(`Please upload a resume with ${MAX_PAGES} pages or fewer.`, 422);
    text = (await extractText(pdf, { mergePages: false })).text.join("\n\n").trim();
  } catch (error) {
    if (error instanceof Error && error.name === "PasswordException") {
      return fail("This PDF is password-protected. Please remove the password and upload it again.", 422);
    }
    return fail("This PDF couldn't be opened. It may be damaged. Try exporting it again.", 422);
  }

  if (text.replace(/\s/g, "").length < 50) {
    return fail("No readable text found. This looks like a scanned image. Please upload a PDF with selectable text.", 422);
  }
  if (text.length > MAX_RESUME_CHARS) return fail("This document is too long to be a resume.", 422);

  return Response.json({ text });
}
