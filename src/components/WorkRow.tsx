export type Job = {
  name: string;
  role: string;
  url: string;
  logo: string;
  dates: string;
  description: string;
};

// A native disclosure, so it opens instantly and works without JavaScript. The
// shared name keeps one open at a time, so the page always fits the screen.
export default function WorkRow({ job, delay }: { job: Job; delay: number }) {
  return (
    <details
      name="work"
      className="reveal reveal-near group text-[15px] leading-[1.6]"
      style={{ animationDelay: `${delay}s` }}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-md py-[5px] outline-offset-4 [&::-webkit-details-marker]:hidden">
        <img
          src={job.logo}
          alt=""
          className="h-5 w-5 shrink-0 rounded-[5px] object-contain shadow-[0_0_0_1px_var(--line)]"
        />
        <h3 className="flex-1 text-balance font-medium tracking-[-0.01em]">
          {job.name} <span className="font-normal text-[var(--grey-1)]">{job.role}</span>
        </h3>
        <span className="whitespace-nowrap tabular-nums text-[var(--grey-2)]">{job.dates}</span>
        <svg
          width="13"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="-ml-1 shrink-0 text-[var(--grey-2)] group-open:rotate-90"
        >
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      </summary>
      <div className="pb-3.5 pl-[30px] pt-0.5">
        <p className="max-w-[23rem] text-[var(--grey-1)]">{job.description}</p>
        <a
          href={job.url}
          className="mt-2 inline-block border-b border-current text-[var(--accent)]"
        >
          {new URL(job.url).hostname}
        </a>
      </div>
    </details>
  );
}
