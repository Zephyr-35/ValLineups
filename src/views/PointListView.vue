<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import PointCard from '../components/PointCard.vue'
import { mapById, agentById, pointsByMapAgent } from '../data'

const props = defineProps({
  mapId: { type: String, required: true },
  agentId: { type: String, required: true }
})

const map = computed(() => mapById(props.mapId))
const agent = computed(() => agentById(props.agentId))
const list = computed(() => pointsByMapAgent(props.mapId, props.agentId))

// 区域顺序固定，只为实际有数据的区域生成筛选卡
const AREA_ORDER = ['A点', 'B点', 'C点', '中路', '其他']
// 每个区域一个主色（rgb 分量），用于圆点、选中态渐变底与描边
const AREA_STYLE = {
  A点: { dot: 'bg-valaccent', rgb: '255,70,85' },
  B点: { dot: 'bg-sky-400', rgb: '56,189,248' },
  C点: { dot: 'bg-emerald-400', rgb: '52,211,153' },
  中路: { dot: 'bg-amber-400', rgb: '251,191,36' },
  其他: { dot: 'bg-slate-400', rgb: '148,163,184' }
}
// 「全部」不属于任何区域，用正文色做中性色，避免和 A点的红撞色
const ALL_RGB = '236,232,225'

const areaCounts = computed(() => {
  const m = new Map()
  for (const p of list.value) {
    const k = p.area || '其他'
    m.set(k, (m.get(k) || 0) + 1)
  }
  return AREA_ORDER.filter((a) => m.has(a)).map((a) => ({ name: a, count: m.get(a) }))
})

// '' 表示不筛选；单选，点已选中的标签回到全部
const activeArea = ref('')

watch(
  () => [props.mapId, props.agentId],
  () => {
    activeArea.value = ''
  }
)

const shown = computed(() =>
  activeArea.value
    ? list.value.filter((p) => (p.area || '其他') === activeArea.value)
    : list.value
)

function pick(area) {
  activeArea.value = activeArea.value === area ? '' : area
}

// 详情浮层关闭时，给刚看过的卡片打一次高亮，回到列表能一眼找到位置
const route = useRoute()
const flashId = ref('')
let flashTimer = null
watch(
  () => route.params.pointId,
  (id, prev) => {
    if (id) return
    if (!prev) return
    flashId.value = prev
    clearTimeout(flashTimer)
    flashTimer = setTimeout(() => {
      flashId.value = ''
    }, 1600)
  }
)

// 选中卡片的填充：区域色低透明度渐变 + 同色描边 + 向下柔光
// strength 用来压淡「全部」的中性白，避免它比有区域色的卡片更抢眼
function cardStyle(rgb, strength = 1) {
  const a1 = (0.4 * strength).toFixed(3)
  const a2 = (0.12 * strength).toFixed(3)
  const ab = (0.62 * strength).toFixed(2)
  return {
    background: `linear-gradient(145deg, rgba(${rgb},${a1}) 0%, rgba(${rgb},${a2}) 58%, rgba(26,36,47,0.7) 100%)`,
    borderColor: `rgba(${rgb},${ab})`,
    boxShadow: `0 10px 26px -14px rgba(${rgb},${(0.55 * strength).toFixed(2)}), inset 0 0 0 1px rgba(${rgb},${(0.28 * strength).toFixed(2)}), inset 0 1px 0 rgba(255,255,255,0.08)`
  }
}
</script>

<template>
  <div>
    <nav class="mb-5 flex flex-wrap items-center gap-2 text-sm text-valmuted">
      <RouterLink to="/" class="hover:text-valtext">首页</RouterLink>
      <span>›</span>
      <RouterLink :to="`/${mapId}`" class="hover:text-valtext">{{
        map?.name
      }}</RouterLink>
      <span>›</span>
      <span class="text-valtext">{{ agent?.name }}</span>
    </nav>

    <div class="mb-4">
      <h1 class="text-xl font-bold text-valtext">
        {{ agent?.name }}
        <span v-if="agent?.role" class="text-sm font-normal text-valmuted"
          >· {{ agent.role }}</span
        >
        <span class="ml-2 text-sm font-normal text-valmuted"
          >· {{ map?.name }}</span
        >
      </h1>
      <p class="mt-1 text-sm text-valmuted">
        {{ list.length }} 个点位<template v-if="activeArea">
          ，当前只看 {{ activeArea }}（{{ shown.length }} 个）</template
        >
      </p>
    </div>

    <!-- 区域筛选卡片：通栏单独一行，左边缘与卡片网格对齐，底部一条细线收口 -->
    <div
      v-if="areaCounts.length > 1"
      class="mb-5 overflow-x-auto border-b border-white/8 pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div class="flex gap-2.5">
        <button
          type="button"
          class="group relative flex h-[70px] w-[104px] sm:h-[76px] sm:w-[118px] shrink-0 flex-col justify-between overflow-hidden rounded-xl border px-3.5 py-3 text-left transition-all duration-200"
          :class="
            activeArea === ''
              ? 'text-valtext'
              : 'border-white/10 bg-valcard text-valmuted hover:border-white/20 hover:bg-valcard2 hover:text-valtext'
          "
          :style="activeArea === '' ? cardStyle(ALL_RGB, 0.5) : {}"
          @click="activeArea = ''"
        >
          <span
            class="absolute inset-x-3.5 top-0 h-px"
            :style="{
              background: activeArea === ''
                ? `linear-gradient(90deg, rgba(${ALL_RGB},0.9), transparent)`
                : 'transparent'
            }"
          ></span>
          <span class="flex items-center gap-1.5">
            <span class="h-1.5 w-1.5 rounded-full bg-white/85"></span>
            <span class="text-[13px] tracking-wide">全部</span>
          </span>
          <span class="text-[22px] font-bold leading-none tabular-nums text-valtext">{{ list.length }}</span>
        </button>

        <button
          v-for="a in areaCounts"
          :key="a.name"
          type="button"
          class="group relative flex h-[70px] w-[104px] sm:h-[76px] sm:w-[118px] shrink-0 flex-col justify-between overflow-hidden rounded-xl border px-3.5 py-3 text-left transition-all duration-200"
          :class="
            activeArea === a.name
              ? 'text-valtext'
              : 'border-white/10 bg-valcard text-valmuted hover:border-white/20 hover:bg-valcard2 hover:text-valtext'
          "
          :style="activeArea === a.name ? cardStyle(AREA_STYLE[a.name]?.rgb || '148,163,184') : {}"
          @click="pick(a.name)"
        >
          <span
            class="absolute inset-x-3.5 top-0 h-px"
            :style="{
              background:
                activeArea === a.name
                  ? `linear-gradient(90deg, rgba(${AREA_STYLE[a.name]?.rgb || '148,163,184'},0.9), transparent)`
                  : 'transparent'
            }"
          ></span>
          <span class="flex items-center gap-1.5">
            <span
              class="h-1.5 w-1.5 rounded-full transition-shadow duration-200"
              :class="AREA_STYLE[a.name]?.dot || 'bg-slate-400'"
              :style="
                activeArea === a.name
                  ? {
                      boxShadow: `0 0 9px 1px rgba(${AREA_STYLE[a.name]?.rgb || '148,163,184'},0.8)`
                    }
                  : {}
              "
            ></span>
            <span class="text-[13px] tracking-wide">{{ a.name }}</span>
          </span>
          <span class="text-[22px] font-bold leading-none tabular-nums text-valtext">{{ a.count }}</span>
        </button>
      </div>
    </div>

    <div
      v-if="shown.length"
      class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
    >
      <PointCard v-for="p in shown" :key="p.id" :point="p" :flash="p.id === flashId" />
    </div>

    <div
      v-else-if="list.length"
      class="rounded-lg bg-valcard p-10 text-center text-valmuted"
    >
      该区域暂无点位
    </div>

    <div
      v-else
      class="rounded-lg bg-valcard p-10 text-center text-valmuted"
    >
      该英雄在这张地图暂无点位
    </div>

    <!-- 点位详情浮层：作为子路由渲染在这里，列表不会被卸载 -->
    <RouterView />
  </div>
</template>






