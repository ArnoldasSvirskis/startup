import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: Number(process.env.PORT ?? 8080),
    allowedHosts: ["unlearnt-chace-deposable.ngrok-free.dev"],
    proxy: {
      '/v1': {
        target: 'http://localhost:5018',
        changeOrigin: true,
        secure: false,
      },
      '/api': {
        target: 'http://localhost:5326',
        changeOrigin: true,
        secure: true,
      },
      '/orchestration-agent': {
        target: 'http://localhost:5326',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
