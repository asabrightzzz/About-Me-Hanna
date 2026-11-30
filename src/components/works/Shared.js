// Turns a project from constants/index.js into one shape the panels can rely on.
// Optional extra fields you can add per project (all optional):
//   images: [img1, img2, ...]  -> screenshots / documentation shown with prev/next
//   story / longDescription    -> long text for the detail modal
//   link                       -> overrides source_code_link
//   duration: "3:42"           -> fallback for music when audio metadata can't load
//   year, platform             -> small meta line
export const norm = (p) => ({
  ...p,
  images: (p.images && p.images.length ? p.images : [p.image]).filter(Boolean),
  link: p.link || p.source_code_link,
  story: p.story || p.longDescription || p.description,
});
