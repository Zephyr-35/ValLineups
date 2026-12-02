<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ImageBlock from '../components/ImageBlock.vue'
import Lightbox from '../components/Lightbox.vue'
import PointNote from '../components/PointNote.vue'
import { mapById, agentById, pointById } from '../data'

const props = defineProps({
  mapId: { type: String, required: true },
  agentId: { type: String, required: true },
  pointId: { type: String, required: true }
})

const map = computed(() => mapById(props.mapId))
const agent = computed(() => agentById(props.agentId))
const point = computed(() => pointById(props.pointId))

// 每张图自带一条说明：效果图没有，站位图贴站位说明，瞄点图贴瞄点说明
const blocks = [
  { title: '效果图', key: 'effectImage', noteKey: '' },
  { title: '站位图', key: 'stanceImage', noteKey: 'stanceNote' },
  { title: '瞄点图', key: 'aimImage', noteKey: 'aimNote' }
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

function noteOf(block) {
  const p = point.value
  return block.noteKey && p ? p[block.noteKey] || '' : ''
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

      <!-- 图片区块：效果图与站位图并排，瞄点图独占整行；说明贴在图片内的浮层上，不占布局高度 -->
      <div class="space-y-4">
        <div class="grid items-start gap-4 sm:grid-cols-2">
          <div v-for="b in secondaryBlocks" :key="b.key">
            <div class="mb-1.5 flex items-baseline gap-2 text-sm text-valmuted">
              <span>{{ b.title }}</span>
            </div>
            <div class="relative">
              <ImageBlock
                :src="point[b.key]"
                :alt="b.title"
                :placeholder-text="`暂无${b.title}`"
                aspect="aspect-video"
                :clickable="!!point[b.key]"
                @click="openBlock(b)"
              />
              <PointNote :text="noteOf(b)" variant="pill" />
            </div>
          </div>
        </div>

        <div>
          <div class="mb-1.5 flex items-baseline gap-2 text-sm text-valmuted">
            <span>{{ aimBlock.title }}</span>
            <span
              v-if="point[aimBlock.key]"
              class="text-[11px] text-valmuted opacity-70"
              >点击可放大查看</span
            >
          </div>
          <div class="relative">
            <ImageBlock
              :src="point[aimBlock.key]"
              :alt="aimBlock.title"
              :placeholder-text="`暂无${aimBlock.title}`"
              aspect="aspect-video"
              :clickable="!!point[aimBlock.key]"
              @click="openBlock(aimBlock)"
            />
            <PointNote :text="noteOf(aimBlock)" variant="pill" />
          </div>
        </div>
      </div>

      <!-- 备注：整条点位的补充，不属于某一张图 -->
      <div v-if="point.note" class="mt-6">
        <section class="rounded-lg bg-valcard p-4">
          <h3 class="mb-1 text-xs tracking-wider text-valmuted">备注</h3>
          <p class="whitespace-pre-wrap text-sm leading-relaxed text-valtext">
            {{ point.note }}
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
