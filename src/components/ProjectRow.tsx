import { PageLink } from "@/components/PageTransition";
import type { Project } from "@/lib/projects";

const rowClass = "reveal reveal-near group block py-[5px] text-[15px] leading-[1.6]";

export default function ProjectRow({ project, delay }: { project: Project; delay: number }) {
  const style = { animationDelay: `${delay}s` };
  const content = (
    <>
      <h3 className="mr-1 inline font-medium tracking-[-0.01em] decoration-[var(--grey-2)] underline-offset-[3px] group-hover:underline">
        {project.name}
      </h3>{" "}
      <span className="tracking-[-0.01em] text-[var(--grey-1)]">{project.description}</span>
    </>
  );

  return project.url ? (
    <a href={project.url} className={rowClass} style={style}>
      {content}
    </a>
  ) : (
    <PageLink href={`/projects/${project.slug}`} className={rowClass} style={style}>
      {content}
    </PageLink>
  );
}
