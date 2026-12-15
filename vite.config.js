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
        rewrite: (path) => {
          let sub = path.replace(/^\/xmen_media\//, '');
          if (sub.startsWith('songuploads/')) sub = 'songlist/songs/' + sub;
          else if (sub.startsWith('uploads/')) sub = 'playlist/images/' + sub;
          else if (/^[0-9a-f]+_image\.(png|jpe?g|webp)$/i.test(sub)) sub = 'playlist/images/' + sub;
          return '/' + sub;
        }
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
