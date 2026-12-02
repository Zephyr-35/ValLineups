// 下载指定英雄官方头像并压缩到 200px webp，输出到 .tmp_agents/
import sharp from 'sharp'
import { mkdirSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const OUT = join(ROOT, '.tmp_agents')
if (!existsSync(OUT)) mkdirSync(OUT)

// valorant-api 官方 uuid，避免同名/重复条目选错
const targets = [
  ['猎枭', 'sova', '320b2a48-4d9b-a075-30f1-1f93a9b638fa'],
  ['黑梦', 'fade', 'dade69b4-4f5a-8528-247b-219e5a1facd6'],
  ['炼狱', 'brimstone', '9f0d8ba9-4140-b941-57d3-a7ad57c6b417'],
  ['零', 'cypher', '117ed9e3-49f3-6512-3ccf-0cada7e3823b'],
  ['斯凯', 'skye', '6f2a04ca-43e0-be17-7f36-b3908627744d'],
  ['K/O', 'kayo', '601dbbe7-43ce-be57-2a40-4abd24953621']
]

for (const [cn, slug, uuid] of targets) {
  const url = `https://media.valorant-api.com/agents/${uuid}/displayicon.png`
  const res = await fetch(url)
  if (!res.ok) { console.log(`${cn} 下载失败 ${res.status}`); continue }
  const buf = Buffer.from(await res.arrayBuffer())
  const out = join(OUT, `${slug}.webp`)
  await sharp(buf).resize({ width: 200, height: 200, fit: 'cover' }).webp({ quality: 72, effort: 6 }).toFile(out)
  const { size } = await import('node:fs').then((m) => m.statSync(out))
  console.log(`${cn} -> ${slug}.webp  ${(size / 1024).toFixed(1)}KB (原始 ${(buf.length / 1024).toFixed(0)}KB)`)
}
