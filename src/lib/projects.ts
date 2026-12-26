// Projects in the homepage's Side projects section. Each has its own page at
// /projects/<slug>, unless it sets its own url.

export type Project = {
  slug: "rootie" | "island" | "hacky";
  name: string;
  description: string;
  url?: string;
};

export const projects: Project[] = [
  {
    slug: "rootie",
    name: "Rootie",
    description: "Link routing for chromium browsers",
  },
  {
    slug: "island",
    name: "Island",
    description: "Dynamic island for Mac OS",
  },
  {
    slug: "hacky",
    name: "Hacky",
    description: "MCP for organising hackathons",
    url: "https://hacky.sh",
  },
];
