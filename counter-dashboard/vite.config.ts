import path from 'node:path';
import { pathToFileURL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

function localOrdersApiPlugin(): Plugin {
  return {
    name: 'counter-local-orders-api',
    configureServer(server) {
      server.middlewares.use('/api/orders', async (req, res, next) => {
        try {
          const ordersUrl = pathToFileURL(
            path.resolve(process.cwd(), 'api/orders.mjs')
          ).href;
          const { default: handler } = await import(ordersUrl);
          await handler(req, res);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localOrdersApiPlugin()],
  server: {
    port: 5174,
  },
});
