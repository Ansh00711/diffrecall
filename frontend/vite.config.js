import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The screens run on port 5173, the API on port 3000. Any request to
    // /questions is passed on to the API, so the browser sees one address.
    proxy: {
      "/questions": "http://localhost:3000",
    },
  },
});
