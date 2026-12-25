/** Kept apart from the pages' copy, so the rest of the site doesn't download it. */

/** /bangla and its English twin. They point at each other, so search shows the right one. */
export const TWINS = { bn: "/bangla", en: "/ai-voice-agent-bangladesh" };

/** Pages for Bangladesh, with their own header and footer in place of the site's. */
export const isBanglaPage = (path: string | null) =>
  path === TWINS.bn || Boolean(path?.startsWith("/bangla/")) || path === TWINS.en;
