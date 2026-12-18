import { fileURLToPath, URL } from "node:url";

import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    projects: [
      {
        test: {
          name: "unit",
          environment: "node",
          include: ["src/lib/**/*.test.ts", "src/test/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "dom",
          environment: "happy-dom",
          globals: true,
          setupFiles: ["./src/test/setup.ts"],
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["src/lib/**/*.test.ts", "src/test/**/*.test.ts"],
        },
      },
    ],
  },
});
