import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'astro/config'
import tailwind from '@astrojs/tailwind'

import sitemap from '@astrojs/sitemap'

const SITE = 'https://alianxatravel.org'

// Fecha "actualizado" de cada destino (frontmatter): es el lastmod del sitemap
const DIR = new URL('./src/content/destinos/', import.meta.url)
const fechas = Object.fromEntries(
  readdirSync(DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => [
      f.replace('.md', ''),
      readFileSync(new URL(f, DIR), 'utf8').match(/^actualizado: '([\d-]+)'/m)?.[1]
    ])
)
const ultima = Object.values(fechas).filter(Boolean).sort().at(-1)

// Páginas que solo redirigen (ver public/_redirects): no van en el sitemap
const esRedireccion = (page) => /^\/((co|ec)\/destinos|destinos\/[^/]+)\/$/.test(new URL(page).pathname)

export default defineConfig({
  site: SITE,
  integrations: [
    tailwind(),
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
      filter: (page) => !page.includes('/404') && !page.includes('/500') && !esRedireccion(page),
      serialize(item) {
        if (item.url === `${SITE}/`) {
          return { ...item, lastmod: ultima, changefreq: 'daily', priority: 1.0 }
        }
        const slug = item.url.match(/\/(?:co|ec)\/destinos\/([^/]+)\/$/)?.[1]
        if (slug) {
          return { ...item, lastmod: fechas[slug], changefreq: 'weekly', priority: 0.8 }
        }
        return { ...item, lastmod: ultima }
      }
    })
  ]
})
