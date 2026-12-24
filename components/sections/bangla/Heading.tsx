import type { ReactNode } from "react";

/** Calm, large and tight. Taller lines than the site's Anton headings: Bangla vowel signs need the room. */
export default function Heading({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`text-balance text-4xl font-semibold leading-[1.15] tracking-[-0.02em] sm:text-5xl lg:text-6xl ${className}`}>
      {children}
    </h2>
  );
}
