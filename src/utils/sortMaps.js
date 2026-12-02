// 首页地图排序：当前赛季优先 → 名称拼音升序 → id（稳定排序）。
// 纯函数：返回新数组，不修改入参。

export function sortMaps(maps) {
  if (!Array.isArray(maps)) return []

  const collator = new Intl.Collator('zh-Hans-CN', { sensitivity: 'base' })
  const compare = collator.compare

  return [...maps].sort((a, b) => {
    const aRot = a?.inRotation === true ? 0 : 1
    const bRot = b?.inRotation === true ? 0 : 1
    if (aRot !== bRot) return aRot - bRot

    const aName = String(a?.name ?? '').trim()
    const bName = String(b?.name ?? '').trim()
    const aEmpty = aName === '' ? 1 : 0
    const bEmpty = bName === '' ? 1 : 0
    if (aEmpty !== bEmpty) return aEmpty - bEmpty
    if (aEmpty === 0) {
      const byName = compare(aName, bName)
      if (byName !== 0) return byName
    }

    const aId = String(a?.id ?? '')
    const bId = String(b?.id ?? '')
    return aId < bId ? -1 : aId > bId ? 1 : 0
  })
}
