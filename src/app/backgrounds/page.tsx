import { PageLink } from "@/components/PageTransition";
import Editor from "./Editor";

export const metadata = {
  title: "Backgrounds · Haroon Bakhsh",
  description: "Make grainy gradient wallpapers and export them in 4K.",
};

export default function Backgrounds() {
  return (
    <main className="mx-auto flex h-dvh max-w-[36rem] flex-col overflow-clip px-5 py-[min(3dvh,24px)] sm:px-6 lg:max-w-[73rem]">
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
          <p className="text-sm max-[360px]:text-xs text-[var(--grey-1)]">
            Tap or drag to move the light.
          </p>
        </div>
        <PageLink
          href="/"
          className="ml-auto shrink-0 font-mono text-xs text-[var(--grey-1)] transition-colors hover:text-[var(--ink)]"
        >
          <span className="text-[12px] text-[var(--grey-2)]">↗ </span>hbak.co
        </PageLink>
      </header>
      <div className="mt-[min(3dvh,24px)] min-h-0 flex-1">
        <Editor />
      </div>
    </main>
  );
}
