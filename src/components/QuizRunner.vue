<template>
  <div class="bg-white border border-[#d1d7dc] rounded-lg p-5 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#d1d7dc]">
      <div>
        <span class="text-xs font-semibold text-[#007981] uppercase tracking-wide">
          {{ quiz.type === 'final' ? 'Avaliação final do curso' : 'Questionário do módulo' }}
        </span>
        <h2 class="text-lg sm:text-xl font-bold text-[#1c1d1f] mt-0.5">{{ quiz.title }}</h2>
      </div>
      <div class="text-xs text-[#6a6f73] tabular-nums text-right">
        <div>Nota mínima: <strong class="text-[#1c1d1f]">{{ quiz.passingScore }}%</strong></div>
        <div>Tentativas: <strong class="text-[#1c1d1f]">{{ attempts.length }} / {{ quiz.maxAttempts }}</strong></div>
      </div>
    </div>

    <div v-if="passed" class="mt-4 p-4 rounded-md bg-[#e8f6f3] border border-[#0097a1] text-sm text-[#1e6055]">
      <p class="font-bold">Aprovação registada com sucesso.</p>
      <p class="mt-1">A sua melhor nota neste questionário é {{ bestScore }}%.</p>
    </div>

    <div v-else-if="attemptsUsedUp" class="mt-4 p-4 rounded-md bg-[#fdf2f0] border border-[#b32d0f] text-sm text-[#b32d0f]">
      <p class="font-bold">Limite de tentativas atingido.</p>
      <p class="mt-1">Utilizou todas as {{ quiz.maxAttempts }} tentativas disponíveis. Contacte a equipa ou o docente para apoio.</p>
    </div>

    <div v-if="attempts.length > 0" class="mt-4">
      <h3 class="text-xs font-bold uppercase tracking-wide text-[#6a6f73] mb-2">Registo de tentativas</h3>
      <div class="flex flex-wrap gap-2">
        <div
          v-for="att in attempts"
          :key="att.id"
          class="text-xs px-3 py-1.5 rounded border tabular-nums"
          :class="att.passed ? 'border-[#1e6055] bg-[#e8f6f3] text-[#1e6055]' : 'border-[#d1d7dc] bg-[#f7f9fa] text-[#1c1d1f]'"
        >
          Tentativa {{ att.attemptNumber }}: <strong>{{ att.score }}%</strong> ({{ att.correctCount }}/{{ att.totalQuestions }})
        </div>
      </div>
    </div>

    <form v-if="!passed && !attemptsUsedUp && quiz.questions.length > 0" class="mt-6 space-y-6" @submit.prevent="submitAnswers">
      <div
        v-for="(q, qIdx) in quiz.questions"
        :key="q.id"
        class="p-4 rounded-md border border-[#d1d7dc] bg-[#f7f9fa]"
      >
        <p class="text-sm font-bold text-[#1c1d1f] mb-3">
          {{ qIdx + 1 }}. {{ q.prompt }}
        </p>
        <div class="space-y-2">
          <label
            v-for="(opt, oIdx) in q.options"
            :key="oIdx"
            class="flex items-start gap-2.5 p-2.5 rounded border bg-white cursor-pointer hover:border-[#1c1d1f] transition-colors"
            :class="selectedAnswers[qIdx] === oIdx ? 'border-[#a435f0] ring-1 ring-[#a435f0]' : 'border-[#d1d7dc]'"
          >
            <input
              v-model="selectedAnswers[qIdx]"
              type="radio"
              :name="`quiz-${quiz.id}-q-${qIdx}`"
              :value="oIdx"
              class="mt-0.5 accent-[#a435f0]"
            />
            <span class="text-sm text-[#1c1d1f]">{{ opt }}</span>
          </label>
        </div>
      </div>

      <p v-if="errorMsg" class="text-sm font-semibold text-[#b32d0f]">{{ errorMsg }}</p>

      <div class="flex items-center justify-between gap-3">
        <span class="text-xs text-[#6a6f73]">Responda a todas as perguntas antes de submeter.</span>
        <button
          type="submit"
          :disabled="submitting"
          class="px-5 py-2.5 text-sm font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8] disabled:opacity-60 cursor-pointer"
        >
          {{ submitting ? 'A corrigir' : 'Submeter respostas' }}
        </button>
      </div>
    </form>

    <div v-else-if="quiz.questions.length === 0" class="mt-4 text-sm text-[#6a6f73]">
      Este questionário ainda não tem perguntas configuradas.
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { Quiz, QuizAttempt } from '../types/lms';
import { useLearningStore } from '../stores/learning';

const props = defineProps<{
  quiz: Quiz;
}>();

const emit = defineEmits<{
  completed: [attempt: QuizAttempt];
}>();

const learningStore = useLearningStore();
const selectedAnswers = ref<number[]>([]);
const submitting = ref(false);
const errorMsg = ref('');

watch(
  () => props.quiz.id,
  () => {
    selectedAnswers.value = props.quiz.questions.map(() => -1);
    errorMsg.value = '';
  },
  { immediate: true }
);

const attempts = computed(() => learningStore.attemptsByQuiz[props.quiz.id] || []);
const passed = computed(() => Boolean(learningStore.passedQuizIds[props.quiz.id]));
const attemptsUsedUp = computed(() => !passed.value && attempts.value.length >= props.quiz.maxAttempts);
const bestScore = computed(() =>
  attempts.value.reduce((max, a) => Math.max(max, a.score), 0)
);

async function submitAnswers() {
  errorMsg.value = '';
  if (selectedAnswers.value.some((a) => a < 0)) {
    errorMsg.value = 'Responda a todas as perguntas antes de submeter.';
    return;
  }

  submitting.value = true;
  try {
    const attempt = await learningStore.submitQuizAttempt(props.quiz, [...selectedAnswers.value]);
    if (attempt.passed) {
      learningStore.showToast(`Aprovado com ${attempt.score}%.`);
    } else {
      learningStore.showToast(`Obteve ${attempt.score}%. A nota mínima é ${props.quiz.passingScore}%.`);
    }
    emit('completed', attempt);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Erro ao submeter o questionário.';
  } finally {
    submitting.value = false;
  }
}
</script>
