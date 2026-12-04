<template>
  <div class="min-h-screen flex flex-col bg-white text-[#1c1d1f]">
    <AppHeader />

    <main class="flex-1">
      <RouterView />
    </main>

    <AppFooter />

    <OfflineIndicator />

    <div
      v-if="learningStore.toastMessage"
      role="status"
      aria-live="polite"
      class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#1c1d1f] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-md shadow-lg max-w-[90vw] text-center"
    >
      {{ learningStore.toastMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import AppFooter from './components/AppFooter.vue';
import AppHeader from './components/AppHeader.vue';
import OfflineIndicator from './components/OfflineIndicator.vue';
import { useLearningStore } from './stores/learning';

const learningStore = useLearningStore();
</script>
