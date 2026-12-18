/// <reference types="vite/client" />

// vite-imagetools: an image import ending in `as=srcset` resolves to a srcset string.
declare module "*as=srcset" {
  const srcset: string;
  export default srcset;
}
