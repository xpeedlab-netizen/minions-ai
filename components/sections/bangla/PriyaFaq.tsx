import { ChevronDown } from "lucide-react";
import Section from "@/components/ui/Section";
import { track } from "@/lib/analytics";
import { faq } from "@/lib/data/bangla-copy";
import { VoiceWave } from "./CallPhone";
import Heading from "./Heading";
import { T } from "./lang";

export default function PriyaFaq() {
  return (
    <Section tone="white" innerClassName="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <div>
        <div className="mb-8 flex size-36 items-center justify-center rounded-full bg-teal">
          <VoiceWave className="h-16 [&>span]:bg-white" />
        </div>
        <Heading>
          <T v={faq.title} />
        </Heading>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-ink/75">
          <T v={faq.lead} />
        </p>
      </div>
      <div className="divide-y divide-border border-y border-border">
        {faq.items.map((item) => (
          <details
            key={item.q.en}
            className="group"
            onToggle={(e) => e.currentTarget.open && track("faq_open", { question: item.q.en, location: "bangla" })}
          >
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-xl font-semibold [&::-webkit-details-marker]:hidden">
              <T v={item.q} />
              <ChevronDown className="size-5 shrink-0 text-teal transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pb-6 pr-9 text-lg leading-relaxed text-ink/75">
              <T v={item.a} />
            </p>
          </details>
        ))}
      </div>
    </Section>
  );
}
