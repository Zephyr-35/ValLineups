// 区域配色：全站唯一来源。
//
// 设计原则
// 1) 等明度：五个色在 CIE Lab 里 L* 都约等于 64.5，对卡片底色 #1A242F 的
//    对比度都是 5.75:1。谁也不会比谁更亮、更抢眼，四色并排时视觉重量一致。
// 2) 降彩度：不用满饱和色，改用带灰的雾面质感，避免在深底上像四盏指示灯。
// 3) 色相只负责识别：不作对比用途，A 与 中路刻意拉开到 ΔE 约 30。
// 4) 有颜色的面积压到最小：选中卡片底色仅 12% 透明度的极淡底，
//    真正承担识别的是 2px 竖条、6px 圆点和同色描边。
// 5) 强调红 #FF4655 退出区域体系，只留给 hover、进度条、返回高亮等交互反馈。

export const AREA_ORDER = ['A点', 'B点', 'C点', '中路', '其他']

export const AREAS = {
  A点: { hex: '#D6887C', rgb: '214,136,124' },
  B点: { hex: '#73A2C3', rgb: '115,162,195' },
  C点: { hex: '#63AB87', rgb: '99,171,135' },
  中路: { hex: '#A39C85', rgb: '163,156,133' },
  其他: { hex: '#959DA8', rgb: '149,157,168' }
}

// 「全部」不属于任何区域，用偏冷的浅中性色，比正文色 #ECE8E1 略暗，
// 避免它抢过任何区域色
export const AREA_ALL = { hex: '#C4CAD2', rgb: '196,202,210' }

export function areaRgb(name) {
  return (AREAS[name] || AREAS.其他).rgb
}

export function areaHex(name) {
  return (AREAS[name] || AREAS.其他).hex
}
