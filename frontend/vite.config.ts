import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from "path";
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
    plugins: [
        react(),
        tailwindcss()
    ],
    base: "./",
    publicDir: path.resolve(__dirname, 'public'),
    esbuild: {
        logOverride: { 'ignored-bundle-directive': 'silent' },
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "src"),
        },
    },
});
