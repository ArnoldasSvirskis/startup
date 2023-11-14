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
        target: 'https://analytics1.energus.lt',
        changeOrigin: true,
        secure: false,
      },
      '/api/assistant': {
        target: 'http://192.168.0.48:32031',
        changeOrigin: true,
        secure: true,
      },
      '/api/assistant/orchestration-agent': {
        target: 'http://192.168.0.48:32031',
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
