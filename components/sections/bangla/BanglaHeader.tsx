import type { MouseEvent } from "react";
import Link from "next/link";
import WhatsAppFloatingButton from "@/components/layout/WhatsAppFloatingButton";
import Button from "@/components/ui/Button";
import { nav, type Lang } from "@/lib/data/bangla-copy";
import { T } from "./lang";
import { jumpTo } from "./scroll";

const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: "bn", label: "বাংলা", name: "Bangla" },
  { id: "en", label: "EN", name: "English" },
];

/** On /bangla itself the logo only has to go back to the top. New-tab clicks stay normal. */
function backToTop(e: MouseEvent) {
  if (window.location.pathname !== "/bangla") return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  jumpTo(0);
}

export default function BanglaHeader({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/bangla" onClick={backToTop} className="flex min-h-[44px] items-center text-xl font-extrabold sm:text-2xl">
          Minions<span className="text-crew-rex-on-dark">.AI</span>
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-4">
          <div role="group" aria-label="Language" className="flex">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-label={l.name}
                aria-pressed={lang === l.id}
                onClick={() => onLang(l.id)}
                className={`${lang === l.id ? "max-sm:hidden" : ""} min-h-[44px] min-w-[44px] px-2 text-[15px] underline-offset-8 transition-colors ${
                  lang === l.id ? "font-bold underline decoration-2" : "text-white/75 hover:text-white"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <WhatsAppFloatingButton className="flex size-11 items-center justify-center md:hidden" />
          <div>
            <Button href="#demo" variant="primary" className="max-sm:min-h-11 max-sm:px-3.5" track={{ event: "cta_click", params: { location: "bangla_header" } }}>
              <span className="sm:hidden">
                <T v={nav.ctaShort} />
              </span>
              <span className="max-sm:hidden">
                <T v={nav.cta} />
              </span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
