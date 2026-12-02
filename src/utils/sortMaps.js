// 首页地图排序：当前赛季优先 → 名称拼音升序 → id（稳定排序）。
// 纯函数：返回新数组，不修改入参。

export function sortMaps(maps) {
  if (!Array.isArray(maps)) return []

  // 用拼音排序（禁止 charCodeAt / 裸 localeCompare）
  const collator = new Intl.Collator('zh-Hans-CN', { sensitivity: 'base' })
  const compare = collator.compare

  return [...maps].sort((a, b) => {
    // 1. 当前赛季（inRotation: true）排前面；缺省/其它一律视为非当前赛季
    const aRot = a?.inRotation === true ? 0 : 1
    const bRot = b?.inRotation === true ? 0 : 1
    if (aRot !== bRot) return aRot - bRot

    // 2. 名称拼音升序；空名称排到该组末尾
    const aName = String(a?.name ?? '').trim()
    const bName = String(b?.name ?? '').trim()
    const aEmpty = aName === '' ? 1 : 0
    const bEmpty = bName === '' ? 1 : 0
    if (aEmpty !== bEmpty) return aEmpty - bEmpty
    if (aEmpty === 0) {
      const byName = compare(aName, bName)
      if (byName !== 0) return byName
    }

    // 3. id 兜底，保证稳定且可预测
    const aId = String(a?.id ?? '')
    const bId = String(b?.id ?? '')
    return aId < bId ? -1 : aId > bId ? 1 : 0
  })
}
