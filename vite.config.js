import { defineConfig, loadEnv, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, isPreview, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: command === 'build' || isPreview ? '/good/' : '/',
    plugins: [
      {
        name: 'jsx-in-js',
        enforce: 'pre',
        async transform(code, id) {
          if (!/[/\\](?:src|test)[/\\].*\.js$/.test(id)) return;
          return transformWithEsbuild(code, id, { loader: 'jsx', jsx: 'automatic' });
        },
      },
      react(),
    ],
    optimizeDeps: {
      esbuildOptions: {
        loader: { '.js': 'jsx' },
      },
    },
    server: {
      port: 3000,
      proxy: {
        '/util': {
          target: env.VITE_PROXY_TARGET || 'https://corbinrose.com/good/',
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'build',
      cssCodeSplit: false,
      modulePreload: { polyfill: false },
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
          entryFileNames: 'index.js',
          assetFileNames: (asset) =>
            asset.names.some((name) => name.endsWith('.css'))
              ? 'index.css'
              : 'assets/[name]-[hash][extname]',
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './test/setupTests.js',
    },
  };
});
