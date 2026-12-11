export default defineNuxtConfig({
  compatibilityDate: "2026-12-11",
  devtools: { enabled: false },
  // A signed-in, data-driven app: render on the client and keep the server for /api routes only.
  ssr: false,
  css: ["~/assets/css/main.scss"],
  runtimeConfig: {
    // Set in Netlify as NUXT_APP_PASSWORD and NUXT_SESSION_SECRET (32+ characters).
    appPassword: "",
    sessionSecret: "",
  },
  nitro: {
    // Production: Netlify Blobs. Local dev: JSON files in .data/points.
    storage: {
      points: { driver: "netlify-blobs", name: "points" },
    },
    devStorage: {
      points: { driver: "fs", base: "./.data/points" },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: "Points",
      meta: [{ name: "robots", content: "noindex" }],
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },
});
