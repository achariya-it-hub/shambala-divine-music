import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  build: {
    assetsDir: ''
  },
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/xmen_media': {
        target: 'http://xmenschool.com/music_app',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/xmen_media/, '')
      },
      '/xmen_api': {
        target: 'http://xmenschool.com/music_app',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/xmen_api/, '')
      }
    },
    watch: {
      ignored: ['**/shambala_flutter/**']
    }
  }
});
