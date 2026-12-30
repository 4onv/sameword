import vue from '@vitejs/plugin-vue'

// Builds into docs/vue, which GitHub Pages serves.
export default {
  base: './',
  plugins: [vue()],
  build: { outDir: '../../docs/vue', emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'main.js', assetFileNames: '[name][extname]' } } },
}
