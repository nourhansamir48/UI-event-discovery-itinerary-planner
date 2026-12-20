import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],

  root: fileURLToPath(new URL(".", import.meta.url)),

  resolve: {
    dedupe: [
      "react",
      "react-dom",
      "react-router-dom",
      "vitest",
      "@testing-library/react",
      "@testing-library/dom",
      "@testing-library/jest-dom",
      "@testing-library/user-event",
    ],
  },

  server: {
    fs: {
      allow: [fileURLToPath(new URL("../", import.meta.url))],
    },
  },

  test: {
    environment: "jsdom",
    globals: true,

    include: ["../tests/**/*.test.{js,jsx}"],

    setupFiles: ["../tests/setup.js"],

    clearMocks: true,
    restoreMocks: true,
    unstubGlobals: true,
  },
});
