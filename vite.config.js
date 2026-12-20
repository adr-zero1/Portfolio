import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GitHub Pages cannot send custom headers, so the policy ships as a meta tag.
// frame-ancestors is left out because browsers ignore it in a meta tag.
const policy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

// Build only: the dev server needs inline scripts for hot reload.
const contentSecurityPolicy = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
      injectTo: 'head-prepend',
    },
  ],
};

export default defineConfig({
  base: '/Portfolio/',
  plugins: [react(), contentSecurityPolicy],
  // Inlined data: fonts would be blocked by the policy above.
  build: { assetsInlineLimit: 0 },
});
