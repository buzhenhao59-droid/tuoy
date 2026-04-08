import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path";

const port = Number(process.env.VITE_PORT || process.env.PORT || 8001);

export default defineConfig({
  envDir: path.resolve(__dirname, "..", ".."),
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src")
    }
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0"
  }
});

