<template>
  <div class="max-w-[1340px] mx-auto px-4 sm:px-6 py-8">
    <div class="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#d1d7dc]">
      <div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-[#1c1d1f]">Catálogo de cursos</h1>
        <p class="mt-1 text-sm text-[#6a6f73]">
          Formação prática com pré-visualização gratuita das duas primeiras aulas em cada curso.
        </p>
      </div>
      <a
        href="/catalogo-dondza.pdf"
        download="catalogo-dondza.pdf"
        class="px-4 py-2 text-xs sm:text-sm font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-[#f7f9fa]"
      >
        Descarregar catálogo em PDF
      </a>
    </div>

    <div class="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <!-- FILTROS LATERAIS -->
      <aside class="lg:col-span-3 space-y-5">
        <div>
          <label for="catalog-search" class="block text-xs font-bold uppercase text-[#6a6f73] mb-1.5">Pesquisa</label>
          <input
            id="catalog-search"
            v-model="localQuery"
            type="search"
            placeholder="Filtrar por nome ou norma"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white"
          />
        </div>

        <div>
          <span class="block text-xs font-bold uppercase text-[#6a6f73] mb-2">Categoria</span>
          <div class="space-y-1.5 text-sm">
            <label v-for="opt in categoryOptions" :key="opt.value" class="flex items-center gap-2 cursor-pointer">
              <input v-model="selectedCategory" type="radio" :value="opt.value" class="accent-[#a435f0]" />
              <span>{{ opt.label }}</span>
            </label>
          </div>
        </div>

        <div>
          <label for="catalog-sort" class="block text-xs font-bold uppercase text-[#6a6f73] mb-1.5">Ordenar por</label>
          <select id="catalog-sort" v-model="sortBy" class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white">
            <option value="order">Mais recomendados</option>
            <option value="priceAsc">Menor preço</option>
            <option value="rating">Melhor classificação</option>
          </select>
        </div>
      </aside>

      <!-- LISTAGEM -->
      <div class="lg:col-span-9">
        <div class="flex items-center justify-between mb-4 text-xs text-[#6a6f73] tabular-nums">
          <span>{{ filteredCourses.length }} cursos encontrados</span>
        </div>

        <div v-if="filteredCourses.length === 0" class="bg-[#f7f9fa] border border-[#d1d7dc] rounded-lg p-8 text-center">
          <p class="text-sm font-semibold text-[#1c1d1f]">Nenhum curso corresponde aos filtros seleccionados.</p>
          <button
            type="button"
            class="mt-3 px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer"
            @click="resetFilters"
          >
            Limpar filtros
          </button>
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          <CourseCard
            v-for="course in filteredCourses"
            :key="course.id"
            :course="course"
            :progress-percent="getCourseProgressPercent(course.id)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import CourseCard from '../components/CourseCard.vue';
import { useCatalogStore } from '../stores/catalog';
import { useLearningStore } from '../stores/learning';
import { computeCourseCompletionPercent } from '../utils/lmsLogic';

const route = useRoute();
const catalogStore = useCatalogStore();
const learningStore = useLearningStore();

const localQuery = ref(typeof route.query.q === 'string' ? route.query.q : '');
const selectedCategory = ref<'all' | 'operacoes' | 'negocios' | 'iso'>('all');
const sortBy = ref<'order' | 'priceAsc' | 'rating'>('order');

watch(
  () => route.query.q,
  (val) => {
    localQuery.value = typeof val === 'string' ? val : '';
  }
);

const categoryOptions = [
  { value: 'all' as const, label: 'Todas as áreas' },
  { value: 'operacoes' as const, label: 'Operações e Segurança' },
  { value: 'negocios' as const, label: 'Negócios e Pessoas' },
  { value: 'iso' as const, label: 'Normas ISO e Qualidade' }
];

const filteredCourses = computed(() => {
  const q = localQuery.value.trim().toLowerCase();
  const list = catalogStore.publishedCourses.filter((c) => {
    if (selectedCategory.value !== 'all' && c.category !== selectedCategory.value) return false;
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.subtitle.toLowerCase().includes(q) ||
      c.topics.some((t) => t.toLowerCase().includes(q))
    );
  });

  if (sortBy.value === 'priceAsc') {
    return [...list].sort((a, b) => a.priceMzn - b.priceMzn);
  }
  if (sortBy.value === 'rating') {
    return [...list].sort((a, b) => b.rating - a.rating);
  }
  return list;
});

function getCourseProgressPercent(courseId: string): number | undefined {
  if (!learningStore.hasActiveAccess(courseId)) return undefined;
  return computeCourseCompletionPercent(
    catalogStore.getLessonsForCourse(courseId),
    learningStore.progressByLesson
  );
}

function resetFilters() {
  localQuery.value = '';
  selectedCategory.value = 'all';
  sortBy.value = 'order';
}
</script>
