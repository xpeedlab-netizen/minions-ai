import { SearchPageView, searchMetadata } from "@/app/bangla/searchPage";
import { agroPage } from "@/lib/data/bangla-pages";

export const metadata = searchMetadata(agroPage);

export default function SsAgroPage() {
  return <SearchPageView page={agroPage} />;
}
