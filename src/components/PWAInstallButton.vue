<template>
  <template v-if="!isInstalled">
    <button
      v-if="deferredPrompt"
      type="button"
      class="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md bg-[#007981] text-white text-xs font-bold hover:bg-[#006168] transition-colors shrink-0 cursor-pointer"
      @click="handleInstallClick"
    >
      <Smartphone class="w-3.5 h-3.5 shrink-0" />
      <span>Instalar App</span>
    </button>

    <button
      v-else-if="isIOS || alwaysShowFallback"
      type="button"
      class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#007981] text-[#007981] text-xs font-bold hover:bg-[#f2fbfb] transition-colors shrink-0 cursor-pointer"
      @click="showGuide = true"
    >
      <Smartphone class="w-3.5 h-3.5 shrink-0" />
      <span>{{ isIOS ? 'Instalar no iOS' : 'Instalar App' }}</span>
    </button>

    <div
      v-if="showGuide"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
      @click.self="showGuide = false"
    >
      <div class="w-full max-w-sm rounded-xl bg-white border border-[#d1d7dc] p-6 shadow-xl space-y-3 text-left">
        <h3 id="pwa-install-guide-title" class="text-base font-extrabold text-[#1c1d1f]">
          {{ isIOS ? 'Instalar Dondza no iPhone ou iPad' : 'Instalar Dondza Educacional' }}
        </h3>
        <ol v-if="isIOS" class="text-xs sm:text-sm text-[#3e4143] space-y-2 list-decimal pl-4 leading-relaxed">
          <li>Toque no botão <strong>Partilhar</strong> na barra inferior do Safari.</li>
          <li>Deslize para baixo e escolha <strong>Adicionar ao Ecrã Principal</strong>.</li>
          <li>Confirme em <strong>Adicionar</strong> para abrir a aplicação em modo independente.</li>
        </ol>
        <ol v-else class="text-xs sm:text-sm text-[#3e4143] space-y-2 list-decimal pl-4 leading-relaxed">
          <li>Abra o menu do navegador (Chrome, Edge ou Android) no canto superior direito.</li>
          <li>Seleccione <strong>Instalar aplicação</strong> ou <strong>Adicionar ao ecrã inicial</strong>.</li>
          <li>Se estiver em pré-visualização incorporada, abra o endereço da aplicação directamente no navegador.</li>
        </ol>
        <button
          type="button"
          class="w-full mt-2 py-2.5 rounded-md bg-[#1c1d1f] text-white text-xs sm:text-sm font-bold hover:bg-black cursor-pointer"
          @click="showGuide = false"
        >
          Fechar
        </button>
      </div>
    </div>
  </template>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Smartphone } from 'lucide-vue-next';
import { usePWAInstall } from '../composables/usePWAInstall';

defineProps<{
  alwaysShowFallback?: boolean;
}>();

const { deferredPrompt, isInstalled, isIOS, install } = usePWAInstall();
const showGuide = ref(false);

async function handleInstallClick() {
  const accepted = await install();
  if (!accepted && isIOS.value) {
    showGuide.value = true;
  }
}
</script>
