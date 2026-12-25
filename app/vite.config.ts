import path from "path"
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function devApiMockPlugin(): Plugin {
  return {
    name: 'dev-api-mock',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (
          req.url &&
          (req.url.startsWith('/api/admin/') || req.url.startsWith('/api/metrics/'))
        ) {
          res.statusCode = 503;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: 'Cloudflare D1 no está conectado en Vite dev. Usa `wrangler pages dev` para leer/guardar datos reales.',
            })
          );
          return;
        }
        if (req.url && req.url.startsWith('/api/')) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, devMock: true }));
          return;
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), devApiMockPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const pkgPath = id.split('node_modules/').pop();
          if (!pkgPath || pkgPath === id) return;
          if (
            pkgPath.startsWith('react/') ||
            pkgPath.startsWith('react-dom/') ||
            pkgPath.startsWith('react-router/') ||
            pkgPath.startsWith('react-router-dom/') ||
            pkgPath.startsWith('scheduler/')
          ) {
            return 'react-vendor';
          }
          if (
            pkgPath.startsWith('framer-motion/') ||
            pkgPath.startsWith('motion-dom/') ||
            pkgPath.startsWith('motion-utils/') ||
            pkgPath.startsWith('gsap/') ||
            pkgPath.startsWith('@gsap/')
          ) {
            return 'motion-vendor';
          }
          if (
            pkgPath.startsWith('lucide-react/') ||
            pkgPath.startsWith('radix-ui/') ||
            pkgPath.startsWith('@radix-ui/')
          ) {
            return 'ui-vendor';
          }
        },
      },
    },
  },
})
