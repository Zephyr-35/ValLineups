import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages 在子路径下托管（https://<user>.github.io/<repo>/），
// 这里的 base 必须与仓库名一致。如果你的仓库名不是 ValLineups，请改成 '/<你的仓库名>/'。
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
