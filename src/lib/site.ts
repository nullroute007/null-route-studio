export const SITE = {
  name: "NULL ROUTE STUDIO",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nullroutestudio.vercel.app").replace(/\/$/, ""),
  founder: "Ahmad Shabbir",
  email: "ahmedsidhu97@gmail.com",
  description:
    "Creative web engineering, design systems, motion architecture and browser-native tools.",
  socials: [
    "https://github.com/nullroute007",
    "https://www.linkedin.com/in/ahmadsidhu7/",
    "https://www.tiktok.com/@nullroute4",
  ],
} as const;

/** published: true sirf tab karein jab us locale ka page waqai mojood ho */
export const LOCALES = [
  { code: "en-US", prefix: "", published: true },
  { code: "en-GB", prefix: "/en-gb", published: false },
  { code: "de-DE", prefix: "/de", published: false },
  { code: "ja-JP", prefix: "/ja", published: false },
  { code: "ar-AE", prefix: "/ar", published: false },
] as const;

export const ROUTES = ["/"];

export const PROJECTS = [
  { name: "Kibi", repo: "kibi" },
  { name: "GhostOS", repo: "ghost-os" },
  { name: "Atmos Pro", repo: "atmos-pro" },
  { name: "UFUQ", repo: "weather-app" },
  { name: "ClipDash", repo: "clipdash" },
  { name: "My Portfolio", repo: "my-portfolio" },
];

export function absolute(path: string, prefix = "") {
  return `${SITE.url}${prefix}${path === "/" ? "" : path}` || SITE.url;
}

export function buildAlternates(path = "/") {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) if (l.published) languages[l.code] = absolute(path, l.prefix);
  languages["x-default"] = absolute(path);
  return { canonical: absolute(path), languages };
}
