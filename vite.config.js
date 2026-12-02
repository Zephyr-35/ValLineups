import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages 子路径托管：base 必须与仓库名一致（可用 VITE_REPO_NAME 覆盖）。
// 路由用 hash 模式（见 src/router/index.js），避免子路径刷新 404。
const repoName = process.env.VITE_REPO_NAME || 'ValLineups'

export default defineConfig({
  base: `/${repoName}/`,
  plugins: [vue()],
  server: {
    host: true,
    port: 5173
  }
})
