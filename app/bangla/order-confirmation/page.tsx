import { SearchPageView, searchMetadata } from "@/app/bangla/searchPage";
import { confirmPage } from "@/lib/data/bangla-pages";

export const metadata = searchMetadata(confirmPage);

export default function OrderConfirmationPage() {
  return <SearchPageView page={confirmPage} />;
}
