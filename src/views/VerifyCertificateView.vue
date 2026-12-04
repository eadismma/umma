<template>
  <div class="max-w-[780px] mx-auto px-4 py-10 space-y-6">
    <div class="bg-white border border-[#d1d7dc] rounded-lg p-6 sm:p-8">
      <span class="text-xs font-bold uppercase tracking-wider text-[#007981]">Autenticidade documental</span>
      <h1 class="text-2xl font-extrabold text-[#1c1d1f] mt-1">Verificação de certificado</h1>
      <p class="text-sm text-[#6a6f73] mt-1">
        Introduza o código único impresso no certificado Dondza Educacional para confirmar a sua validade.
      </p>

      <form class="mt-5 flex flex-col sm:flex-row gap-3" @submit.prevent="verifyCode">
        <input
          v-model="inputCode"
          type="text"
          required
          placeholder="EX: DONDZA0001-HST-2026"
          class="flex-1 border border-[#d1d7dc] rounded-md px-3.5 py-2.5 text-sm font-mono uppercase"
        />
        <button
          type="submit"
          :disabled="loading"
          class="px-5 py-2.5 text-sm font-bold bg-[#1c1d1f] text-white rounded-md hover:bg-black cursor-pointer"
        >
          {{ loading ? 'A verificar' : 'Verificar código' }}
        </button>
      </form>
    </div>

    <div v-if="searched" class="bg-white border rounded-lg p-6 sm:p-8" :class="resultCardBorder">
      <template v-if="certificate">
        <div class="flex items-center justify-between gap-4 pb-4 border-b border-[#d1d7dc]">
          <div>
            <span
              class="inline-block text-xs font-bold px-2.5 py-1 rounded"
              :class="certificate.status === 'valid' ? 'bg-[#e8f6f3] text-[#1e6055]' : 'bg-[#fdf2f0] text-[#b32d0f]'"
            >
              {{ certificate.status === 'valid' ? 'Certificado autêntico e válido' : 'Certificado revogado pela instituição' }}
            </span>
            <h2 class="text-xl font-extrabold text-[#1c1d1f] mt-2">{{ certificate.studentName }}</h2>
          </div>
          <div class="text-right font-mono text-xs text-[#6a6f73] tabular-nums">
            <div>{{ certificate.studentNumber }}</div>
            <div>{{ certificate.code }}</div>
          </div>
        </div>

        <dl class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt class="text-xs font-bold uppercase text-[#6a6f73]">Curso concluído</dt>
            <dd class="font-semibold text-[#1c1d1f] mt-0.5">{{ certificate.courseTitle }}</dd>
          </div>
          <div>
            <dt class="text-xs font-bold uppercase text-[#6a6f73]">Carga horária</dt>
            <dd class="font-semibold text-[#1c1d1f] mt-0.5 tabular-nums">{{ certificate.durationHours }} horas</dd>
          </div>
          <div>
            <dt class="text-xs font-bold uppercase text-[#6a6f73]">Classificação final</dt>
            <dd class="font-semibold text-[#1c1d1f] mt-0.5 tabular-nums">{{ certificate.finalScore }}%</dd>
          </div>
          <div>
            <dt class="text-xs font-bold uppercase text-[#6a6f73]">Data de emissão</dt>
            <dd class="font-semibold text-[#1c1d1f] mt-0.5 tabular-nums">{{ formattedDate }}</dd>
          </div>
        </dl>
      </template>

      <template v-else>
        <h2 class="text-lg font-bold text-[#b32d0f]">Certificado não encontrado</h2>
        <p class="mt-1 text-sm text-[#6a6f73]">
          Não existe nenhum certificado registado com o código <span class="font-mono font-bold">{{ lastSearchedCode }}</span>. Verifique se digitou todos os caracteres correctamente.
        </p>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { doc, getDoc } from 'firebase/firestore';
import { getFirebaseServices } from '../services/firebase';
import type { CertificateRecord } from '../types/lms';

const route = useRoute();
const router = useRouter();

const inputCode = ref(String(route.params.code || '').toUpperCase());
const lastSearchedCode = ref('');
const loading = ref(false);
const searched = ref(false);
const certificate = ref<CertificateRecord | null>(null);

const resultCardBorder = computed(() => {
  if (!certificate.value) return 'border-[#b32d0f]';
  return certificate.value.status === 'valid' ? 'border-[#0097a1]' : 'border-[#b32d0f]';
});

const formattedDate = computed(() => {
  if (!certificate.value?.issuedAt) return 'Emitido';
  const maybeTs = certificate.value.issuedAt as { toDate?: () => Date };
  const d = typeof maybeTs.toDate === 'function' ? maybeTs.toDate() : new Date(String(certificate.value.issuedAt));
  return Number.isNaN(d.getTime()) ? 'Emitido' : d.toLocaleDateString('pt-MZ');
});

async function lookup(code: string) {
  const clean = code.trim().toUpperCase();
  if (!clean) return;
  loading.value = true;
  searched.value = false;
  lastSearchedCode.value = clean;
  try {
    const { db } = await getFirebaseServices();
    const snap = await getDoc(doc(db, 'certificates', clean));
    certificate.value = snap.exists() ? (snap.data() as CertificateRecord) : null;
  } catch {
    certificate.value = null;
  } finally {
    loading.value = false;
    searched.value = true;
  }
}

function verifyCode() {
  const clean = inputCode.value.trim().toUpperCase();
  if (!clean) return;
  router.replace(`/verificar/${encodeURIComponent(clean)}`);
  lookup(clean);
}

watch(
  () => route.params.code,
  (val) => {
    if (typeof val === 'string' && val.trim()) {
      inputCode.value = val.toUpperCase();
      lookup(val);
    }
  }
);

onMounted(() => {
  if (typeof route.params.code === 'string' && route.params.code.trim()) {
    lookup(route.params.code);
  }
});
</script>
