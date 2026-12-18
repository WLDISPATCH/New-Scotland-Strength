import { defineConfig } from "cf/config";

// Hosting for newscotlandstrength.ca on Cloudflare (Workers Static Assets).
// Deploy with: npm run deploy  (runs the normal build, then uploads ./dist)
export default defineConfig({
  // The "New Scotland Strength" Cloudflare account (Josh's), not a personal one.
  accountId: "0ed0fceeb58dac30c3131d8865538cda",
  worker: {
    name: "new-scotland-strength",
    compatibilityDate: "2026-12-16",
    // www.newscotlandstrength.ca 301-redirects here via a zone Redirect Rule.
    domains: ["newscotlandstrength.ca"],
    assets: {
      // Pages are prerendered as /about/index.html etc., served at /about/.
      htmlHandling: "auto-trailing-slash",
      // Unknown paths get dist/404.html with a real 404 status (see scripts/prerender.mjs).
      notFoundHandling: "404-page",
    },
  },
});
