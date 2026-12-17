import { PageLink } from "@/components/PageTransition";
import Editor from "./Editor";

export const metadata = {
  title: "Backgrounds · Haroon Bakhsh",
  description: "Make grainy gradient wallpapers and export them in 4K.",
};

export default function Backgrounds() {
  return (
    <main className="mx-auto max-w-[36rem] px-5 pb-10 pt-6 sm:px-6 lg:max-w-[73rem] lg:pt-10">
      <header className="flex items-center gap-3">
        <div
          aria-hidden
          className="size-10 shrink-0 rounded-[10px] shadow-sm"
          style={{
            background:
              "radial-gradient(ellipse at 15% 15%, #fff0cf, #eda98c 18%, transparent 52%),linear-gradient(165deg,#7cadaf,#4e7045 46%,#c2cfbf 58%,#175962 85%,#093219)",
          }}
        />
        <div>
          <h1 className="text-[18px] font-semibold tracking-tight">
            Backgrounds
          </h1>
          <p className="text-sm text-[var(--grey-1)]">
            Tap or drag to move the light.
          </p>
        </div>
      </header>
      <div className="mt-5 lg:mt-8">
        <Editor />
      </div>
      <footer className="mt-8">
        <PageLink
          href="/"
          className="font-mono text-sm text-[var(--grey-1)] transition-colors hover:text-[var(--ink)]"
        >
          <span className="text-[12px] text-[var(--grey-2)]">↗ </span>hbak.co
        </PageLink>
      </footer>
    </main>
  );
}
