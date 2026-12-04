<template>
  <div class="bg-white border border-[#d1d7dc] rounded-lg p-5 sm:p-6 space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#d1d7dc]">
      <div>
        <span class="text-xs font-bold uppercase tracking-wide text-[#007981]">
          {{ scope === 'final' ? 'Trabalho de investigação final' : 'Trabalho de investigação do módulo' }}
        </span>
        <h2 class="text-lg sm:text-xl font-bold text-[#1c1d1f] mt-0.5">{{ assignmentTitle }}</h2>
      </div>
      <div class="text-xs text-[#6a6f73] tabular-nums text-right">
        <div>Nota mínima: <strong class="text-[#1c1d1f]">{{ passingScore }}%</strong></div>
        <div v-if="submission" class="mt-0.5 font-bold" :class="statusColorClass">
          {{ statusLabel }}
        </div>
      </div>
    </div>

    <div class="p-4 rounded-md bg-[#f7f9fa] border border-[#d1d7dc] space-y-1.5">
      <h3 class="text-xs font-bold uppercase tracking-wide text-[#1c1d1f]">Orientações e tema da investigação</h3>
      <p class="text-sm text-[#3e4143] whitespace-pre-line leading-relaxed">
        {{ assignmentInstructions }}
      </p>
    </div>

    <!-- ESTADO ACTUAL DA SUBMISSÃO -->
    <div
      v-if="submission"
      class="p-4 rounded-md border text-sm space-y-2"
      :class="
        submission.status === 'approved'
          ? 'bg-[#e8f6f3] border-[#0097a1] text-[#1e6055]'
          : submission.status === 'revision'
            ? 'bg-[#fdf2f0] border-[#b32d0f] text-[#b32d0f]'
            : 'bg-[#fef7e0] border-[#b4690e] text-[#734206]'
      "
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong class="font-bold">
          {{
            submission.status === 'approved'
              ? 'Trabalho aprovado pelo docente'
              : submission.status === 'revision'
                ? 'Revisão solicitada pelo docente'
                : 'Trabalho enviado e em avaliação pelo docente'
          }}
        </strong>
        <span v-if="typeof submission.score === 'number'" class="font-bold tabular-nums">
          Nota: {{ submission.score }}%
        </span>
      </div>
      <p v-if="submission.feedback" class="text-xs leading-relaxed">
        <strong>Comentário do docente:</strong> {{ submission.feedback }}
      </p>
      <p v-else-if="submission.status === 'submitted'" class="text-xs">
        O seu trabalho está na fila de avaliação. Assim que for aprovado, o passo seguinte será desbloqueado automaticamente.
      </p>
    </div>

    <!-- DETALHE QUANDO JÁ APROVADO -->
    <div v-if="submission?.status === 'approved'" class="p-4 rounded-md border border-[#d1d7dc] bg-[#fafbfc] space-y-2 text-xs">
      <div class="font-bold text-[#1c1d1f]">Trabalho entregue: {{ submission.title }}</div>
      <p class="text-[#3e4143] whitespace-pre-line">{{ submission.summary }}</p>
      <a
        v-if="safeSubmittedLink"
        :href="safeSubmittedLink"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 font-bold text-[#007981] hover:underline"
      >
        <ExternalLink class="w-3.5 h-3.5" />
        <span>Abrir documento submetido</span>
      </a>
    </div>

    <!-- FORMULÁRIO DE SUBMISSÃO / ACTUALIZAÇÃO -->
    <form v-else class="space-y-4" @submit.prevent="handleSubmit">
      <div>
        <label for="assignment-title" class="block text-xs font-bold text-[#1c1d1f] mb-1">
          Título do trabalho de investigação *
        </label>
        <input
          id="assignment-title"
          v-model="form.title"
          type="text"
          required
          minlength="2"
          maxlength="200"
          placeholder="Ex: Análise prática de aplicação no contexto moçambicano"
          class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white"
        />
      </div>

      <div>
        <label for="assignment-summary" class="block text-xs font-bold text-[#1c1d1f] mb-1">
          Desenvolvimento, metodologia e conclusões *
        </label>
        <textarea
          id="assignment-summary"
          v-model="form.summary"
          rows="5"
          required
          minlength="10"
          maxlength="4000"
          placeholder="Apresente os pontos principais da sua investigação, resultados encontrados e conclusões."
          class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white"
        />
      </div>

      <div>
        <label for="assignment-file-url" class="block text-xs font-bold text-[#1c1d1f] mb-1">
          Ligação do documento no Google Drive ou PDF (opcional)
        </label>
        <input
          id="assignment-file-url"
          v-model="form.fileUrl"
          type="url"
          maxlength="600"
          placeholder="https://drive.google.com/file/d/... (partilhado para leitura)"
          class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white"
        />
        <p class="text-[11px] text-[#6a6f73] mt-1">
          Se anexar um ficheiro no Google Drive, certifique-se de que a partilha permite visualização pelo docente.
        </p>
      </div>

      <p v-if="errorMsg" class="text-xs font-semibold text-[#b32d0f]">{{ errorMsg }}</p>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span class="text-xs text-[#6a6f73]">
          {{ submission ? 'Pode actualizar os dados enquanto aguarda avaliação.' : 'O envio entra directamente no processo de avaliação do curso.' }}
        </span>
        <button
          type="submit"
          :disabled="submitting"
          class="px-5 py-2.5 text-sm font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8] disabled:opacity-60 cursor-pointer"
        >
          {{ submitting ? 'A enviar trabalho' : submission ? 'Actualizar trabalho enviado' : 'Enviar trabalho de investigação' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ExternalLink } from 'lucide-vue-next';
import { useLearningStore } from '../stores/learning';
import { normalizeDownloadUrl } from '../utils/lmsLogic';

const props = defineProps<{
  courseId: string;
  moduleId: string | null;
  assignmentId: string;
  scope: 'module' | 'final';
  assignmentTitle: string;
  assignmentInstructions: string;
  passingScore: number;
}>();

const emit = defineEmits<{
  submitted: [];
}>();

const learningStore = useLearningStore();
const submitting = ref(false);
const errorMsg = ref('');

const submission = computed(() => learningStore.submissionsByAssignmentId[props.assignmentId]);

const safeSubmittedLink = computed(() => {
  const url = submission.value?.fileUrl;
  if (!url) return '';
  const norm = normalizeDownloadUrl(url);
  return norm.valid ? norm.originalUrl : '';
});

const statusLabel = computed(() => {
  const st = submission.value?.status;
  if (st === 'approved') return 'Aprovado';
  if (st === 'revision') return 'Revisão pedida';
  if (st === 'submitted') return 'Em avaliação';
  return '';
});

const statusColorClass = computed(() => {
  const st = submission.value?.status;
  if (st === 'approved') return 'text-[#1e6055]';
  if (st === 'revision') return 'text-[#b32d0f]';
  return 'text-[#b4690e]';
});

const form = reactive({
  title: '',
  summary: '',
  fileUrl: ''
});

watch(
  [() => props.assignmentId, submission],
  () => {
    errorMsg.value = '';
    if (submission.value) {
      form.title = submission.value.title || '';
      form.summary = submission.value.summary || '';
      form.fileUrl = submission.value.fileUrl || '';
    } else {
      form.title = '';
      form.summary = '';
      form.fileUrl = '';
    }
  },
  { immediate: true }
);

async function handleSubmit() {
  errorMsg.value = '';
  submitting.value = true;
  try {
    await learningStore.submitAssignmentWork({
      courseId: props.courseId,
      moduleId: props.moduleId,
      assignmentId: props.assignmentId,
      scope: props.scope,
      title: form.title,
      summary: form.summary,
      fileUrl: form.fileUrl.trim() || null
    });
    emit('submitted');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Erro ao enviar trabalho de investigação.';
  } finally {
    submitting.value = false;
  }
}
</script>
