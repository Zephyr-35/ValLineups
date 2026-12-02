<script setup>
import { RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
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
      <p class="mx-auto max-w-content text-center text-[11px] leading-relaxed text-valmuted">
        本网站由「云澜寄晚」制作 · 点位整理自公开网络资料，如有侵权请联系删除
      </p>
    </footer>
  </div>
</template>
