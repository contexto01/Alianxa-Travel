import { defineConfig } from 'astro/config'
import tailwind from '@astrojs/tailwind'

import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://alianxatravel.org',
  integrations: [
    tailwind(),
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
      filter: (page) => !page.includes('/404') && !page.includes('/500'),
      serialize(item) {
        if (item.url === 'https://alianxatravel.org/') {
          return { ...item, changefreq: 'daily', priority: 1.0 }
        }
        if (item.url.includes('/destinos/') && !item.url.endsWith('/destinos/')) {
          return { ...item, changefreq: 'weekly', priority: 0.8 }
        }
        return item
      }
    })
  ]
})
