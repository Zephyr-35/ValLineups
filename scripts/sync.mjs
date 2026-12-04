#!/usr/bin/env node
// 构建期取数脚本：从飞书多维表格拉取数据，下载附件到本地，输出 src/data/lineups.json。
//
// 数据链路（不要改）：
//   本机已登录的 lark-cli（用户身份 --as user）→ 脚本 → lineups.json + public/images/
//   绝对不直连 https://open.feishu.cn/open-apis/...，也不读 app_secret。
//
// 用法：
//   node --env-file=.env.local scripts/sync.mjs
// （package.json 里 "sync" 已带 --env-file；直接 node 运行也会自动读 .env.local 兜底）

import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  unlinkSync,
  writeFileSync
} from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const ROOT = resolve(__dirname, '..')

// ---------- 环境变量 ----------
function loadEnv() {
  const file = join(ROOT, '.env.local')
  if (!existsSync(file)) return
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2]
  }
}
loadEnv()

const APP_TOKEN = process.env.FEISHU_BITABLE_APP_TOKEN
const T_MAP = process.env.FEISHU_TABLE_ID_MAP
const T_HERO = process.env.FEISHU_TABLE_ID_HERO
const T_POINT = process.env.FEISHU_TABLE_ID_POINT

if (!APP_TOKEN || !T_MAP || !T_HERO || !T_POINT) {
  console.error('缺少环境变量：需要 FEISHU_BITABLE_APP_TOKEN 和三个 FEISHU_TABLE_ID_*（在 .env.local 里）')
  process.exit(1)
}

const IMG_DIR = join(ROOT, 'public', 'images')
const DATA_DIR = join(ROOT, 'src', 'data')
mkdirSync(IMG_DIR, { recursive: true })
mkdirSync(DATA_DIR, { recursive: true })

// ---------- 调用 lark-cli ----------
function runLark(args) {
  const r = spawnSync('lark-cli', args, { encoding: 'utf8' })
  if (r.status !== 0) {
    throw new Error((r.stderr || r.stdout || '').trim() || `lark-cli exit ${r.status}`)
  }
  return (r.stdout || '').trim()
}

// 解析 --format json 的矩阵结构：顶层 data 下有 fields / data / record_id_list / has_more
function parseMatrix(payload) {
  const d = payload?.data ?? payload
  if (!Array.isArray(d?.fields) || !Array.isArray(d?.data)) return null
  const fields = d.fields
  const ids = d.record_id_list || []
  return d.data.map((row, i) => {
    const obj = { record_id: ids[i] ?? null }
    for (let c = 0; c < fields.length; c++) obj[fields[c]] = row[c]
    return obj
  })
}

function fetchTableJson(tableId) {
  const rows = []
  let offset = 0
  let hasMore = true
  let guard = 0
  while (hasMore && guard++ < 50) {
    const out = runLark([
      'base', '+record-list',
      '--base-token', APP_TOKEN,
      '--table-id', tableId,
      '--as', 'user',
      '--format', 'json',
      '--limit', '200',
      '--offset', String(offset)
    ])
    let parsed
    try { parsed = JSON.parse(out) } catch { throw new Error('lark-cli 输出不是合法 JSON：' + out.slice(0, 200)) }
    const page = parseMatrix(parsed)
    if (!page) throw new Error('返回结构不符合预期（缺少 data.fields / data.data）')
    rows.push(...page)
    const d = parsed?.data ?? parsed
    hasMore = !!d?.has_more
    offset += page.length
    if (page.length === 0) break
  }
  return rows
}

// 兜底 A：用 lark-cli --format ndjson 导出到临时文件再解析（命名字段，更稳）
function fetchTableNdjson(tableId) {
  const tmp = join(ROOT, `.sync_${tableId}.ndjson`)
  runLark([
    'base', '+record-list',
    '--base-token', APP_TOKEN,
    '--table-id', tableId,
    '--as', 'user',
    '--format', 'ndjson',
    '--limit', '2000',
    '--output', tmp,
    '--overwrite'
  ])
  return readNdjson(tmp)
}

function readNdjsonTemp(tableId) {
  return readNdjson(join(ROOT, `.sync_${tableId}.ndjson`))
}

function readNdjson(file) {
  if (!existsSync(file)) return null
  const rows = []
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue
    try { rows.push(JSON.parse(line)) } catch { /* skip */ }
  }
  return rows.length ? rows : null
}

// 兜底 B：读取项目根目录里已有的 tbl<tableId>_*.ndjson（例如 lark 插件导出的）
function readLocalNdjson(tableId) {
  const files = readdirSync(ROOT)
    .filter((f) => new RegExp(`^${tableId}_.*\\.ndjson$`).test(f))
    .map((f) => ({ f, t: statSync(join(ROOT, f)).mtimeMs }))
    .sort((a, b) => b.t - a.t)
  if (!files.length) return null
  return readNdjson(join(ROOT, files[0].f))
}

function getRows(tableId, label) {
  let lastErr
  try {
    const rows = fetchTableJson(tableId) // 空表也返回 []，属于成功
    console.log(`  ${label}: 通过 lark-cli json 取得 ${rows.length} 条`)
    return rows
  } catch (e) { lastErr = e }
  try {
    fetchTableNdjson(tableId) // 命令成功即视为读到（空表为 null）
    const rows = readNdjsonTemp(tableId)
    console.log(`  ${label}: 通过 lark-cli ndjson 取得 ${rows?.length || 0} 条`)
    return rows || []
  } catch (e) { lastErr = e }
  try {
    const rows = readLocalNdjson(tableId)
    if (rows?.length) {
      console.log(`  ${label}: 从本地 ndjson 缓存取得 ${rows.length} 条（lark-cli 未登录，使用了缓存数据）`)
      return rows
    }
  } catch (e) { lastErr = e }
  throw new Error(`无法获取「${label}」表数据：${lastErr?.message || lastErr}`)
}

// ---------- 字段取值辅助 ----------
const firstLinkId = (v) => (Array.isArray(v) && v[0]?.id ? v[0].id : null)
const allLinkIds = (v) => (Array.isArray(v) ? v.map((x) => x?.id).filter(Boolean) : [])
const firstSelect = (v) => (Array.isArray(v) && v[0] ? String(v[0]) : null)
const attachToken = (v) => (Array.isArray(v) && v[0]?.file_token ? v[0].file_token : null)
const attachName = (v) => (Array.isArray(v) && v[0]?.name ? String(v[0].name) : '')

function extOf(name) {
  const m = (name || '').toLowerCase().match(/\.([a-z0-9]+)$/)
  return m ? '.' + m[1] : '.png'
}

// ---------- 附件下载 ----------
const downloads = [] // { token, base, ext, recordId, tableId }
function queueImage(row, field, type, id, tableId) {
  const token = attachToken(row[field])
  if (!token) return null
  const base = `${id}_${type}`
  downloads.push({ token, base, ext: extOf(attachName(row[field])), recordId: row.record_id, tableId })
  return `/images/${base}.webp` // 先按 webp 占位，下载失败会回退原扩展名
}

let downloadedCount = 0

// 多附件字段（瞄点图可能一次放好几张）：按顺序落成 id_aim、id_aim2、id_aim3…
function queueImages(row, field, type, id, tableId) {
  const list = Array.isArray(row[field]) ? row[field] : []
  const paths = []
  list.forEach((att, i) => {
    const token = att?.file_token
    if (!token) return
    const base = i === 0 ? `${id}_${type}` : `${id}_${type}${i + 1}`
    downloads.push({ token, base, ext: extOf(att.name), recordId: row.record_id, tableId })
    paths.push(`/images/${base}.webp`)
  })
  return paths
}

function fileSize(p) {
  try { return statSync(p).size } catch { return 0 }
}

async function downloadImage({ token, base, ext, recordId, tableId }) {
  const webpPath = join(IMG_DIR, `${base}.webp`)
  const origPath = join(IMG_DIR, `${base}${ext}`)
  // 已存在且非空则跳过（可重复执行）
  if (fileSize(webpPath) > 0 || fileSize(origPath) > 0) return
  const tmpPath = join(IMG_DIR, `${base}.tmp${ext}`)
  try {
    runLark([
      'base', '+record-download-attachment',
      '--base-token', APP_TOKEN,
      '--table-id', tableId,
      '--record-id', recordId,
      '--file-token', token,
      '--output', tmpPath,
      '--overwrite',
      '--as', 'user'
    ])
  } catch (e) {
    console.warn(`    下载失败 ${base}：${e.message}`)
    return
  }
  // 尝试用 sharp 压成最大边 1600 的 webp；失败就保留原图
  let converted = false
  try {
    const sharp = (await import('sharp')).default
    const img = sharp(tmpPath)
    const meta = await img.metadata()
    const maxEdge = 1600
    let w = meta.width, h = meta.height
    if (w > maxEdge || h > maxEdge) {
      if (w >= h) { w = maxEdge; h = null } else { h = maxEdge; w = null }
    }
    await sharp(tmpPath).resize(w, h, { withoutEnlargement: true }).webp({ quality: 82 }).toFile(webpPath)
    try { if (existsSync(tmpPath)) unlinkSync(tmpPath) } catch { /* Windows 偶尔锁文件，忽略 */ }
    converted = true
    downloadedCount++
  } catch {
    try {
      if (existsSync(tmpPath)) {
        // 重命名为最终原扩展名文件
        writeFileSync(origPath, readFileSync(tmpPath))
        unlinkSync(tmpPath)
      }
      downloadedCount++
    } catch (e) {
      console.warn(`    图片处理失败 ${base}：${e.message}`)
    }
  }
  return converted ? `/images/${base}.webp` : `/images/${base}${ext}`
}

// 修正图片字段：若 webp 没生成成功，回退到原扩展名路径
function fixImagePath(base, ext) {
  const cands = ['.webp', ext, '.png', '.jpg', '.jpeg', '.gif']
  for (const e of cands) {
    if (e && fileSize(join(IMG_DIR, `${base}${e}`)) > 0) return `/images/${base}${e}`
  }
  return null
}

// 多附件字段的每个下标对应一个落盘名，和 queueImages 保持同一套命名
function imageBase(id, type, i) {
  return i === 0 ? `${id}_${type}` : `${id}_${type}${i + 1}`
}

// ---------- 构建输出 ----------
function nowShanghai() {
  const s = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai' }).replace(' ', 'T')
  return s + '+08:00'
}

console.log('开始同步飞书多维表格...')
const mapRows = getRows(T_MAP, '地图')
const heroRows = getRows(T_HERO, '英雄')
const pointRows = getRows(T_POINT, '点位')

const maps = mapRows.map((r) => ({
  id: r.record_id,
  name: r['地图名称'] || '',
  enName: r['英文名称'] || null,
  inRotation: r['当前赛季'] === true, // 飞书勾选「当前赛季」→ 首页排在最前
  coverImage: queueImage(r, '封面图', 'map', r.record_id, T_MAP)
}))

const agents = heroRows.map((r) => {
  const mapIds = allLinkIds(r['关联地图'])
  return {
    id: r.record_id,
    name: r['英雄名称'] || '',
    mapId: mapIds[0] || null, // 兼容旧字段：第一个关联地图
    mapIds, // 该英雄可用的全部地图（飞书「关联地图」多选）
    role: firstSelect(r['定位']),
    coverImage: queueImage(r, '头像', 'agent', r.record_id, T_HERO)
  }
})

const points = []
const skipped = []
for (const r of pointRows) {
  const mapId = firstLinkId(r['关联地图'])
  const agentId = firstLinkId(r['关联英雄'])
  if (!mapId || !agentId) {
    skipped.push(r.record_id)
    continue
  }
  // 瞄点图允许一张点位挂多张，按飞书里的顺序排
  const aimPaths = queueImages(r, '瞄点图', 'aim', r.record_id, T_POINT)
  points.push({
    id: r.record_id,
    name: r['点位名称'] || '',
    mapId,
    agentId,
    side: firstSelect(r['攻防标签']),
    area: firstSelect(r['区域']),
    skill: r['技能名称'] || null,
    effectImage: queueImage(r, '效果图', 'effect', r.record_id, T_POINT),
    stanceImage: queueImage(r, '站位图', 'stance', r.record_id, T_POINT),
    aimImage: aimPaths[0] || null, // 兼容旧字段：第一张
    aimImages: aimPaths, // 全部瞄点图
    stanceNote: r['站位说明'] || null,
    aimNote: r['瞄点说明'] || null,
    note: r['备注'] || null
  })
}

// 下载附件（串行，避免并发被限流）
if (downloads.length) {
  console.log(`下载附件 ${downloads.length} 张...`)
  for (const d of downloads) await downloadImage(d)
}

// 回退修正图片路径
for (const m of maps) if (m.coverImage) m.coverImage = fixImagePath(`${m.id}_map`, '.png') || m.coverImage
for (const a of agents) if (a.coverImage) a.coverImage = fixImagePath(`${a.id}_agent`, '.png') || a.coverImage
for (const p of points) {
  if (p.effectImage) p.effectImage = fixImagePath(`${p.id}_effect`, '.png') || p.effectImage
  if (p.stanceImage) p.stanceImage = fixImagePath(`${p.id}_stance`, '.png') || p.stanceImage
  if (Array.isArray(p.aimImages) && p.aimImages.length) {
    p.aimImages = p.aimImages.map((src, i) => fixImagePath(imageBase(p.id, 'aim', i), '.png') || src)
    p.aimImage = p.aimImages[0]
  }
}

if (skipped.length) console.warn(`跳过 ${skipped.length} 条缺失关联的点位：${skipped.join(', ')}`)

const output = {
  updatedAt: nowShanghai(),
  maps,
  agents,
  points
}

const outPath = join(DATA_DIR, 'lineups.json')

// 数据没变就沿用上次的 updatedAt，避免每次发布都产生一个"只有时间戳变化"的空提交
if (existsSync(outPath)) {
  try {
    const prev = JSON.parse(readFileSync(outPath, 'utf8'))
    const norm = (o) => JSON.stringify([o.maps, o.agents, o.points], (k, v) => (k === 'coverThumb' ? undefined : v))
    if (norm(prev) === norm(output) && prev.updatedAt) output.updatedAt = prev.updatedAt
  } catch {}
}

writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n', 'utf8')

// 生成/刷新缩略图，并把 coverThumb 写回数据（必须放在写 JSON 之后，否则会覆盖）
try {
  const { spawnSync: run } = await import('node:child_process')
  const r = run(process.execPath, [join(ROOT, 'scripts', 'gen-thumbs.mjs')], { encoding: 'utf8' })
  if (r.status !== 0) console.warn('缩略图生成失败：', (r.stdout || '') + (r.stderr || ''))
} catch (e) {
  console.warn('缩略图生成异常：', e.message)
}

// 空图片目录也要能被 git 跟踪
if (!existsSync(join(IMG_DIR, '.gitkeep'))) writeFileSync(join(IMG_DIR, '.gitkeep'), '', 'utf8')

console.log(`\n完成：地图 ${maps.length} / 英雄 ${agents.length} / 点位 ${points.length} / 下载图片 ${downloadedCount} 张`)
console.log(`输出：src/data/lineups.json（更新于 ${output.updatedAt}）`)

