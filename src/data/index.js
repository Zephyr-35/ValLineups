// 静态数据层：lineups.json 由 scripts/sync.mjs 从飞书多维表格同步生成。
// 站点是纯只读页面，这里只做读取与简单查询，不做任何写操作。
import data from './lineups.json'

export const lineups = data
export const updatedAt = data.updatedAt
export const maps = data.maps || []
export const agents = data.agents || []
export const points = data.points || []

export function mapById(id) {
  return maps.find((m) => m.id === id)
}
export function agentById(id) {
  return agents.find((a) => a.id === id)
}
export function pointById(id) {
  return points.find((p) => p.id === id)
}
export function agentsByMap(mapId) {
  // 英雄可关联多张地图：优先用 mapIds，旧数据只有 mapId 时仍按单地图匹配
  return agents.filter((a) => (Array.isArray(a.mapIds) && a.mapIds.length ? a.mapIds.includes(mapId) : a.mapId === mapId))
}
export function pointsByMapAgent(mapId, agentId) {
  return points.filter((p) => p.mapId === mapId && p.agentId === agentId)
}

// 运行时图片地址要拼上 Vite base（仓库名前缀），否则 GitHub Pages 子路径下会 404。
// lineups.json 里存的是 "/images/xxx.webp"，这里去掉前导斜杠后再拼 BASE_URL。
export function imageUrl(path) {
  if (!path) return ''
  const base = import.meta.env.BASE_URL || '/'
  return base + String(path).replace(/^\/+/, '')
}
