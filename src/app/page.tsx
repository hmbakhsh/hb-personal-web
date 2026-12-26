import Avatar from "@/components/Avatar";
import ProjectRow from "@/components/ProjectRow";
import Sticker from "@/components/stickers/Sticker";
import StickerMotion from "@/components/stickers/StickerMotion";
import WorkRow, { type Job } from "@/components/WorkRow";
import { projects } from "@/lib/projects";

const previousWork: Job[] = [
  {
    name: "Prism",
    role: "Founder",
    url: "https://prismpms.com",
    logo: "/logos/prism.png",
    dates: "2024 – 25",
    description:
      "Cloud-native practice management for independent opticians: clinical records, dispensing, and retail in one platform. Built product and engineering from zero.",
  },
  {
    name: "Galilei",
    role: "Investment Team & SWE",
    url: "https://galilei.co.uk",
    logo: "/logos/galilei-mark.svg",
    dates: "2022 – 24",
    description:
      "Institutional wealth manager spun out of Goldman Sachs, managing over $1B in multi-asset class portfolios with a specialty in alternatives.",
  },
];

// Seconds. Gaps shrink down the page so the entrance reads as one wave.
const WORK_DELAYS = [0.12, 0.2];
const PROJECT_DELAYS = [0.3, 0.34, 0.37];
const STICKERS_DELAY = 0.42;

// Phones get the short label so all four fit on one row.
const links = [
  { label: "X", url: "https://x.com/hmbakhsh" },
  { label: "GitHub", url: "https://github.com/hmbakhsh" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/haroonbakhsh1" },
  { label: "h@hbak.co", short: "Email", url: "mailto:h@hbak.co" },
];

const headingClass = "reveal-fade mb-1.5 text-[15px] leading-[1.6] text-[var(--grey-2)]";

export default function Home() {
  return (
    <main className="home mx-auto flex min-h-dvh max-w-[35rem] flex-col overflow-x-clip px-6 sm:overflow-x-visible">
      <header className="reveal text-[19px] leading-[1.6] tracking-[-0.012em]">
        <div className="flex items-center gap-2.5">
          <Avatar size={28} />
          <h1 className="font-semibold tracking-[-0.02em]">Haroon Bakhsh</h1>
        </div>
        <p className="mt-1 max-w-[29rem] leading-[1.65] text-[var(--grey-1)]">
          CTO at{" "}
          <span className="whitespace-nowrap">
            <span className="mx-0.5 -my-1.5 inline-block align-[-0.38em] leading-none [--k:0.31]">
              <Sticker name="chrome" tilt={-4} />
            </span>{" "}
            <a href="https://36labs.ai" className="font-medium text-[var(--ink)] hover:text-[var(--accent)]">
              36 Labs
            </a>
            ,
          </span>{" "}
          researching creativity in large language models.
        </p>
        <nav className="mt-3 flex flex-wrap gap-x-4 gap-y-0.5 text-[15px]">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.url}
              aria-label={link.label}
              className="text-[var(--grey-1)] hover:text-[var(--ink)]"
            >
              {link.short ? (
                <>
                  <span className="sm:hidden">{link.short}</span>
                  <span className="hidden sm:inline">{link.label}</span>
                </>
              ) : (
                link.label
              )}
            </a>
          ))}
        </nav>
      </header>

      <section className="mt-[var(--gap)]">
        <h2 className={headingClass} style={{ animationDelay: "0.08s" }}>
          Previously
        </h2>
        {previousWork.map((job, i) => (
          <WorkRow key={job.name} job={job} delay={WORK_DELAYS[i]} />
        ))}
      </section>

      <div className="home-gap" />
      <section>
        <h2 className={headingClass} style={{ animationDelay: "0.26s" }}>
          Side projects
        </h2>
        {projects.map((project, i) => (
          <ProjectRow
            key={project.slug}
            project={project}
            delay={PROJECT_DELAYS[Math.min(i, PROJECT_DELAYS.length - 1)]}
          />
        ))}
      </section>

      <div className="home-gap home-gap-stickers" />
      <div
        data-sticker-row
        className="reveal-fade mb-6 flex items-center justify-between gap-2.5 [--k:0.36] max-[380px]:gap-2 max-[380px]:[--k:0.28] sm:justify-start sm:gap-[18px] sm:[--k:0.46]"
        style={{ animationDelay: `${STICKERS_DELAY}s` }}
      >
        <Sticker name="sitting" />
        <Sticker name="eye" tilt={-5} />
        <Sticker name="stamp" tilt={5} />
        <Sticker name="bulge" tilt={-6} />
        <Sticker name="scroll" tilt={5} />
        <Sticker name="bar" tilt={-3} />
      </div>
      <StickerMotion />
    </main>
  );
}
