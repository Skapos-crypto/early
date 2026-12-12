import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync, readdirSync } from 'node:fs'

// One self-contained HTML: JS, CSS and fonts inlined by the plugin, images injected as base64 data URIs.
function inlineImages() {
  return {
    name: 'early-inline-images',
    transformIndexHtml(html: string) {
      const map: Record<string, string> = {}
      for (const dir of ['thumbs', 'avatars'])
        for (const f of readdirSync(`public/assets/${dir}`))
          map[`assets/${dir}/${f}`] = 'data:image/jpeg;base64,' + readFileSync(`public/assets/${dir}/${f}`).toString('base64')
      return html.replace('<div id="root"></div>', `<div id="root"></div>\n    <script>window.__EARLY_ASSETS__=${JSON.stringify(map)}</script>`)
    },
  }
}
export default defineConfig({ base: './', publicDir: false, plugins: [react(), inlineImages(), viteSingleFile()], build: { outDir: 'dist-standalone', emptyOutDir: true } })
