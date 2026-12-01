import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./resources/js", import.meta.url)),
        },
    },
    test: {
        environment: "jsdom",
        globals: true,
        include: ["tests/Vue/**/*.spec.ts"],
        setupFiles: ["tests/Vue/setup.ts"],
        coverage: {
            provider: "v8",
            include: ["resources/js/**/*.{ts,vue}"],
            exclude: [
                "resources/js/app.ts",
                "resources/js/**/*.d.ts",
                "resources/js/types/**",
            ],
            reporter: ["text", "html", "lcov"],
            thresholds: {
                lines: 90,
                statements: 90,
                functions: 90,
                branches: 90,
            },
        },
    },
});
