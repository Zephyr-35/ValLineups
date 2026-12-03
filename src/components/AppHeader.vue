<script setup>
import { updatedAt } from '../data'

function fmt(iso) {
  if (!iso) return ''
  // 2026-12-02T09:30:00+08:00 -> 2026-12-02 09:30
  return iso.replace('T', ' ').slice(0, 16)
}
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-30 border-b border-white/5 bg-valbg/85 backdrop-blur"
  >
    <div
      class="mx-auto flex h-[68px] w-full max-w-content flex-col justify-center gap-[3px] px-4 sm:h-14 sm:flex-row sm:items-center sm:justify-between sm:gap-0 sm:px-6"
    >
      <div class="flex items-baseline gap-2">
        <span
          class="text-[15px] font-bold tracking-[0.25em] text-valtext"
          >VALORANT</span
        >
        <span class="text-[15px] font-light tracking-[0.3em] text-valaccent"
          >LINEUPS</span
        >
      </div>
      <div
        v-if="updatedAt"
        class="header-update text-valmuted sm:hidden"
      >
        最后更新 {{ fmt(updatedAt) }}
      </div>
      <div v-if="updatedAt" class="hidden text-xs text-valmuted sm:block">
        最后更新 {{ fmt(updatedAt) }}
      </div>
    </div>
  </header>
</template>
