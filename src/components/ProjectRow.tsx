import { PageLink } from "@/components/PageTransition";
import type { Project } from "@/lib/projects";

const rowClass = "group block py-[5px] text-[15px] leading-[1.6]";

export default function ProjectRow({ project }: { project: Project }) {
  const content = (
    <>
      <h3 className="mr-1 inline font-medium tracking-[-0.01em] decoration-[var(--grey-2)] underline-offset-[3px] group-hover:underline">
        {project.name}
      </h3>{" "}
      <span className="tracking-[-0.01em] text-[var(--grey-1)]">{project.description}</span>
    </>
  );

  return project.url ? (
    <a href={project.url} className={rowClass}>
      {content}
    </a>
  ) : (
    <PageLink href={`/projects/${project.slug}`} className={rowClass}>
      {content}
    </PageLink>
  );
}
