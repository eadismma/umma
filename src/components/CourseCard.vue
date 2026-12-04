<template>
  <article class="bg-white flex flex-col gap-1.5 min-w-0 group">
    <RouterLink
      :to="`/curso/${course.slug}`"
      class="relative aspect-video w-full overflow-hidden border border-[#d1d7dc] bg-[#f7f9fa] block"
    >
      <img
        v-if="!imgError && course.imageUrl"
        :src="course.imageUrl"
        :alt="course.title"
        loading="lazy"
        referrerpolicy="no-referrer"
        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        @error="imgError = true"
      />
      <div
        v-else
        class="w-full h-full bg-gradient-to-br from-[#1c1d1f] to-[#007981] text-white p-4 flex flex-col justify-end"
      >
        <span class="text-xs font-semibold text-[#d1d7dc]">Dondza Educacional</span>
        <span class="text-sm font-bold leading-snug line-clamp-2">{{ course.title }}</span>
      </div>
    </RouterLink>

    <h3 class="text-sm sm:text-[15px] font-bold leading-snug text-[#1c1d1f] line-clamp-2 min-h-[2.6em] mt-1">
      <RouterLink :to="`/curso/${course.slug}`" class="hover:text-[#a435f0] transition-colors">
        {{ course.title }}
      </RouterLink>
    </h3>

    <p class="text-xs text-[#6a6f73] truncate">
      Dondza Educacional · {{ modulesCount }} módulos · {{ course.durationHours }}h
    </p>

    <div class="flex items-center gap-1.5 text-xs tabular-nums">
      <span class="font-bold text-[#b4690e]">{{ course.rating.toFixed(1) }}</span>
      <span class="flex items-center text-[#e59819]" aria-label="Classificação">
        <Star class="w-3.5 h-3.5 fill-current" />
        <Star class="w-3.5 h-3.5 fill-current" />
        <Star class="w-3.5 h-3.5 fill-current" />
        <Star class="w-3.5 h-3.5 fill-current" />
        <Star class="w-3.5 h-3.5" />
      </span>
      <span class="text-[#6a6f73]">({{ course.reviewsCount }})</span>
    </div>

    <div v-if="typeof progressPercent === 'number'" class="mt-1">
      <div class="flex justify-between text-[11px] font-semibold text-[#1e6055] mb-1 tabular-nums">
        <span>Progresso</span>
        <span>{{ progressPercent }}%</span>
      </div>
      <div class="w-full h-1.5 bg-[#d1d7dc] rounded-full overflow-hidden">
        <div class="h-full bg-[#0097a1]" :style="{ width: `${progressPercent}%` }" />
      </div>
    </div>

    <div class="flex items-baseline justify-between gap-2 mt-0.5">
      <strong class="text-base font-extrabold text-[#1c1d1f] tabular-nums">{{ formatPrice(course.priceMzn) }}</strong>
      <span v-if="course.badge" class="text-[11px] font-bold text-[#3d3c0a] bg-[#eceb98] px-2 py-0.5 rounded">
        {{ course.badge }}
      </span>
    </div>

    <div class="mt-2">
      <RouterLink
        :to="`/curso/${course.slug}`"
        class="w-full inline-flex items-center justify-center px-3 py-2 text-xs font-bold border border-[#1c1d1f] bg-[#1c1d1f] text-white rounded-md hover:bg-black transition-colors"
      >
        {{ typeof progressPercent === 'number' ? 'Continuar curso' : 'Ver curso' }}
      </RouterLink>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Star } from 'lucide-vue-next';
import { useCatalogStore } from '../stores/catalog';
import type { Course } from '../types/lms';

const props = defineProps<{
  course: Course;
  progressPercent?: number;
}>();

const catalogStore = useCatalogStore();
const imgError = ref(false);

const modulesCount = computed(() => catalogStore.getModulesForCourse(props.course.id).length || 10);

function formatPrice(val: number): string {
  return `${val.toLocaleString('pt-MZ')} MZN`;
}
</script>
