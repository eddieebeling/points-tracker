// Theme colors match surface.page in tokens/dark.json and tokens/light.json.
const DARK_SURFACE = "#0b0916";
const LIGHT_SURFACE = "#fcfaff";

export default defineNuxtConfig({
  compatibilityDate: "2026-12-11",
  devtools: { enabled: false },
  // A signed-in, data-driven app: render on the client and keep the server for /api routes only.
  ssr: false,
  modules: ["@vite-pwa/nuxt"],
  css: ["~/assets/css/main.scss"],
  runtimeConfig: {
    // Set in Netlify as NUXT_APP_PASSWORD and NUXT_SESSION_SECRET (32+ characters).
    appPassword: "",
    sessionSecret: "",
  },
  nitro: {
    // Prerender the SPA shell so the service worker can serve it for every route, even offline.
    prerender: { routes: ["/"] },
    // Production: Netlify Blobs. Local dev: JSON files in .data/points.
    storage: {
      points: { driver: "netlify-blobs", name: "points" },
    },
    devStorage: {
      points: { driver: "fs", base: "./.data/points" },
    },
  },
  pwa: {
    registerType: "autoUpdate",
    manifest: {
      name: "Points",
      short_name: "Points",
      description: "Track what your travel rewards points are worth.",
      theme_color: DARK_SURFACE,
      background_color: DARK_SURFACE,
      display: "standalone",
      start_url: "/",
      scope: "/",
      icons: [
        { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png" },
        { src: "/maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    generateSW: {
      // Cache the app shell; API calls always go to the network so balances are never stale.
      navigateFallback: "/",
      navigateFallbackDenylist: [/^\/api\//],
      globPatterns: ["**/*.{js,css,html,svg,png}"],
    },
    client: { installPrompt: false },
    devOptions: { enabled: false },
  },
  app: {
    pageTransition: { name: "view", mode: "out-in" },
    head: {
      htmlAttrs: { lang: "en" },
      title: "Points",
      meta: [
        { name: "robots", content: "noindex" },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: DARK_SURFACE, media: "(prefers-color-scheme: dark)" },
        { name: "theme-color", content: LIGHT_SURFACE, media: "(prefers-color-scheme: light)" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
        { name: "apple-mobile-web-app-title", content: "Points" },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      ],
    },
  },
});
