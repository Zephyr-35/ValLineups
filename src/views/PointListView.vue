<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import PointCard from '../components/PointCard.vue'
import { mapById, agentById, pointsByMapAgent } from '../data'
import { AREA_ORDER, AREAS, AREA_ALL, areaRgb } from '../config/areas'

const props = defineProps({
  mapId: { type: String, required: true },
  agentId: { type: String, required: true }
})

const map = computed(() => mapById(props.mapId))
const agent = computed(() => agentById(props.agentId))
const list = computed(() => pointsByMapAgent(props.mapId, props.agentId))

// 区域顺序与配色都来自 src/config/areas.js，详情页共用同一份，避免两边色值不同步
const ALL_RGB = AREA_ALL.rgb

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

// 选中卡片的填充：只留一层 12% 的极淡区域底色 + 同色描边 + 内侧细描边。
// 区域色本身已等明度，不需要再用大面积渐变去强调，靠左侧竖条和圆点识别即可。
// strength 用来压淡「全部」的中性白，让它永远不如区域色抢眼。
function cardStyle(rgb, strength = 1) {
  const a1 = (0.14 * strength).toFixed(3)
  const a2 = (0.05 * strength).toFixed(3)
  const ab = (0.40 * strength).toFixed(2)
  return {
    background: `linear-gradient(160deg, rgba(${rgb},${a1}) 0%, rgba(${rgb},${a2}) 100%)`,
    borderColor: `rgba(${rgb},${ab})`,
    boxShadow: `inset 0 0 0 1px rgba(${rgb},${(0.12 * strength).toFixed(2)}), inset 0 1px 0 rgba(255,255,255,0.05)`
  }
}

// 选中卡片左侧那道 2px 竖条的颜色；「全部」不给竖条，保持纯中性
function barStyle(rgb, strength = 1) {
  return {
    background: `linear-gradient(180deg, rgba(${rgb},${(0.85 * strength).toFixed(2)}), rgba(${rgb},${(0.25 * strength).toFixed(2)}))`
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

    <!-- 区域筛选卡片：通栏单独一行，左边缘与卡片网格对齐，底部用一条两端淡出的柔光带收口 -->
    <div v-if="areaCounts.length > 1" class="mb-5">
      <div class="overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div class="flex gap-2.5">
        <button
          type="button"
          class="group relative flex h-[70px] w-[104px] sm:h-[76px] sm:w-[118px] shrink-0 flex-col justify-between overflow-hidden rounded-xl border px-3.5 py-3 text-left transition-all duration-200"
          :class="
            activeArea === ''
              ? 'text-valtext'
              : 'border-white/10 bg-valcard text-valmuted hover:border-white/20 hover:bg-valcard2 hover:text-valtext'
          "
          :style="activeArea === '' ? cardStyle(ALL_RGB, 0.55) : {}"
          @click="activeArea = ''"
        >
          <span class="flex items-center gap-1.5">
            <span
              class="h-1.5 w-1.5 rounded-full bg-white/85 transition-shadow duration-200"
              :style="
                activeArea === ''
                  ? { boxShadow: '0 0 6px 0 rgba(236,232,225,0.45)' }
                  : {}
              "
            ></span>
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
          :style="activeArea === a.name ? cardStyle(areaRgb(a.name)) : {}"
          @click="pick(a.name)"
        >
          <!-- 选中时左侧 2px 竖条，比大面积填色更克制，也是主要的识别位 -->
          <span
            v-if="activeArea === a.name"
            class="absolute inset-y-0 left-0 w-[2px]"
            :style="barStyle(areaRgb(a.name))"
          ></span>
          <span class="flex items-center gap-1.5">
            <span
              class="h-1.5 w-1.5 rounded-full transition-shadow duration-200"
              :style="{
                background: `rgba(${areaRgb(a.name)},${activeArea === a.name ? 1 : 0.72})`,
                boxShadow:
                  activeArea === a.name
                    ? `0 0 6px 0 rgba(${areaRgb(a.name)},0.5)`
                    : 'none'
              }"
            ></span>
            <span class="text-[13px] tracking-wide">{{ a.name }}</span>
          </span>
          <span class="text-[22px] font-bold leading-none tabular-nums text-valtext">{{ a.count }}</span>
        </button>
        </div>
      </div>

      <!-- 收口柔光带：3px 逻辑高（避免 720 视口下 1px 塌成次像素），两端淡出 -->
      <div class="rule-fade"></div>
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






