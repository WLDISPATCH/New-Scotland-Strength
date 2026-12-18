import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { imagetools } from "vite-imagetools";

// Every photo under src/assets/photos/optimized is converted to WebP at build time and
// capped at 1400px wide (no upscaling), so a plain `import photo from "...jpg"` still
// works but ships a much lighter file. An import that passes its own query string
// (for example a srcset for the homepage hero) keeps its own directives instead.
const photoPattern = /[\\/]photos[\\/]optimized[\\/][^?]+\.jpe?g(\?.*)?$/;

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    imagetools({
      include: photoPattern,
      defaultDirectives: (url) =>
        url.searchParams.size === 0
          ? new URLSearchParams({ format: "webp", w: "1400", quality: "72", withoutEnlargement: "" })
          : new URLSearchParams(),
    }),
  ],
});
