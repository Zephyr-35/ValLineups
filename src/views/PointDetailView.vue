<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import ImageBlock from '../components/ImageBlock.vue'
import Lightbox from '../components/Lightbox.vue'
import PointNote from '../components/PointNote.vue'
import AppFooter from '../components/AppFooter.vue'
import { areaRgb } from '../config/areas'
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
const secondaryBlocks = [
  { title: '效果图', key: 'effectImage', noteKey: '' },
  { title: '站位图', key: 'stanceImage', noteKey: 'stanceNote' }
]

// 瞄点图可能一张点位挂多张：统一按顺序竖排，不并排
const aimImages = computed(() => {
  const p = point.value
  if (!p) return []
  if (Array.isArray(p.aimImages) && p.aimImages.length) return p.aimImages.filter(Boolean)
  return p.aimImage ? [p.aimImage] : []
})

// 只有非空图片进入灯箱轮播
const images = computed(() => {
  const p = point.value
  if (!p) return []
  const list = secondaryBlocks
    .filter((b) => p[b.key])
    .map((b) => ({ title: b.title, src: p[b.key] }))
  for (const src of aimImages.value) list.push({ title: '瞄点图', src })
  return list
})

const lbIndex = ref(0)
const lbOpen = ref(false)

function openSrc(src) {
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

// 区域色统一取自 src/config/areas.js，和列表页筛选卡是同一份色值。
// 标签仍是「淡底 + 同色文字 + 细描边」的轻量做法，不用实色块压住标题。
const areaRgbVal = computed(() => areaRgb(point.value?.area))
const areaTagStyle = computed(() => ({
  background: `rgba(${areaRgbVal.value},0.12)`,
  color: `rgb(${areaRgbVal.value})`,
  boxShadow: `inset 0 0 0 1px rgba(${areaRgbVal.value},0.28)`
}))
// 备注卡左侧竖条
const areaBarStyle = computed(() => ({
  background: `rgba(${areaRgbVal.value},0.85)`
}))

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
  <div class="modal-overlay fixed inset-x-0 bottom-0 top-[69px] z-40 flex flex-col bg-valbg sm:top-[57px]">
    <!-- 常驻操作条：返回列表 / 当前点位 / 上一个·下一个 -->
    <div class="relative shrink-0 bg-valbg">
      <div class="mx-auto flex h-12 w-full max-w-content items-center gap-2 px-3 sm:h-14 sm:gap-3 sm:px-6">
        <button
          type="button"
          class="group -ml-1 flex shrink-0 items-center gap-1.5 rounded-full text-valmuted transition hover:text-valtext"
          aria-label="返回列表"
          @click="backToList"
        >
          <span
            class="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 sm:h-8 sm:w-8 transition group-hover:bg-white/10"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5"></path>
              <path d="M12 5l-7 7 7 7"></path>
            </svg>
          </span>
          <span class="hidden text-[12px] sm:inline">返回列表</span>
        </button>

        <div class="flex min-w-0 flex-1 items-baseline justify-center gap-2">
          <span class="truncate text-[12px] tracking-wide text-valmuted">
            {{ agent?.name }} · {{ map?.name }}
          </span>
          <span v-if="position" class="shrink-0 text-[11px] tabular-nums text-valmuted"
            >{{ position }}</span
          >
        </div>

        <div class="ml-1 flex shrink-0 items-center gap-2 border-l border-white/10 pl-2">
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 sm:h-8 sm:w-8 text-valmuted transition hover:bg-white/10 hover:text-valaccent2 disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-white/5 disabled:hover:text-valmuted"
            aria-label="上一条"
            :disabled="!prevPoint"
            @click="goPoint(prevPoint)"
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
          </button>
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 sm:h-8 sm:w-8 text-valmuted transition hover:bg-white/10 hover:text-valaccent2 disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-white/5 disabled:hover:text-valmuted"
            aria-label="下一条"
            :disabled="!nextPoint"
            @click="goPoint(nextPoint)"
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
              <path d="M9 6l6 6-6 6"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div ref="scroller" class="sheet-scroll sheet-in min-h-0 flex-1 overflow-y-auto">
      <div
        :key="point?.id || 'empty'"
        class="point-fade mx-auto w-full max-w-content px-3 pb-8 pt-3 sm:px-6 sm:pb-10 sm:pt-5"
      >
        <template v-if="point">
          <header class="mb-3 sm:mb-5">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-[15px] font-bold leading-tight text-valtext sm:text-2xl">
                {{ point.name }}
              </h1>
              <span
                v-if="point.area"
                class="rounded-full px-1.5 py-0.5 text-[9px] font-medium sm:px-2 sm:text-[11px]"
                :style="areaTagStyle"
                >{{ point.area }}</span
              >
            </div>
            <p v-if="point.skill" class="mt-1 text-[11px] text-valmuted sm:text-sm">
              技能：{{ point.skill }}
            </p>
          </header>

          <!-- 图片区块：效果图与站位图并排，瞄点图独占整行；说明贴在图片内的浮层上 -->
          <div class="space-y-3 sm:space-y-4">
            <div class="grid grid-cols-2 items-start gap-2.5 sm:gap-4">
              <div v-for="b in secondaryBlocks" :key="b.key">
                <div class="mb-1 flex items-baseline gap-2 text-[10px] text-valmuted sm:mb-1.5 sm:text-sm">
                  <span>{{ b.title }}</span>
                </div>
                <div class="relative">
                  <ImageBlock
                    :src="point[b.key]"
                    :alt="b.title"
                    :placeholder-text="`暂无${b.title}`"
                    aspect="aspect-video"
                    :clickable="!!point[b.key]"
                    @click="openSrc(point[b.key])"
                  />
                  <PointNote :text="noteOf(b)" variant="pill" />
                </div>
              </div>
            </div>

            <div>
              <div class="mb-1 flex items-baseline gap-2 text-[10px] text-valmuted sm:mb-1.5 sm:text-sm">
                <span>瞄点图</span>
                <span
                  v-if="aimImages.length"
                  class="text-[9px] text-valmuted opacity-70 sm:text-[11px]"
                  >点击可放大查看</span
                >
              </div>
              <!-- 瞄点图可以有多张：一张一行竖排，不并排 -->
              <div class="space-y-2.5 sm:space-y-3">
                <div v-for="(src, i) in aimImages" :key="i" class="relative">
                  <ImageBlock
                    :src="src"
                    :alt="`瞄点图 ${i + 1}`"
                    placeholder-text="暂无瞄点图"
                    aspect="aspect-video"
                    :fit="i === 0 ? 'cover' : 'contain'"
                    :clickable="true"
                    @click="openSrc(src)"
                  />
                  <PointNote v-if="i === 0" :text="point.aimNote || ''" variant="pill" />
                </div>
                <div v-if="!aimImages.length">
                  <ImageBlock
                    :src="''"
                    alt="瞄点图"
                    placeholder-text="暂无瞄点图"
                    aspect="aspect-video"
                    :clickable="false"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- 备注：整条点位的补充，不属于某一张图 -->
          <div v-if="point.note" class="mt-4 sm:mt-6">
            <section
              class="relative overflow-hidden rounded-lg border border-white/8 bg-valcard py-3 pl-4 pr-3 sm:py-4 sm:pl-5 sm:pr-4"
            >
              <span class="absolute inset-y-0 left-0 w-[3px]" :style="areaBarStyle"></span>
              <h3 class="mb-1.5 text-[11px] uppercase tracking-[0.18em] text-valmuted">备注</h3>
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

      <!-- 站点页脚：与主站同一组件，滚到内容末尾才出现 -->
      <AppFooter />
    </div>

    <Lightbox
      v-if="lbOpen && images.length"
      :images="images"
      v-model="lbIndex"
      @close="lbOpen = false"
    />
  </div>
</template>