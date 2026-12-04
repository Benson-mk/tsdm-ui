import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { editorFocusPatch } from "./vite.editor-focus";
import metadata from "./package.json" with { type: "json" };

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(metadata.version) },
  plugins: [editorFocusPatch(), vue()],
  optimizeDeps: { exclude: ["prosemirror-view"] },
  server: { host: "127.0.0.1", port: 5184, strictPort: true },
});
