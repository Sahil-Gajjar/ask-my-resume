import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { author } from "@/lib/author";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";

const links = [
  { label: "GitHub", href: author.github, icon: GitHubIcon },
  { label: "LinkedIn", href: author.linkedin, icon: LinkedInIcon },
  { label: author.email, href: `mailto:${author.email}`, icon: Mail },
  { label: "Contact", href: author.contact, icon: MessageCircle },
];

export function Footer() {
  return (
    <footer className="on-deep bg-deep text-white">
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-8 sm:px-8 sm:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Made by {author.name}</h2>
            <p className="mt-3 max-w-md text-lg leading-relaxed text-mist">
              Full Stack Developer (MERN) from Surat, Gujarat. See my other projects and experience on my portfolio.
            </p>
          </div>
          <a
            href={author.portfolio}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-2 rounded-xl bg-peach px-6 py-3.5 text-lg font-bold text-ink transition-colors hover:bg-peach-light"
          >
            View my portfolio
            <ArrowUpRight aria-hidden className="size-5" />
          </a>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 border-t border-white/20 pt-6">
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {links.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener" className="flex items-center gap-2 py-2 font-semibold hover:text-peach">
                  <Icon className="size-5" aria-hidden />
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-sm text-mist">© 2026 {author.name}. Open source under the MIT License.</p>
        </div>
      </div>
    </footer>
  );
}
