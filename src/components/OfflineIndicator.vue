<template>
  <div
    v-if="!isOnline"
    role="status"
    aria-live="polite"
    class="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#b4690e] px-3.5 py-2 text-xs font-bold text-white shadow-lg"
  >
    <span class="h-2 w-2 rounded-full bg-white animate-pulse" />
    <span>Modo offline · A usar dados em cache</span>
  </div>
</template>

<script setup lang="ts">
import { useOnlineStatus } from '../composables/useOnlineStatus';

const isOnline = useOnlineStatus();
</script>
