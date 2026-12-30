export const AVAILABILITY = "Open for new projects"; // apni marzi se badlein

export const WORK = [
  { name: "Kibi", repo: "kibi", summary: "PDF and image compressor.", live: "https://kibipdfcompresser.vercel.app/" },
  { name: "GhostOS", repo: "ghost-os", summary: "An operating-system style web project." },
  { name: "Atmos Pro", repo: "atmos-pro", summary: "Atmos Pro, source on GitHub." },
  { name: "UFUQ", repo: "weather-app", summary: "Weather app." },
  { name: "ClipDash", repo: "clipdash", summary: "ClipDash, source on GitHub." },
  { name: "My Portfolio", repo: "my-portfolio", summary: "Personal portfolio site." },
];
export type Work = (typeof WORK)[number];

export const CAPABILITIES = [
  ["Creative web engineering", "Fast Next.js sites where motion and performance are planned together."],
  ["Design systems", "Type, colour and components that stay consistent as a product grows."],
  ["Motion architecture", "Scroll and pointer choreography with reduced-motion fallbacks."],
  ["Browser-native tools", "Utilities that do their work on your own device."],
  ["Brand direction", "Names, voice and visual identity."],
];