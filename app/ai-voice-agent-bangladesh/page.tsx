import { SearchPageView, searchMetadata } from "@/app/bangla/searchPage";
import { englishPage } from "@/lib/data/bangla-pages";

export const metadata = searchMetadata(englishPage);

export default function AiVoiceAgentBangladeshPage() {
  return <SearchPageView page={englishPage} />;
}
