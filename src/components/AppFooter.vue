<template>
  <footer class="bg-[#1c1d1f] text-[#d1d7dc] text-sm mt-auto">
    <div class="max-w-[1340px] mx-auto px-5 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      <div>
        <div class="flex items-center gap-2.5 mb-3">
          <img
            :src="DONDZA_LOGO_URL"
            alt="Dondza Educacional"
            referrerpolicy="no-referrer"
            class="h-9 w-auto"
          />
          <strong class="text-white text-base">Dondza Educacional</strong>
        </div>
        <p class="text-xs leading-relaxed text-[#d1d7dc]">
          Educação profissional à distância em Moçambique: cursos práticos, acessíveis e com certificado incluído.
        </p>
      </div>

      <div>
        <h5 class="text-white font-bold text-sm mb-3">Navegação</h5>
        <ul class="space-y-2 text-xs">
          <li><RouterLink to="/" class="hover:text-white hover:underline">Início</RouterLink></li>
          <li><RouterLink to="/catalogo" class="hover:text-white hover:underline">Catálogo de cursos</RouterLink></li>
          <li><RouterLink to="/painel" class="hover:text-white hover:underline">Os meus cursos</RouterLink></li>
          <li><RouterLink to="/entrar" class="hover:text-white hover:underline">Entrar ou criar conta</RouterLink></li>
        </ul>
      </div>

      <div>
        <h5 class="text-white font-bold text-sm mb-3">Cursos disponíveis</h5>
        <ul class="space-y-2 text-xs">
          <li v-for="c in catalogStore.publishedCourses" :key="c.id">
            <RouterLink :to="`/curso/${c.slug}`" class="hover:text-white hover:underline">{{ c.title }}</RouterLink>
          </li>
        </ul>
      </div>

      <div>
        <h5 class="text-white font-bold text-sm mb-3">Suporte e verificação</h5>
        <ul class="space-y-2 text-xs">
          <li><RouterLink to="/verificar" class="hover:text-white hover:underline">Verificar certificado</RouterLink></li>
          <li><RouterLink to="/termos" class="hover:text-white hover:underline">Termos técnicos</RouterLink></li>
          <li><RouterLink to="/privacidade" class="hover:text-white hover:underline">Privacidade</RouterLink></li>
          <li>
            <a
              :href="`https://wa.me/${cleanWhatsapp}`"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-white hover:underline"
            >
              WhatsApp de suporte
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="border-t border-[#3e4143]">
      <div class="max-w-[1340px] mx-auto px-5 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs">
        <span>Dondza Educacional · Maputo, Moçambique</span>
        <span>Plataforma de formação profissional</span>
      </div>
    </div>

    <a
      v-if="route.name !== 'lesson-player'"
      :href="`https://wa.me/${cleanWhatsapp}`"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar via WhatsApp"
      class="fixed bottom-5 right-5 w-13 h-13 rounded-full bg-[#25d366] text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform z-30"
    >
      <MessageCircle class="w-6 h-6" />
    </a>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { MessageCircle } from 'lucide-vue-next';
import { DONDZA_LOGO_URL } from '../data/seedCatalog';
import { useCatalogStore } from '../stores/catalog';

const route = useRoute();
const catalogStore = useCatalogStore();

const cleanWhatsapp = computed(() =>
  String(catalogStore.settings.whatsappNumber || '258852745358').replace(/\D/g, '')
);
</script>
