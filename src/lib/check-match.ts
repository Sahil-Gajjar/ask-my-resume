import type { JobMatch } from "./limits";

type Kind = "tool" | "years" | "other";
type Item = { requirement: string; kind: Kind; inResume: boolean; quote: string; split?: boolean };

const simplify = (text: string) => text.toLowerCase().replace(/[\s•]+/g, " ").trim();

// Different spellings of the same skill.
const aliases: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  restful: "rest",
  mongo: "mongodb",
  postgres: "postgresql",
  k8s: "kubernetes",
  golang: "go",
};
const filler = new Set(
  "a an and the of in on to for with using or experience knowledge proficiency expertise understanding familiarity skills strong good solid hands-on working proven basic advanced".split(" "),
);
const vendors = new Set(["aws", "amazon", "google", "microsoft", "azure", "gcp"]);

/** "React.js", "ReactJS" and "React" all become "react". "Java" and "JavaScript" stay different. */
function words(text: string) {
  return text
    .toLowerCase()
    .replace(/[\s•,;:()[\]|/"“”'‘’–—]+/g, " ")
    .split(" ")
    .map((word) => word.replace(/[.!?]+$/, ""))
    .map((word) => (/^[a-z]{2,}\.?js$/.test(word) ? word.replace(/\.?js$/, "") : word))
    .map((word) => (word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word))
    .map((word) => aliases[word] ?? word)
    .filter(Boolean);
}

/** True when the text names the skill. For "PostgreSQL or MySQL", either one is enough. */
function names(requirement: string, text: string) {
  const present = new Set(words(text));
  return requirement.split(/\s+or\s+/i).some((option) => {
    const all = words(option).filter((word) => !filler.has(word));
    // "Files stored in S3" is proof of "AWS S3".
    const product = all.filter((word) => !vendors.has(word));
    const needed = product.length ? product : all;
    return needed.length > 0 && needed.every((word) => present.has(word));
  });
}

const yearsIn = (text: string) => Number(text.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:(?:-|–|to)\s*\d+\s*\+?\s*)?(?:years?|yrs?)\b/i)?.[1] ?? NaN);

/** Turns "AWS (EC2, S3)" into "AWS EC2" and "AWS S3", and "Git, GitHub" into two items. */
function split(item: Item): Item[] {
  if (item.kind !== "tool" || /\bor\b|\be\.?g\b|such as|\betc\b/i.test(item.requirement)) return [item];
  const list = (text: string) => text.split(/,|;|&|\band\b/i).map((part) => part.trim()).filter(Boolean);
  const [, group, inside] = item.requirement.match(/^([^(]*)\(([^)]*)\)\s*$/) ?? [];
  let parts = inside ? list(inside) : list(item.requirement);
  if (parts.length < 2) return [item];
  const vendor = group?.trim();
  if (vendor && vendors.has(vendor.toLowerCase())) {
    parts = parts.map((part) => (part.toLowerCase().startsWith(vendor.toLowerCase()) ? part : `${vendor} ${part}`));
  }
  return parts.map((requirement) => ({ ...item, requirement, split: true }));
}

/**
 * Splits the AI's list in two, with one entry per requirement. A requirement counts as
 * found only if its quote is really in the resume and supports it.
 */
export function checkMatch(reply: unknown, resume: string): JobMatch {
  if (!Array.isArray(reply)) throw new Error("Unexpected reply format");
  const lines = resume.split("\n").map((line) => line.replace(/^[\s•]+/, "").trim()).filter(Boolean);
  const whole = simplify(resume);

  const proofFor = ({ requirement, kind, inResume, quote, split }: Item) => {
    // The AI judged a split group as a whole, so each part is looked up on its own.
    if (!inResume && !split) return undefined;
    const real = inResume && simplify(quote).length > 0 && whole.includes(simplify(quote)) ? quote.replace(/[\s•]+/g, " ").trim() : undefined;

    if (kind === "years") {
      const asked = yearsIn(requirement);
      const supports = (text: string) => yearsIn(text) >= asked;
      if (Number.isNaN(asked)) return real;
      if (real && supports(real)) return real;
      // Without a stated number, the dates of a job can still prove it.
      if (real && Number.isNaN(yearsIn(real)) && /\b(19|20)\d\d\b/.test(real)) return real;
      return lines.find(supports);
    }
    if (kind === "tool") return real && names(requirement, real) ? real : lines.find((line) => names(requirement, line));
    return real;
  };

  const result: JobMatch = { matched: [], missing: [] };
  const seen = new Set<string>();
  for (const raw of reply) {
    if (typeof raw?.requirement !== "string" || !raw.requirement.trim()) continue;
    const item: Item = {
      requirement: raw.requirement.trim(),
      kind: ["tool", "years"].includes(raw.kind) ? raw.kind : "other",
      inResume: raw.inResume === true,
      quote: typeof raw.quote === "string" ? raw.quote : "",
    };
    for (const part of split(item)) {
      const key = words(part.requirement).join(" ");
      if (seen.has(key)) continue;
      seen.add(key);
      const proof = proofFor(part);
      if (proof) result.matched.push({ requirement: part.requirement, proof });
      else result.missing.push(part.requirement);
    }
  }
  return result;
}
