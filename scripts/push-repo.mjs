#!/usr/bin/env node
// 用 GitHub REST API 一次提交推送指定文件（含二进制图片），不需要本机安装 git。
// 用法：node --env-file=.env.local scripts/push-repo.mjs
// 依赖 .env.local 里的 GITHUB_TOKEN / GITHUB_OWNER / GITHUB_REPO / GITHUB_BRANCH

import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const ROOT = resolve(__dirname, '..')

const env = {}
const envFile = join(ROOT, '.env.local')
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m) env[m[1]] = m[2]
  }
}

const TOKEN = process.env.GITHUB_TOKEN || env.GITHUB_TOKEN
const OWNER = process.env.GITHUB_OWNER || env.GITHUB_OWNER || 'Zephyr-35'
const REPO = process.env.GITHUB_REPO || env.GITHUB_REPO || 'ValLineups'
const BRANCH = process.env.GITHUB_BRANCH || env.GITHUB_BRANCH || 'main'
if (!TOKEN) {
  console.error('缺少 GITHUB_TOKEN')
  process.exit(1)
}

const API = `https://api.github.com/repos/${OWNER}/${REPO}`
const headers = {
  Authorization: `Bearer ${TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'val-lineups-sync'
}

async function call(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : {}
}

// 要推送的相对路径：源码目录整体扫描，避免漏文件
function walk(relDir, filter) {
  const out = []
  const base = join(ROOT, relDir)
  if (!existsSync(base)) return out
  for (const name of readdirSync(base, { withFileTypes: true })) {
    const rel = `${relDir}/${name.name}`
    if (name.isDirectory()) out.push(...walk(rel, filter))
    else if (filter(rel)) out.push(rel)
  }
  return out
}

const files = [
  ...walk('src', (p) => /\.(vue|js|json|css)$/.test(p)),
  ...walk('public', (p) => /\.(webp|png|jpe?g|svg|ico|txt)$/.test(p)),
  ...walk('scripts', (p) => /\.mjs$/.test(p)),
  'index.html',
  'package.json',
  'package-lock.json',
  'vite.config.js',
  'tailwind.config.js',
  'postcss.config.js',
  'publish.ps1',
  '更新并发布.bat'
]

const missing = files.filter((f) => !existsSync(join(ROOT, f)))
if (missing.length) {
  console.warn('跳过不存在的文件：', missing.join(', '))
}

const entries = []
let uploaded = 0
for (const rel of files) {
  const abs = join(ROOT, rel)
  if (!existsSync(abs)) continue
  const content = readFileSync(abs).toString('base64')
  const blob = await call('POST', '/git/blobs', { content, encoding: 'base64' })
  entries.push({ path: rel, mode: '100644', type: 'blob', sha: blob.sha })
  uploaded++
  if (uploaded % 5 === 0) console.log(`  已上传 ${uploaded} 个文件…`)
}

const ref = await call('GET', `/git/ref/heads/${BRANCH}`)
const headSha = ref.object.sha
const headCommit = await call('GET', `/git/commits/${headSha}`)
const tree = await call('POST', '/git/trees', { base_tree: headCommit.tree.sha, tree: entries })
const commit = await call('POST', '/git/commits', {
  message: `sync: publish ${uploaded} files from Feishu (covers + data)`,
  tree: tree.sha,
  parents: [headSha]
})
await call('PATCH', `/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: false })

console.log(`\n提交成功：${commit.sha}`)
console.log(`文件数：${uploaded}`)
console.log(`仓库：https://github.com/${OWNER}/${REPO}/commit/${commit.sha}`)
