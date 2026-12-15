import { defineConfig } from 'vite';

// Build "offline": tot (JS, CSS i fonts) acaba dins d'un sol dist/index.html.
// Així funciona fent doble clic (file://) o amb `npx serve dist`, sense xarxa.
// Els <script type="module"> no s'executen des de file:// a Chrome, per això
// el bundle es genera en format IIFE i s'injecta com a script clàssic.
function singleFileOffline() {
  return {
    name: 'single-file-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const htmlKey = Object.keys(bundle).find((k) => k.endsWith('.html'));
      if (!htmlKey) return;
      const html = bundle[htmlKey];
      let src = typeof html.source === 'string' ? html.source : new TextDecoder().decode(html.source);

      for (const [key, item] of Object.entries(bundle)) {
        if (item.type === 'asset' && key.endsWith('.css')) {
          const css = typeof item.source === 'string' ? item.source : new TextDecoder().decode(item.source);
          src = src.replace(new RegExp(`<link[^>]*href="[^"]*${escapeRe(key)}"[^>]*>`), () => `<style>${css}</style>`);
          delete bundle[key];
        }
      }
      for (const [key, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && item.isEntry) {
          const code = item.code.replace(/<\/script/gi, '<\\/script');
          src = src.replace(new RegExp(`<script[^>]*src="[^"]*${escapeRe(key)}"[^>]*></script>`), '');
          src = src.replace('</body>', () => `<script>${code}</script>\n</body>`);
          delete bundle[key];
        }
      }
      html.source = src;
    },
  };
}
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      output: { format: 'iife' },
    },
  },
  plugins: [singleFileOffline()],
});
