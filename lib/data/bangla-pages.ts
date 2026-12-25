import { TWINS } from "@/lib/bangla-paths";
import { form, proof, type Copy, type Lang } from "./bangla-copy";

/**
 * The pages around /bangla that answer one search each. Headings and body reuse /bangla's
 * approved lines. The search titles and descriptions, the SS Agro note and the footer labels
 * are new: Parvej OK'd them on 2026-12-25.
 */
export type SearchPage = {
  path: string;
  lang: Lang;
  /** For search results and the browser tab. */
  title: string;
  description: string;
  heading: Copy;
  lead?: Copy;
  /** Small print under the lead. */
  note?: Copy;
  /** Which businesses' problems to show, and the picture beside the heading. */
  pains: string[];
  picture: string;
  /** Shows the client's results and the two dealer calls. */
  proof: boolean;
};

export const englishPage: SearchPage = {
  path: TWINS.en,
  lang: "en",
  title: "Bangla AI Voice Agent for Businesses in Bangladesh",
  description:
    "An AI voice agent that answers and makes calls in Bangla for businesses in Bangladesh. It takes orders, confirms deliveries and reminds people about dues. 2,100+ calls so far. Hear real ones.",
  heading: { en: "The AI voice agent that speaks Bangla." },
  lead: {
    en: "For businesses in Bangladesh with a lot of calls. It answers them and makes them too: takes orders, confirms deliveries and reminds people about dues. Day and night.",
  },
  pains: ["shops", "dealers", "clinics", "services"],
  picture: "services-0",
  proof: true,
};

export const agroPage: SearchPage = {
  path: "/bangla/ss-agro",
  lang: "bn",
  title: "এস এস এগ্রো কেস স্টাডি: এআই কলে ডিলারের অর্ডার",
  description:
    "এস এস এগ্রোর জন্য আমাদের এআই এজেন্ট বাংলায় ডিলারদের কল করে আর অর্ডার নেয়। ২,১০০+ কল, ৮০০+ লিড, ১,০০০+ টন মালের অর্ডার। আসল কল শুনুন।",
  heading: proof.story,
  lead: form.proof,
  // Parvej confirmed on 2026-12-23 that the 1,000 tons include orders the team closed later.
  note: {
    en: "Some orders were placed on the call. Their team closed the rest afterwards.",
    bn: "কিছু অর্ডার কলেই হয়েছে, বাকিগুলো পরে ওদের টিম ক্লোজ করেছে।",
  },
  pains: ["dealers"],
  picture: "dealers-2",
  proof: true,
};

export const confirmPage: SearchPage = {
  path: "/bangla/order-confirmation",
  lang: "bn",
  title: "অর্ডার কনফার্মেশন কল | Order Confirmation Call Service in Bangladesh",
  description:
    "অনলাইন শপের জন্য অর্ডার কনফার্মেশন কল। পার্সেল ছাড়ার আগেই এআই এজেন্ট বাংলায় কল দিয়ে কনফার্ম করে, আর কখন বাসায় থাকবে জেনে নেয়।",
  heading: { en: "Calls to confirm before the parcel leaves.", bn: "পার্সেল ছাড়ার আগেই কল দিয়ে কনফার্ম করে।" },
  pains: ["shops"],
  picture: "shops-1",
  proof: false,
};

/** Links to the pages above, in /bangla's footer. */
export const pageLinks: { href: string; label: Copy }[] = [
  { href: agroPage.path, label: { en: "SS Agro's story", bn: "এস এস এগ্রোর গল্প" } },
  { href: confirmPage.path, label: { en: "Order confirmation calls", bn: "অর্ডার কনফার্মেশন কল" } },
];
