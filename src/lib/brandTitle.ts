const BRAND_SUFFIX = " | OpenClaw Skills Hub";

/**
 * Google shows about 60 characters of a title. Add the brand only when it still
 * fits, so the words people search for are never cut off.
 * Mirrors brandTitle() in scripts/prerender.mjs: change both together.
 */
export const brandTitle = (title: string) => {
  const base = title.replace(/\s*\|\s*(?:ClawSkills|OpenClaw Skills Hub)\s*$/, "").trim();
  return (base + BRAND_SUFFIX).length <= 60 ? base + BRAND_SUFFIX : base;
};
