<template>
  <div class="max-w-[1340px] mx-auto px-4 sm:px-6 py-8 space-y-6">
    <header class="bg-white border border-[#d1d7dc] rounded-lg p-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-[#007981]">Painel do docente</span>
        <h1 class="text-2xl font-extrabold text-[#1c1d1f] mt-1">Os meus cursos atribuídos</h1>
        <p class="text-xs text-[#6a6f73] mt-1">
          Crie ou edite módulos, guias de estudo do Google Drive, aulas em vídeo, trabalhos de investigação final e acompanhe a avaliação dos estudantes.
        </p>
      </div>
      <div class="text-xs text-[#6a6f73] tabular-nums">
        Cursos atribuídos: <strong class="text-[#1c1d1f]">{{ assignedCourses.length }}</strong>
      </div>
    </header>

    <div v-if="assignedCourses.length === 0" class="bg-white border border-[#d1d7dc] rounded-lg p-8 text-center space-y-2">
      <p class="text-sm font-bold text-[#1c1d1f]">Ainda não tem cursos atribuídos.</p>
      <p class="text-xs text-[#6a6f73]">
        Solicite ao administrador a atribuição dos cursos da sua responsabilidade no painel de administração.
      </p>
    </div>

    <CurriculumEditor v-else :courses="assignedCourses" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import CurriculumEditor from '../components/CurriculumEditor.vue';
import { useAuthStore } from '../stores/auth';
import { useCatalogStore } from '../stores/catalog';

const authStore = useAuthStore();
const catalogStore = useCatalogStore();

const assignedCourses = computed(() => {
  if (authStore.isAdmin) return catalogStore.courses;
  const uid = authStore.firebaseUser?.uid;
  const assignedIds = authStore.profile?.assignedCourseIds || [];
  return catalogStore.courses.filter(
    (c) => assignedIds.includes(c.id) || (uid ? c.teacherIds?.includes(uid) : false)
  );
});
</script>
