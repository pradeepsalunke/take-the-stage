import { defineConfig } from 'vite'
// Set SITE_URL to the public address when building, so link previews get full URLs.
const site = (process.env.SITE_URL || 'http://localhost:5183/').replace(/\/?$/, '/')
export default defineConfig({
  base: './',
  plugins: [{ name: 'site-url', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE%', site) } }],
  build: { chunkSizeWarningLimit: 900, rollupOptions: { input: { main: 'index.html', arena: 'arena.html', chapter: 'chapter.html', brief: 'brief.html' } } },
})
