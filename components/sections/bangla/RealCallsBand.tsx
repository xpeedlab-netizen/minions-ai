import Section from "@/components/ui/Section";
import { realCalls } from "@/lib/data/bangla-copy";
import Heading from "./Heading";
import RealCall from "./RealCall";
import { T } from "./lang";

export default function RealCallsBand() {
  return (
    <Section tone="teal" density="feature" width="full">
      <Heading>
        <T v={realCalls.title} />
      </Heading>
      <div className="mt-6 divide-y divide-white/20 sm:mt-10">
        {realCalls.clips.map((clip) => (
          <RealCall key={clip.src} clip={clip} />
        ))}
      </div>
    </Section>
  );
}
