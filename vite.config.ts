import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import { VueMcp } from 'vite-plugin-vue-mcp';
import veauryVitePlugins from 'veaury/vite';
import pkg from './package.json';

/// <reference types="vitest" />

// Store the original API URL for proxy target in development
// For staging, use hapihub.stg.dentalemon.com which has Better Auth endpoints
const originalApiUrl = process.env.VITE_API_URL || process.env.API_URL || 'https://api.dentalemon.com';

const isDev = process.env.NODE_ENV !== 'production';

// ensure needeed env variables are set
process.env.VITE_APP_NAME = pkg.productName || pkg.name;
process.env.VITE_APP_VERSION = pkg.version;
// In development: use relative path for proxy, in production: use absolute URL
process.env.VITE_API_URL = isDev ? '/api' : originalApiUrl;
process.env.VITE_CALCOM_ORIGIN_URL ??= process.env.CALCOM_ORIGIN_URL || 'https://cal.dentalemon.com';
process.env.VITE_APP_DESKU_LC_ID ??= process.env.DESKU_LC_ID || '';
process.env.VITE_APP_DESKU_LC_DC ??= process.env.DESKU_LC_DC || '';
process.env.VITE_APP_LINK_PRIVACY_POLICY ??=
  process.env.APP_LINK_PRIVACY_POLICY || 'https://dentalemon.com/privacy-policy';
process.env.VITE_APP_LINK_TERMS_OF_USE ??=
  process.env.APP_LINK_TERMS_OF_USE || 'https://dentalemon.com/terms';
process.env.VITE_APP_LINK_PX_JOURNEY ??= process.env.APP_LINK_PX_JOURNEY;
process.env.VITE_APP_LINK_CHECKOUT_REDIRECT_URL ??=
  process.env.APP_LINK_CHECKOUT_REDIRECT_URL ||
  'https://dentalemon.com/payment-result';
process.env.VITE_APP_LINK_MY_ACCOUNTS ??=
  process.env.APP_LINK_MY_ACCOUNTS || 'https://accounts.dentalemon.com';
process.env.VITE_APP_LINK_FEEDBACK_URL ??=
  process.env.APP_LINK_FEEDBACK_URL || 'https://forms.gle/aSte8bpNrbSALJSWA';
process.env.VITE_APP_INTERCOM_APP_ID ??= process.env.INTERCOM_APP_ID || '';
process.env.VITE_APP_v8_CMS_URI ??= 'https://cms.dentalemon.com';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Veaury must be first to handle both Vue and React
    veauryVitePlugins({
      type: 'vue',
    }),
    vueDevTools(),
    VueMcp(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        maximumFileSizeToCacheInBytes: 5000000, // 5MB instead of default 2MB
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
      manifest: {
        name: 'DentaLemon iPad',
        short_name: 'DentaLemon',
        description: 'Dental practice management for iPad',
        theme_color: '#FFCC5E',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'any',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-152x152.png',
            sizes: '152x152',
            type: 'image/png',
          },
          {
            src: '/icons/icon-167x167.png',
            sizes: '167x167',
            type: 'image/png',
          },
          {
            src: '/icons/icon-180x180.png',
            sizes: '180x180',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      // # is used to not interfere with dependent packages' aliases
      '#': fileURLToPath(new URL('./src', import.meta.url)),
      // workaround until the per-workspace alias is fixed
      '@': fileURLToPath(new URL('../../packages/ui/src', import.meta.url)),
      '@lfh/ui': fileURLToPath(new URL('../../packages/ui/src', import.meta.url)),
    },
    dedupe: ['react', 'react-dom'], // Force single React instance
  },
  // Tauri-specific configurations
  clearScreen: false,
  server: {
    port: 5174,
    strictPort: true,
    host: '0.0.0.0',
    hmr: {
      port: 5175,
    },
    proxy: isDev ? {
      '/api': {
        target: originalApiUrl,
        changeOrigin: true,
        secure: true,
        cookieDomainRewrite: 'localhost',
        cookiePathRewrite: {
          '*': '/',
        },
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    } : undefined,
  },
  envPrefix: ['VITE_', 'TAURI_PLATFORM', 'TAURI_ARCH', 'TAURI_FAMILY', 'TAURI_PLATFORM_VERSION', 'TAURI_PLATFORM_TYPE', 'TAURI_DEBUG'],
  build: {
    target: process.env.TAURI_PLATFORM == 'windows' ? 'chrome105' : 'safari14',
    minify: !process.env.TAURI_DEBUG ? 'esbuild' : false,
    sourcemap: !!process.env.TAURI_DEBUG,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'pinia'],
          'vue-query': ['@tanstack/vue-query'],
          react: ['react', 'react-dom'],
          'better-auth': ['better-auth', '@daveyplate/better-auth-ui'],
          utils: ['lodash-es', '@vueuse/core'],
          icons: ['lucide-vue-next'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/**/*.{test,spec}.{js,ts,jsx,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData',
        'dist/',
      ],
    },
  },
});
