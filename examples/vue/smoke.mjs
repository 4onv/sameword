import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  const { default: App } = await server.ssrLoadModule('/App.vue')
  const html = await renderToString(createSSRApp(App))
  assert.match(html, /<input[^>]*value="احمد"/)
  assert.match(html, /<h2>Plain Vue<\/h2>.*Nothing found.*<\/section>/)
  assert.match(html, /<h2>Vue with sameword<\/h2>.*<mark>أحمد<\/mark>.* علي.*<\/section>/)
  console.log('Vue example renders the initial search and its highlighted sameword result.')
} finally {
  await server.close()
}
