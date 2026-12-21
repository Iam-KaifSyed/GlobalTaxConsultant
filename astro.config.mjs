// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://globaltaxconsultant.in',
  output: 'static',
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.endsWith('/thank-you/') &&
        !page.endsWith('/404/') &&
        !page.includes('404.html') &&
        !page.endsWith('/500/') &&
        !page.includes('500.html'),
      serialize: (item) => {
        const url = item.url;
        const lastmod = new Date();
        if (url === 'https://globaltaxconsultant.in/') {
          return { ...item, lastmod, priority: 1.0, changefreq: 'weekly' };
        }
        if (url === 'https://globaltaxconsultant.in/services/' || url.includes('/services/')) {
          return { ...item, lastmod, priority: 0.9, changefreq: 'monthly' };
        }
        if (url === 'https://globaltaxconsultant.in/contact/') {
          return { ...item, lastmod, priority: 0.8, changefreq: 'monthly' };
        }
        if (url === 'https://globaltaxconsultant.in/faqs/' || url === 'https://globaltaxconsultant.in/about/') {
          return { ...item, lastmod, priority: 0.7, changefreq: 'monthly' };
        }
        return { ...item, lastmod, priority: 0.6, changefreq: 'yearly' };
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom', 'three'],
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'three',
        '@react-three/fiber',
      ],
    },
    prefetch: {
      defaultStrategy: 'hover',
    },
  },
});