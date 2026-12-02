<script setup>
import { computed, ref, watch } from 'vue'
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
const AREA_CLASS = {
  A点: 'bg-valaccent',
  B点: 'bg-sky-500',
  C点: 'bg-emerald-500',
  中路: 'bg-amber-500',
  其他: 'bg-slate-500'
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

    <!-- 区域标签：单选，再点一次取消筛选 -->
    <div v-if="areaCounts.length > 1" class="mb-6 flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="rounded-full border px-3 py-1 text-xs transition"
        :class="
          activeArea === ''
            ? 'border-white/25 bg-white/10 text-valtext'
            : 'border-white/10 text-valmuted hover:border-white/20 hover:text-valtext'
        "
        @click="activeArea = ''"
      >
        全部 {{ list.length }}
      </button>
      <button
        v-for="a in areaCounts"
        :key="a.name"
        type="button"
        class="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition"
        :class="
          activeArea === a.name
            ? 'border-white/25 bg-white/10 text-valtext'
            : 'border-white/10 text-valmuted hover:border-white/20 hover:text-valtext'
        "
        @click="pick(a.name)"
      >
        <span
          class="h-1.5 w-1.5 rounded-full"
          :class="AREA_CLASS[a.name] || 'bg-slate-500'"
        ></span>
        {{ a.name }}
        <span class="opacity-60">{{ a.count }}</span>
      </button>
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
