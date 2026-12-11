import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173,
    open: true,
    watch: {
      // 忽略原子写入产生的临时目录，避免 Windows 下 fs.watch 报 EBUSY 导致 dev server 退出
      ignored: [/[\\/]\..*\.tmpdir[\\/]/, '**/*.tmpdir/**']
    },
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})
