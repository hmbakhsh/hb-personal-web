import { PageLink } from "@/components/PageTransition";
import Editor from "./Editor";

export const metadata = {
  title: "Backgrounds · Haroon Bakhsh",
  description: "Make grainy gradient wallpapers and export them in 4K.",
};

export default function Backgrounds() {
  return (
    <main className="mx-auto max-w-[36rem] px-6 pb-24 pt-24 sm:pt-32">
      <header className="reveal">
        <div
          aria-hidden
          className="size-14 rounded-[14px] shadow-sm"
          style={{
            background:
              "radial-gradient(ellipse at 15% 15%, #fff0cf, #eda98c 18%, transparent 52%),linear-gradient(165deg,#7cadaf,#4e7045 46%,#c2cfbf 58%,#175962 85%,#093219)",
          }}
        />
        <h1 className="mt-5 text-[18px] font-semibold tracking-tight">
          Backgrounds
        </h1>
        <p className="mt-0.5 text-[17px] leading-relaxed text-[var(--grey-1)]">
          Make a gradient wallpaper. Drag to move the light.
        </p>
      </header>
      <div className="reveal mt-12" style={{ animationDelay: "0.08s" }}>
        <Editor />
      </div>
      <footer className="mt-16">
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
