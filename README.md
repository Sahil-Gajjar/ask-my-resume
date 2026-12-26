# Ask My Resume

Upload a resume PDF and ask questions about it. Answers come only from the resume. No login and no database.

**Try it live:** https://ask-my-resume-sahil.vercel.app

![Home page](docs/home.png)

![Matching a resume with a job](docs/match.png)

## Features

- Answers only from the resume, and says so when something isn't mentioned
- Compares the resume with a job description: what matches, with proof, and what is missing
- Word-by-word replies and follow-up questions
- Clear messages for scanned, damaged, password-protected and oversized PDFs
- Treats text inside the resume as information, not as instructions to the AI
- Switches to another Gemini model when one reaches its free limit
- Works on phones and desktops

## Tech stack

Next.js, React, TypeScript, Tailwind CSS, Node.js API routes, `unpdf` and the Gemini API.

## Run it yourself

You need Node.js 22 or newer and a free [Gemini API key](https://aistudio.google.com/apikey).

1. Run `npm install`
2. Copy `.env.example` to `.env.local` and add your key
3. Run `npm run dev` and open http://localhost:3000

To deploy, import the repository into Vercel and add `GEMINI_API_KEY` in the project's environment variables.

## How it works

1. `/api/parse` reads the PDF in memory and returns its text to the browser.
2. The browser sends that text with each question to `/api/chat`.
3. The server adds the rules and the secret key, then streams Gemini's answer back.
4. `/api/match` compares the resume with a job. It lists each requirement separately, and shows a match only if the quoted proof is really in the resume and supports it.
5. If a model is at its free limit or busy, the server tries the next one in `GEMINI_MODELS`.

A resume is short enough to send in full, so there is no vector database.

## Privacy

The app doesn't save or log resumes, questions or job descriptions. Refreshing the page clears them. The resume text is sent to Google Gemini, and Google may use free-tier content to improve its products. Remove private details before uploading.

## Known limits

- Scanned resumes can't be read, because there is no OCR.
- The per-visitor rate limit is held in memory, so it is basic. Gemini's own quota is the final limit.
- AI can make mistakes. Check important details in the resume.

## Author

Made by [Sahil Gajjar](https://sahil-gajjar.vercel.app/), Full Stack Developer (MERN).

## License

MIT
