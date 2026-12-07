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
    sourcemap: true,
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
