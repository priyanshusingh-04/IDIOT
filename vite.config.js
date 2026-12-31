import { defineConfig } from 'vite';

// A relative base lets the same build work at the root of a domain
// and on a GitHub Pages repository path such as /kidooo-birthday/.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
