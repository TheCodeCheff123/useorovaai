export const APP_URL = "https://heysolana.yraylabs.fun/download";
export const DOWNLOAD_PATH = "/download";
export const DEMO_PATH = "/demo";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.maskyray.heysolana";
// No App Store listing is known yet, so this falls back to the existing download page.
export const APP_STORE_URL = APP_URL;
export const DISCORD_URL = "https://discord.com/invite/6xdS46sPFb";

export const NAV_LINKS = [
  { label: "Explore", href: "#explore" },
  { label: "Learn", href: "#learn" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "Developers", href: "#build" },
  { label: "Support", href: "#support" },
];

/** Event the feature cards fire to run a command in the console demo. */
export const RUN_COMMAND_EVENT = "orova:run-command";

export function runCommand(text: string) {
  window.dispatchEvent(new CustomEvent(RUN_COMMAND_EVENT, { detail: text }));
}

/** Contact address published in the existing Orova policies. */
export const LEGAL_EMAIL = "orova4@gmail.com";
export const LEGAL_UPDATED = "December 11, 2026";
