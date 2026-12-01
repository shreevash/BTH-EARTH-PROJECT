import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitHub Pages hosts this project under /BTH-EARTH-PROJECT/.
  base: "/BTH-EARTH-PROJECT/",
  build: { target: "es2022" }
});
