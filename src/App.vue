<script setup>
import { ref, onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'

// 邮箱不在源码里以明文出现：运行时由两段编码拼装，减少被爬虫直接抓取。
const mailText = ref('')
const mailHref = ref('#')
onMounted(() => {
  const a = atob('MTcxMDkxNA==')
  const b = atob('cXEuY29t')
  const addr = `${a}@${b}`
  mailText.value = addr
  mailHref.value = `mailto:${addr}?subject=${encodeURIComponent('ValLineups 反馈')}`
})
</script>

<template>
  <div class="min-h-screen bg-valbg text-valtext">
    <AppHeader />
    <main class="mx-auto w-full max-w-content px-4 pb-8 pt-20 sm:px-6">
      <RouterView v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </main>
    <footer class="border-t border-white/5 px-4 py-6 sm:px-6">
      <div class="mx-auto flex max-w-content flex-col items-center gap-2">
        <p class="text-center text-[11px] leading-relaxed text-valmuted">
          本网站由「云澜寄晚」制作 · 点位整理自公开网络资料，如有侵权请联系删除
        </p>
        <a
          :href="mailHref"
          class="group inline-flex items-center gap-1.5 text-[11px] tracking-[0.04em] text-valmuted transition hover:text-valtext"
          style="font-variant-numeric: tabular-nums"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            class="opacity-70 transition group-hover:opacity-100"
          >
            <rect x="3" y="5" width="18" height="14" rx="2"></rect>
            <path d="M3.5 6.5l8.5 6 8.5-6"></path>
          </svg>
          <span class="decoration-white/40 underline-offset-4 group-hover:underline">{{ mailText }}</span>
        </a>
      </div>
    </footer>
  </div>
</template>
