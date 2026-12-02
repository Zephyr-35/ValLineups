// 静态数据层：lineups.json 由 scripts/sync.mjs 从飞书多维表格同步生成。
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
  return agents.filter((a) => a.mapId === mapId)
}
export function pointsByMapAgent(mapId, agentId) {
  return points.filter((p) => p.mapId === mapId && p.agentId === agentId)
}

export function imageUrl(path) {
  if (!path) return ''
  const base = import.meta.env.BASE_URL || '/'
  return base + String(path).replace(/^\/+/, '')
}
