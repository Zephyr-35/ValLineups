<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ImageBlock from '../components/ImageBlock.vue'
import Lightbox from '../components/Lightbox.vue'
import { mapById, agentById, pointById } from '../data'

const props = defineProps({
  mapId: { type: String, required: true },
  agentId: { type: String, required: true },
  pointId: { type: String, required: true }
})

const map = computed(() => mapById(props.mapId))
const agent = computed(() => agentById(props.agentId))
const point = computed(() => pointById(props.pointId))

const blocks = [
  { title: '效果图', key: 'effectImage' },
  { title: '站位图', key: 'stanceImage' },
  { title: '瞄点图', key: 'aimImage' }
]

const aimBlock = blocks[2]
const secondaryBlocks = blocks.slice(0, 2)

// 只有非空图片进入灯箱轮播
const images = computed(() => {
  const p = point.value
  if (!p) return []
  return blocks
    .filter((b) => p[b.key])
    .map((b) => ({ title: b.title, src: p[b.key] }))
})

const lbIndex = ref(0)
const lbOpen = ref(false)

function openBlock(block) {
  const src = point.value?.[block.key]
  const i = images.value.findIndex((x) => x.src === src)
  if (i >= 0) {
    lbIndex.value = i
    lbOpen.value = true
  }
}

const notes = computed(() => {
  const p = point.value
  if (!p) return []
  return [
    { title: '站位说明', value: p.stanceNote },
    { title: '瞄点说明', value: p.aimNote },
    { title: '备注', value: p.note }
  ]
})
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
      <RouterLink
        :to="`/${mapId}/${agentId}`"
        class="hover:text-valtext"
        >{{ agent?.name }}</RouterLink
      >
      <span>›</span>
      <span class="truncate text-valtext">{{ point?.name }}</span>
    </nav>

    <template v-if="point">
      <header class="mb-5">
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-xl font-bold text-valtext">{{ point.name }}</h1>
          <span
            v-if="point.side"
            class="rounded px-2 py-0.5 text-[11px] font-medium text-white"
            :class="point.side === '进攻' ? 'bg-valaccent' : 'bg-sky-500'"
            >{{ point.side }}</span
          >
        </div>
        <p v-if="point.skill" class="mt-1 text-sm text-valmuted">
          技能：{{ point.skill }}
        </p>
      </header>

      <!-- 图片区块：效果图与站位图并排，瞄点图独占整行 -->
      <div class="space-y-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="b in secondaryBlocks" :key="b.key">
            <div class="mb-1.5 text-sm text-valmuted">{{ b.title }}</div>
            <ImageBlock
              :src="point[b.key]"
              :alt="b.title"
              :placeholder-text="`暂无${b.title}`"
              aspect="aspect-video"
              :clickable="!!point[b.key]"
              @click="openBlock(b)"
            />
          </div>
        </div>

        <div>
          <div class="mb-1.5 flex items-baseline gap-2">
            <span class="text-sm text-valmuted">{{ aimBlock.title }}</span>
            <span
              v-if="point[aimBlock.key]"
              class="text-[11px] text-valmuted opacity-70"
              >点击可放大查看</span
            >
          </div>
          <ImageBlock
            :src="point[aimBlock.key]"
            :alt="aimBlock.title"
            :placeholder-text="`暂无${aimBlock.title}`"
            aspect="aspect-video"
            :clickable="!!point[aimBlock.key]"
            @click="openBlock(aimBlock)"
          />
        </div>
      </div>

      <!-- 文字说明区 -->
      <div class="mt-6 space-y-3">
        <section
          v-for="n in notes"
          :key="n.title"
          class="rounded-lg bg-valcard p-4"
        >
          <h3 class="mb-1 text-xs tracking-wider text-valmuted">
            {{ n.title }}
          </h3>
          <p class="whitespace-pre-wrap text-sm leading-relaxed text-valtext">
            {{ n.value || '—' }}
          </p>
        </section>
      </div>
    </template>

    <div v-else class="rounded-lg bg-valcard p-10 text-center text-valmuted">
      未找到该点位
    </div>

    <Lightbox
      v-if="lbOpen && images.length"
      :images="images"
      v-model="lbIndex"
      @close="lbOpen = false"
    />
  </div>
</template>
