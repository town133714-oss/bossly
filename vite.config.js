import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: '5180',
    proxy: {
      '/api': {
        // target: 'https://bossly.super.cn',
        // target: 'https://promptlab.super.cn/',
        // target: 'http://192.168.20.88:8000',
        target: 'hhttp://promptlab.ai.kaixinsheng.com/',
        changeOrigin: true,
      }
    }
  }
})
