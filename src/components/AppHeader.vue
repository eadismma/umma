<template>
  <header class="sticky top-0 z-40 bg-white border-b border-[#d1d7dc] shadow-xs">

    <div class="max-w-[1400px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap md:flex-nowrap items-center gap-3 md:gap-6">
      <RouterLink to="/" class="flex items-center gap-2.5 shrink-0 no-underline" aria-label="Dondza Educacional">
        <img
          :src="DONDZA_LOGO_URL"
          alt="Dondza Educacional"
          referrerpolicy="no-referrer"
          class="h-9 sm:h-10 w-auto object-contain"
        />
        <span class="font-extrabold text-base sm:text-lg text-[#1c1d1f] leading-tight whitespace-nowrap">
          Dondza
          <span class="block text-[10px] font-semibold text-[#0097a1] tracking-[0.12em] uppercase">Educacional</span>
        </span>
      </RouterLink>

      <form
        class="order-4 md:order-2 w-full md:flex-1 flex items-center border border-[#1c1d1f] rounded-full bg-[#f7f9fa] pl-4 pr-1 py-0.5 min-w-0"
        role="search"
        @submit.prevent="onSearch"
      >
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Pesquisar cursos: ISO 9001, HST, Recursos Humanos"
          aria-label="Pesquisar cursos"
          class="flex-1 min-w-0 bg-transparent text-sm text-[#1c1d1f] outline-none py-1.5"
        />
        <button
          type="submit"
          aria-label="Pesquisar"
          class="w-8 h-8 rounded-full bg-[#1c1d1f] text-white flex items-center justify-center shrink-0 hover:bg-[#a435f0] transition-colors cursor-pointer"
        >
          <Search class="w-4 h-4" />
        </button>
      </form>

      <nav class="order-2 md:order-3 ml-auto flex items-center gap-2 sm:gap-4 shrink-0">
        <RouterLink
          to="/catalogo"
          class="hidden lg:inline-block text-sm font-medium text-[#1c1d1f] hover:text-[#a435f0] whitespace-nowrap"
        >
          Catálogo
        </RouterLink>

        <RouterLink
          to="/painel"
          class="text-xs sm:text-sm font-semibold text-[#1c1d1f] hover:text-[#a435f0] whitespace-nowrap px-2 py-1.5"
        >
          Os meus cursos
        </RouterLink>

        <RouterLink
          v-if="authStore.isTeacher && !authStore.isAdmin"
          to="/professor"
          class="text-xs sm:text-sm font-semibold text-[#007981] hover:text-[#0097a1] whitespace-nowrap px-1.5 py-1.5"
        >
          Docente
        </RouterLink>

        <RouterLink
          v-if="authStore.isAdmin"
          to="/admin?aba=cursos"
          class="text-xs sm:text-sm font-bold text-[#a435f0] hover:text-[#8710d8] whitespace-nowrap px-1.5 py-1.5"
        >
          Administração
        </RouterLink>

        <template v-if="!authStore.isSignedIn">
          <RouterLink
            to="/entrar"
            class="px-3 py-2 text-xs sm:text-sm font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-[#f7f9fa] whitespace-nowrap"
          >
            Entrar
          </RouterLink>
          <RouterLink
            to="/entrar?modo=registar"
            class="hidden sm:inline-flex px-3.5 py-2 text-xs sm:text-sm font-bold bg-[#1c1d1f] text-white rounded-md hover:bg-black whitespace-nowrap"
          >
            Criar conta
          </RouterLink>
        </template>

        <div v-else class="relative" ref="menuRef">
          <button
            type="button"
            class="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-[#d1d7dc] hover:bg-[#f7f9fa] text-left cursor-pointer"
            :aria-expanded="menuOpen"
            aria-label="Menu do perfil"
            @click="menuOpen = !menuOpen"
          >
            <span class="w-7 h-7 rounded-full bg-[#1c1d1f] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {{ initials }}
            </span>
            <span class="hidden sm:block text-xs leading-tight max-w-[130px] truncate">
              <span class="block font-bold text-[#1c1d1f] truncate">{{ authStore.displayName }}</span>
              <span class="block text-[11px] text-[#6a6f73] tabular-nums">
                {{ authStore.profile?.studentNumber || statusLabel }}
              </span>
            </span>
            <ChevronDown class="w-3.5 h-3.5 text-[#6a6f73]" />
          </button>

          <div
            v-if="menuOpen"
            class="absolute right-0 mt-2 w-64 bg-white border border-[#d1d7dc] rounded-lg shadow-lg py-2 z-50"
          >
            <div class="px-4 py-2 border-b border-[#d1d7dc]">
              <p class="text-sm font-bold text-[#1c1d1f] truncate">{{ authStore.displayName }}</p>
              <p class="text-xs text-[#6a6f73] truncate">{{ authStore.profile?.email || authStore.firebaseUser?.email }}</p>
              <p v-if="authStore.profile?.studentNumber" class="text-xs font-semibold text-[#007981] mt-0.5 tabular-nums">
                {{ authStore.profile.studentNumber }}
              </p>
              <p v-else class="text-xs text-[#b4690e] mt-0.5">{{ statusLabel }}</p>
            </div>

            <RouterLink
              to="/painel"
              class="flex items-center gap-2 px-4 py-2 text-sm text-[#1c1d1f] hover:bg-[#f7f9fa]"
              @click="menuOpen = false"
            >
              <BookOpen class="w-4 h-4 text-[#6a6f73]" />
              <span>Os meus cursos</span>
            </RouterLink>

            <RouterLink
              v-if="authStore.isTeacher || authStore.isAdmin"
              to="/professor"
              class="flex items-center gap-2 px-4 py-2 text-sm text-[#1c1d1f] hover:bg-[#f7f9fa]"
              @click="menuOpen = false"
            >
              <GraduationCap class="w-4 h-4 text-[#007981]" />
              <span>Painel do professor</span>
            </RouterLink>

            <RouterLink
              v-if="authStore.isAdmin"
              to="/admin?aba=cursos"
              class="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#1c1d1f] hover:bg-[#f7f9fa]"
              @click="menuOpen = false"
            >
              <Shield class="w-4 h-4 text-[#a435f0]" />
              <span>Criar ou editar cursos</span>
            </RouterLink>

            <RouterLink
              v-if="authStore.isAdmin"
              to="/admin"
              class="flex items-center gap-2 px-4 py-2 text-sm text-[#1c1d1f] hover:bg-[#f7f9fa]"
              @click="menuOpen = false"
            >
              <Shield class="w-4 h-4 text-[#6a6f73]" />
              <span>Painel do administrador</span>
            </RouterLink>

            <RouterLink
              to="/catalogo"
              class="flex items-center gap-2 px-4 py-2 text-sm text-[#1c1d1f] hover:bg-[#f7f9fa]"
              @click="menuOpen = false"
            >
              <LayoutGrid class="w-4 h-4 text-[#6a6f73]" />
              <span>Catálogo de cursos</span>
            </RouterLink>

            <div class="border-t border-[#d1d7dc] mt-1 pt-1">
              <button
                type="button"
                class="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#b32d0f] hover:bg-[#f7f9fa] text-left cursor-pointer"
                @click="handleLogout"
              >
                <LogOut class="w-4 h-4" />
                <span>Terminar sessão</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
    </div>

    <nav class="border-t border-[#d1d7dc] bg-white" aria-label="Categorias de cursos">
      <div class="max-w-[1400px] mx-auto px-3 sm:px-5 flex items-center gap-1 overflow-x-auto no-scrollbar">
        <RouterLink
          to="/catalogo"
          class="text-xs sm:text-[13px] py-2.5 px-3 whitespace-nowrap border-b-2 transition-colors"
          :class="route.path === '/catalogo' ? 'text-[#a435f0] border-[#a435f0] font-semibold' : 'text-[#1c1d1f] border-transparent hover:text-[#a435f0]'"
        >
          Todos
        </RouterLink>
        <RouterLink
          v-for="item in quickCourses"
          :key="item.id"
          :to="`/curso/${item.slug}`"
          class="text-xs sm:text-[13px] py-2.5 px-3 whitespace-nowrap border-b-2 transition-colors"
          :class="route.params.slug === item.slug ? 'text-[#a435f0] border-[#a435f0] font-semibold' : 'text-[#1c1d1f] border-transparent hover:text-[#a435f0]'"
        >
          {{ item.label }}
        </RouterLink>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { BookOpen, ChevronDown, GraduationCap, LayoutGrid, LogOut, Search, Shield } from 'lucide-vue-next';
import { DONDZA_LOGO_URL } from '../data/seedCatalog';
import { useAuthStore } from '../stores/auth';
import { useCatalogStore } from '../stores/catalog';

const authStore = useAuthStore();
const catalogStore = useCatalogStore();
const route = useRoute();
const router = useRouter();

const searchQuery = ref(typeof route.query.q === 'string' ? route.query.q : '');
const menuOpen = ref(false);
const menuRef = ref<HTMLElement | null>(null);

const SHORT_COURSE_LABELS: Record<string, string> = {
  hst: 'HST',
  grh: 'Gestão de Recursos Humanos',
  iso9001: 'ISO 9001',
  iso14001: 'ISO 14001',
  iso45001: 'ISO 45001',
  iso19011: 'ISO 19011'
};

const quickCourses = computed(() =>
  catalogStore.publishedCourses.map((c) => ({
    id: c.id,
    slug: c.slug,
    label: SHORT_COURSE_LABELS[c.id] || c.title
  }))
);

const initials = computed(() => {
  const parts = authStore.displayName.trim().split(/\s+/);
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'D';
});

const statusLabel = computed(() => {
  if (authStore.isAdmin) return 'Administrador';
  if (authStore.isTeacher) return 'Professor';
  if (authStore.isPending) return 'Conta pendente';
  if (authStore.isRejected) return 'Conta recusada';
  if (authStore.isSuspended) return 'Conta suspensa';
  return 'Estudante';
});

function onSearch() {
  const q = searchQuery.value.trim();
  router.push(q ? { path: '/catalogo', query: { q } } : { path: '/catalogo' });
}

async function handleLogout() {
  menuOpen.value = false;
  await authStore.logout();
  router.push('/');
}

function onClickOutside(event: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(event.target as Node)) {
    menuOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', onClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', onClickOutside);
});
</script>
