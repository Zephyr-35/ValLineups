<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import ImageBlock from '../components/ImageBlock.vue'
import Lightbox from '../components/Lightbox.vue'
import PointNote from '../components/PointNote.vue'
import { mapById, agentById, pointById, pointsByMapAgent } from '../data'

const props = defineProps({
  mapId: { type: String, required: true },
  agentId: { type: String, required: true },
  pointId: { type: String, required: true }
})

const router = useRouter()
const map = computed(() => mapById(props.mapId))
const agent = computed(() => agentById(props.agentId))
const point = computed(() => pointById(props.pointId))

// 同一英雄同一地图的点位序列，用来做「上一个 / 下一个」和序号
const siblings = computed(() => pointsByMapAgent(props.mapId, props.agentId))
const index = computed(() => siblings.value.findIndex((p) => p.id === props.pointId))
const position = computed(() =>
  index.value >= 0 ? `${index.value + 1} / ${siblings.value.length}` : ''
)
const prevPoint = computed(() => (index.value > 0 ? siblings.value[index.value - 1] : null))
const nextPoint = computed(() =>
  index.value >= 0 && index.value < siblings.value.length - 1
    ? siblings.value[index.value + 1]
    : null
)

function goPoint(p) {
  if (!p) return
  // 用 replace 而不是 push：在浮层里切换不会在历史里堆一串点位记录，
  // 这样关浮层时一次 back 就能准确回到列表
  router.replace({
    name: 'point',
    params: { mapId: props.mapId, agentId: props.agentId, pointId: p.id }
  })
}

const listPath = computed(() => `/${props.mapId}/${props.agentId}`)

// 上一页就是列表时回退（保住滚动位置）；深链接直接进来时改为跳到列表
function backToList() {
  const s = window.history.state
  if (s && typeof s.back === 'string' && s.back === listPath.value) router.back()
  else router.push({ name: 'points', params: { mapId: props.mapId, agentId: props.agentId } })
}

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
  return blocks.filter((b) => p[b.key]).map((b) => ({ title: b.title, src: p[b.key] }))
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

// 浮层打开时锁住底页滚动，关掉后恢复，列表看起来完全没动过
const scroller = ref(null)
let originalOverflow = ''
onMounted(() => {
  originalOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.body.style.overflow = originalOverflow
  window.removeEventListener('keydown', onKey)
})

// 换点位时回顶部、关灯箱
watch(
  () => props.pointId,
  () => {
    lbOpen.value = false
    lbIndex.value = 0
    if (scroller.value) scroller.value.scrollTop = 0
  }
)

function onKey(e) {
  if (e.key === 'Escape') {
    if (lbOpen.value) return
    e.preventDefault()
    backToList()
  } else if (e.key === 'ArrowLeft' && !lbOpen.value) {
    goPoint(prevPoint.value)
  } else if (e.key === 'ArrowRight' && !lbOpen.value) {
    goPoint(nextPoint.value)
  }
}
</script>

<template>
  <div class="modal-overlay fixed inset-0 z-40 flex flex-col bg-valbg">
    <!-- 常驻操作条：返回列表 / 当前点位 / 上一个·下一个 -->
    <div class="shrink-0 border-b border-white/8 bg-[rgba(15,25,35,0.72)] backdrop-blur">
      <div class="mx-auto flex h-14 w-full max-w-content items-center gap-2 px-3 sm:gap-3 sm:px-6">
        <button
          type="button"
          class="-ml-1 flex shrink-0 items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-[13px] text-valtext transition hover:border-white/25 hover:bg-white/10"
          @click="backToList"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6"></path>
          </svg>
          <span>返回列表</span>
        </button>

        <div class="min-w-0 flex-1">
          <div class="truncate text-[13px] font-semibold leading-tight text-valtext">
            {{ point?.name }}
          </div>
          <div class="truncate text-[11px] leading-tight text-valmuted">
            {{ agent?.name }} · {{ map?.name
            }}<template v-if="position"> · {{ position }}</template>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <button
            type="button"
            class="flex h-8 items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 text-[12px] text-valmuted transition hover:border-white/25 hover:text-valtext disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/10 disabled:hover:text-valmuted"
            :disabled="!prevPoint"
            @click="goPoint(prevPoint)"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6"></path>
            </svg>
            <span class="hidden sm:inline">上一条</span>
          </button>
          <button
            type="button"
            class="flex h-8 items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 text-[12px] text-valmuted transition hover:border-white/25 hover:text-valtext disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/10 disabled:hover:text-valmuted"
            :disabled="!nextPoint"
            @click="goPoint(nextPoint)"
          >
            <span class="hidden sm:inline">下一条</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M9 6l6 6-6 6"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div ref="scroller" class="sheet-scroll min-h-0 flex-1 overflow-y-auto">
      <div class="mx-auto w-full max-w-content px-4 pb-14 pt-5 sm:px-6">
        <template v-if="point">
          <header class="mb-5">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-xl font-bold text-valtext">{{ point.name }}</h1>
              <span
                v-if="point.area"
                class="rounded px-2 py-0.5 text-[11px] font-medium text-white"
                :class="{
                  'bg-valaccent': point.area === 'A点',
                  'bg-sky-500': point.area === 'B点',
                  'bg-emerald-500': point.area === 'C点',
                  'bg-amber-500': point.area === '中路',
                  'bg-slate-500': point.area === '其他'
                }"
                >{{ point.area }}</span
              >
            </div>
            <p v-if="point.skill" class="mt-1 text-sm text-valmuted">
              技能：{{ point.skill }}
            </p>
          </header>

          <!-- 图片区块：效果图与站位图并排，瞄点图独占整行；说明贴在图片内的浮层上 -->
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
      </div>
    </div>

    <Lightbox
      v-if="lbOpen && images.length"
      :images="images"
      v-model="lbIndex"
      @close="lbOpen = false"
    />
  </div>
</template>