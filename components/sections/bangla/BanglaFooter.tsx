import Link from "next/link";
import { footer } from "@/lib/data/bangla-copy";
import { SITE_PHONE_NUMBER, SITE_PHONE_TEL } from "@/lib/data/placeholders";
import { T } from "./lang";

/* -mb-16 cancels the space <body> keeps on phones for the shared sticky bar, which is hidden here. */
export default function BanglaFooter() {
  const link = "flex min-h-[44px] items-center text-ink/75 hover:text-teal";
  return (
    <footer className="-mb-16 bg-cream-dark py-6 md:mb-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-x-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <span className="flex min-h-[44px] items-center text-xl font-extrabold md:mr-auto">
          Minions<span className="text-teal">.AI</span>
        </span>
        <span className="flex min-h-[44px] items-center text-ink/75"><T v={footer.address} /></span>
        <a href={`tel:${SITE_PHONE_TEL}`} className={link}>{SITE_PHONE_NUMBER}</a>
        <div className="flex gap-x-8 md:mr-16">
          <Link href="/privacy" className={link}><T v={footer.privacy} /></Link>
          <Link href="/terms" className={link}><T v={footer.terms} /></Link>
        </div>
      </div>
    </footer>
  );
}
