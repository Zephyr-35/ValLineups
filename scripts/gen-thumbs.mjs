// 为 public/images 下的 webp 生成小尺寸缩略图（_thumb.webp），显著降低首页首屏流量。
// 用法：node scripts/gen-thumbs.mjs
import sharp from 'sharp'
import { readdirSync, statSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const IMG_DIR = join(ROOT, 'public', 'images')

// 不同用途不同宽度：地图卡片 720、英雄头像 200、点位图 480
function targetWidth(name) {
  if (name.includes('_map')) return 720
  if (name.includes('_agent')) return 200
  return 480
}

const names = readdirSync(IMG_DIR).filter((f) => f.endsWith('.webp') && !f.includes('_thumb'))
let savedBytes = 0

for (const f of names) {
  const src = join(IMG_DIR, f)
  const thumb = join(IMG_DIR, f.replace(/\.webp$/, '_thumb.webp'))
  const w = targetWidth(f)
  const srcSize = statSync(src).size
  await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 68, effort: 5 }).toFile(thumb)
  const newSize = statSync(thumb).size
  savedBytes += srcSize - newSize
  console.log(`  ${f}  ${(srcSize / 1024).toFixed(1)}KB -> ${(newSize / 1024).toFixed(1)}KB`)
}
console.log(`缩略图完成：${names.length} 张，节省 ${(savedBytes / 1024 / 1024).toFixed(2)}MB（按首屏全量加载计）`)

// 把 coverThumb 写进数据文件，前端直接可用
const jsonPath = join(ROOT, 'src', 'data', 'lineups.json')
const data = JSON.parse(readFileSync(jsonPath, 'utf8'))
const thumbPath = (p) => (p && existsSync(join(ROOT, 'public', p.replace(/^\//, '').replace(/\.webp$/, '_thumb.webp'))) ? p.replace(/\.webp$/, '_thumb.webp') : null)
for (const m of data.maps || []) m.coverThumb = thumbPath(m.coverImage)
for (const a of data.agents || []) a.coverThumb = thumbPath(a.coverImage)
writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n')
console.log('已写入 lineups.json 的 coverThumb 字段')

