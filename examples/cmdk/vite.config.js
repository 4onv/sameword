// Builds into docs/cmdk, which GitHub Pages serves.
export default {
  base: './',
  build: { outDir: '../../docs/cmdk', emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'main.js', assetFileNames: '[name][extname]' } } },
}
