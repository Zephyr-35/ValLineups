<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import PointCard from '../components/PointCard.vue'
import { mapById, agentById, pointsByMapAgent } from '../data'

const props = defineProps({
  mapId: { type: String, required: true },
  agentId: { type: String, required: true }
})

const map = computed(() => mapById(props.mapId))
const agent = computed(() => agentById(props.agentId))
const list = computed(() => pointsByMapAgent(props.mapId, props.agentId))

// 区域标签顺序固定，只为实际有数据的区域生成标签
const AREA_ORDER = ['A点', 'B点', 'C点', '中路', '其他']
// 区域圆点配色 + 发光色（rgb 分量），选中时圆点带一层同色辉光
const AREA_STYLE = {
  A点: { dot: 'bg-valaccent', glow: '255,70,85' },
  B点: { dot: 'bg-sky-500', glow: '56,189,248' },
  C点: { dot: 'bg-emerald-500', glow: '52,211,153' },
  中路: { dot: 'bg-amber-500', glow: '251,191,36' },
  其他: { dot: 'bg-slate-400', glow: '148,163,184' }
}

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

// 下划线指示器：按当前选中标签的实际位置和宽度平移
const tabEls = ref({})
const bar = ref({ left: 0, width: 0 })
const barColor = ref(AREA_STYLE['A点'].glow)

function setTabEl(name) {
  return (el) => {
    if (el) tabEls.value[name] = el
    else delete tabEls.value[name]
  }
}

function measure() {
  const key = activeArea.value || '__all__'
  const el = tabEls.value[key]
  if (!el) {
    bar.value = { left: 0, width: 0 }
    return
  }
  bar.value = { left: el.offsetLeft, width: el.offsetWidth }
  const style = AREA_STYLE[activeArea.value]
  barColor.value = style ? style.glow : '255,70,85'
}

watch([activeArea, areaCounts], () => nextTick(measure))

onMounted(() => {
  nextTick(measure)
  window.addEventListener('resize', measure)
})
onBeforeUnmount(() => window.removeEventListener('resize', measure))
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

    <!-- 区域标签：下划线 Tab，单选，再点一次取消筛选 -->
    <div
      v-if="areaCounts.length > 1"
      class="mb-6 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div
        class="relative inline-flex min-w-full items-center gap-1 border-b border-white/8"
      >
        <button
          :ref="setTabEl('__all__')"
          type="button"
          class="relative flex h-10 shrink-0 items-center px-3 text-[14px] transition-colors duration-150"
          :class="activeArea === '' ? 'text-valtext' : 'text-valmuted hover:text-valtext'"
          @click="activeArea = ''"
        >
          全部
          <span class="ml-1.5 text-[11px] tabular-nums opacity-50">{{ list.length }}</span>
        </button>

        <button
          v-for="a in areaCounts"
          :key="a.name"
          :ref="setTabEl(a.name)"
          type="button"
          class="relative flex h-10 shrink-0 items-center gap-2 px-3 text-[14px] transition-colors duration-150"
          :class="activeArea === a.name ? 'text-valtext' : 'text-valmuted hover:text-valtext'"
          @click="pick(a.name)"
        >
          <span
            class="h-1.5 w-1.5 rounded-full transition-all duration-200"
            :class="AREA_STYLE[a.name]?.dot || 'bg-slate-400'"
            :style="
              activeArea === a.name
                ? {
                    boxShadow: `0 0 7px 1px rgba(${
                      AREA_STYLE[a.name]?.glow || '148,163,184'
                    },0.75)`
                  }
                : {}
            "
          ></span>
          {{ a.name }}
          <span class="text-[11px] tabular-nums opacity-50">{{ a.count }}</span>
        </button>

        <span
          class="pointer-events-none absolute -bottom-px h-[2px] rounded-full transition-all duration-200 ease-out"
          :style="{
            left: bar.left + 'px',
            width: bar.width + 'px',
            backgroundColor: `rgba(${barColor},1)`,
            opacity: bar.width ? 1 : 0,
            boxShadow: `0 0 8px rgba(${barColor},0.45)`
          }"
        ></span>
      </div>
    </div>

    <div
      v-if="shown.length"
      class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
    >
      <PointCard v-for="p in shown" :key="p.id" :point="p" />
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
  </div>
</template>

