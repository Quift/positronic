import type { NextConfig } from "next";

// Hela tidningen är färdiga filer. Ingen server, ingen databas och inget CMS när den läses.
const config: NextConfig = { output: "export", turbopack: { root: import.meta.dirname } };
export default config;
