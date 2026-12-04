<template>
  <div v-if="!course" class="max-w-[1180px] mx-auto px-4 py-16 text-center">
    <h1 class="text-2xl font-bold text-[#1c1d1f]">Curso não encontrado</h1>
    <RouterLink to="/catalogo" class="mt-4 inline-block px-5 py-2.5 text-sm font-bold bg-[#1c1d1f] text-white rounded-md">
      Voltar ao catálogo
    </RouterLink>
  </div>

  <div v-else class="bg-[#f7f9fa] min-h-screen">
    <!-- BARRA SUPERIOR DO PLAYER -->
    <div class="bg-[#1c1d1f] text-white px-4 sm:px-6 py-3 border-b border-[#3e4143]">
      <div class="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <RouterLink :to="`/curso/${course.slug}`" class="text-xs font-bold text-[#d1d7dc] hover:text-white shrink-0">
            Voltar ao curso
          </RouterLink>
          <span class="text-[#6a6f73]">|</span>
          <h1 class="text-sm sm:text-base font-bold truncate">{{ course.title }}</h1>
        </div>
        <div class="flex items-center gap-3 text-xs tabular-nums">
          <span class="text-[#d1d7dc]">Progresso: <strong class="text-white">{{ courseCompletion }}%</strong></span>
          <div class="w-28 h-2 bg-[#3e4143] rounded-full overflow-hidden">
            <div class="h-full bg-[#0097a1]" :style="{ width: `${courseCompletion}%` }" />
          </div>
        </div>
      </div>
    </div>

    <!-- CONTEÚDO PRINCIPAL (VÍDEO À ESQUERDA, MÓDULOS À DIREITA EM DESKTOP, ABAIXO NO TELEMÓVEL) -->
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div class="lg:col-span-8 space-y-5">
        <!-- MODO AULA DE VÍDEO -->
        <template v-if="viewMode === 'lesson' && currentLesson">
          <div v-if="currentAccess.unlocked" class="bg-white border border-[#d1d7dc] rounded-lg p-4 sm:p-5 space-y-4">
            <!-- GUIA DE ESTUDO / PLANO TEMÁTICO NA APRESENTAÇÃO DO MÓDULO -->
            <div
              v-if="currentModuleGuide.valid || courseGuide.valid"
              class="p-3.5 rounded-md border border-[#0097a1] bg-[#e8f6f3] flex flex-wrap items-center justify-between gap-3"
            >
              <div class="flex items-start gap-2.5 min-w-0 flex-1">
                <FileText class="w-4 h-4 text-[#007981] shrink-0 mt-0.5" />
                <div class="min-w-0">
                  <div class="text-xs font-bold text-[#1c1d1f]">
                    Apresentação do módulo · Guias de estudo e plano temático
                  </div>
                  <p class="text-[11px] text-[#1e6055]">
                    Descarregue o material de apoio directamente para o seu computador.
                  </p>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  v-if="currentModuleGuide.valid"
                  :href="currentModuleGuide.downloadUrl"
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#1c1d1f] text-white rounded hover:bg-black"
                >
                  <Download class="w-3.5 h-3.5" />
                  <span>{{ currentModule?.studyGuideTitle || 'Plano do módulo' }}</span>
                </a>
                <a
                  v-if="courseGuide.valid"
                  :href="courseGuide.downloadUrl"
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#007981] text-white rounded hover:bg-[#006168]"
                >
                  <Download class="w-3.5 h-3.5" />
                  <span>{{ course.studyGuideTitle || 'Guia geral do curso' }}</span>
                </a>
              </div>
            </div>

            <YouTubeLessonPlayer
              :lesson-id="currentLesson.id"
              :youtube-id="activeYoutubeId"
              :initial-watched-seconds="currentProgress?.watchedSeconds || 0"
              :initial-duration-seconds="currentLesson.durationSeconds"
              :initial-completed="Boolean(currentProgress?.completed)"
              :watermark-text="watermarkText"
              @progress="onPlayerProgress"
            />

            <div class="pt-4 border-t border-[#d1d7dc] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div class="flex-1 min-w-0">
                <h2 class="text-lg sm:text-xl font-bold text-[#1c1d1f]">
                  {{ currentLesson.globalOrder }}. {{ currentLesson.title }}
                </h2>
                <p class="mt-2 text-sm text-[#3e4143] leading-relaxed">{{ currentLesson.summary }}</p>
              </div>

              <div class="flex flex-col items-start sm:items-end gap-1 shrink-0">
                <button
                  v-if="nextAction"
                  type="button"
                  :disabled="!canProceedFromLesson"
                  class="px-4 py-2 text-xs sm:text-sm font-bold rounded-md shrink-0 transition-colors"
                  :class="canProceedFromLesson ? 'bg-[#1c1d1f] text-white hover:bg-black cursor-pointer' : 'bg-[#d1d7dc] text-[#6a6f73] cursor-not-allowed'"
                  @click="goToNextAction"
                >
                  {{ nextAction.label }}
                </button>
                <span v-if="nextAction && !canProceedFromLesson" class="text-[11px] font-semibold text-[#b4690e]">
                  Assista 90% deste vídeo para continuar
                </span>
              </div>
            </div>
          </div>

          <!-- AULA BLOQUEADA -->
          <div v-else class="bg-white border border-[#d1d7dc] rounded-lg p-6 sm:p-10 text-center space-y-4">
            <div class="w-12 h-12 rounded-full bg-[#f7f9fa] border border-[#d1d7dc] flex items-center justify-center mx-auto">
              <Lock class="w-6 h-6 text-[#1c1d1f]" />
            </div>
            <h2 class="text-xl font-bold text-[#1c1d1f]">Conteúdo bloqueado</h2>
            <p class="text-sm text-[#6a6f73] max-w-md mx-auto">
              {{ lockMessage }}
            </p>
            <div class="flex flex-wrap justify-center gap-3 pt-2">
              <RouterLink
                v-if="currentAccess.reason === 'locked_enrollment'"
                :to="`/curso/${course.slug}`"
                class="px-5 py-2.5 text-sm font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8]"
              >
                Inscrever-me ou activar código
              </RouterLink>
              <button
                v-else-if="currentLesson.prevModuleAssignmentId && currentAccess.reason === 'locked_assignment'"
                type="button"
                class="px-5 py-2.5 text-sm font-bold bg-[#007981] text-white rounded-md cursor-pointer"
                @click="openPrevModuleAssignment(currentLesson.prevModuleAssignmentId)"
              >
                Abrir trabalho de investigação do módulo anterior
              </button>
              <button
                v-else-if="currentLesson.prevModuleQuizId && currentAccess.reason === 'locked_quiz'"
                type="button"
                class="px-5 py-2.5 text-sm font-bold bg-[#007981] text-white rounded-md cursor-pointer"
                @click="openQuizView(currentLesson.prevModuleQuizId)"
              >
                Realizar quiz do módulo anterior
              </button>
              <RouterLink
                v-else-if="currentLesson.prevLessonId"
                :to="`/curso/${course.slug}/aula/${currentLesson.prevLessonId}`"
                class="px-5 py-2.5 text-sm font-bold bg-[#1c1d1f] text-white rounded-md"
              >
                Ir para a aula anterior
              </RouterLink>
            </div>
          </div>
        </template>

        <!-- MODO QUIZ / AVALIAÇÃO FINAL -->
        <template v-else-if="viewMode === 'quiz' && activeQuiz">
          <div v-if="canAttemptActiveQuiz">
            <QuizRunner :quiz="activeQuiz" @completed="onQuizCompleted" />

            <!-- CARTÃO DE CERTIFICADO SE FOR AVALIAÇÃO FINAL APROVADA -->
            <div
              v-if="activeQuiz.type === 'final' && learningStore.passedQuizIds[activeQuiz.id]"
              class="mt-5 bg-white border border-[#0097a1] rounded-lg p-6 space-y-3"
            >
              <h3 class="text-lg font-bold text-[#1e6055]">Conclusão do curso alcançada</h3>
              <p class="text-sm text-[#3e4143]">
                Completou todas as aulas, questionários de módulo e a avaliação final deste curso. Pode emitir e descarregar o seu certificado em PDF com código QR.
              </p>
              <div class="flex flex-wrap gap-3">
                <button
                  type="button"
                  :disabled="issuingCert"
                  class="px-5 py-2.5 text-sm font-bold bg-[#007981] text-white rounded-md hover:bg-[#006168] cursor-pointer"
                  @click="handleIssueAndDownloadCertificate"
                >
                  {{ issuingCert ? 'A gerar certificado' : existingCertificate ? 'Descarregar certificado PDF' : 'Emitir e descarregar certificado PDF' }}
                </button>
                <RouterLink
                  v-if="existingCertificate"
                  :to="`/verificar/${existingCertificate.code}`"
                  class="px-4 py-2.5 text-sm font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md"
                >
                  Página de verificação
                </RouterLink>
              </div>
            </div>
          </div>

          <div v-else class="bg-white border border-[#d1d7dc] rounded-lg p-6 text-center space-y-3">
            <Lock class="w-8 h-8 text-[#1c1d1f] mx-auto" />
            <h2 class="text-lg font-bold text-[#1c1d1f]">Questionário ainda bloqueado</h2>
            <p class="text-sm text-[#6a6f73]">
              {{
                activeQuiz.type === 'final'
                  ? 'Conclua todas as aulas (90%) e todas as avaliações dos módulos anteriores para desbloquear a avaliação final.'
                  : 'Conclua primeiro todas as aulas deste módulo com pelo menos 90% de visualização real para desbloquear o questionário.'
              }}
            </p>
          </div>
        </template>

        <!-- MODO TRABALHO DE INVESTIGAÇÃO (MÓDULO OU FINAL) -->
        <template v-else-if="viewMode === 'assignment' && activeAssignment">
          <div v-if="canAttemptActiveAssignment">
            <AssignmentSubmissionPanel
              :course-id="course.id"
              :module-id="activeAssignment.moduleId"
              :assignment-id="activeAssignment.id"
              :scope="activeAssignment.scope"
              :assignment-title="activeAssignment.title"
              :assignment-instructions="activeAssignment.instructions"
              :passing-score="activeAssignment.passingScore"
            />

            <!-- CARTÃO DE CERTIFICADO SE FOR TRABALHO FINAL APROVADO -->
            <div
              v-if="activeAssignment.scope === 'final' && learningStore.approvedAssignmentIds[activeAssignment.id]"
              class="mt-5 bg-white border border-[#0097a1] rounded-lg p-6 space-y-3"
            >
              <h3 class="text-lg font-bold text-[#1e6055]">Conclusão do curso alcançada</h3>
              <p class="text-sm text-[#3e4143]">
                Completou todas as aulas, os módulos e teve aprovação no trabalho final de investigação deste curso. Pode emitir e descarregar o seu certificado em PDF com código QR.
              </p>
              <div class="flex flex-wrap gap-3">
                <button
                  type="button"
                  :disabled="issuingCert"
                  class="px-5 py-2.5 text-sm font-bold bg-[#007981] text-white rounded-md hover:bg-[#006168] cursor-pointer"
                  @click="handleIssueAndDownloadCertificate"
                >
                  {{ issuingCert ? 'A gerar certificado' : existingCertificate ? 'Descarregar certificado PDF' : 'Emitir e descarregar certificado PDF' }}
                </button>
                <RouterLink
                  v-if="existingCertificate"
                  :to="`/verificar/${existingCertificate.code}`"
                  class="px-4 py-2.5 text-sm font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md"
                >
                  Página de verificação
                </RouterLink>
              </div>
            </div>
          </div>

          <div v-else class="bg-white border border-[#d1d7dc] rounded-lg p-6 text-center space-y-3">
            <Lock class="w-8 h-8 text-[#1c1d1f] mx-auto" />
            <h2 class="text-lg font-bold text-[#1c1d1f]">Trabalho de investigação ainda bloqueado</h2>
            <p class="text-sm text-[#6a6f73]">
              {{
                activeAssignment.scope === 'final'
                  ? 'Conclua todas as aulas (90%) e todas as avaliações dos módulos anteriores para submeter o trabalho final.'
                  : 'Conclua primeiro todas as aulas deste módulo com pelo menos 90% de visualização real para submeter o trabalho de investigação.'
              }}
            </p>
          </div>
        </template>
      </div>

      <!-- LISTA LATERAL DE MÓDULOS E AULAS (ABAIXO DO VÍDEO NO TELEMÓVEL) -->
      <aside class="lg:col-span-4 bg-white border border-[#d1d7dc] rounded-lg overflow-hidden">
        <div class="px-4 py-3 border-b border-[#d1d7dc] bg-[#f7f9fa] flex items-center justify-between">
          <h2 class="text-sm font-bold text-[#1c1d1f]">Conteúdo do curso</h2>
          <span class="text-xs text-[#6a6f73] tabular-nums">{{ completedLessonsCount }}/{{ lessons.length }} aulas</span>
        </div>

        <div class="divide-y divide-[#d1d7dc] max-h-[75vh] overflow-y-auto">
          <div v-for="(mod, mIdx) in modules" :key="mod.id">
            <button
              type="button"
              :aria-expanded="isModuleSectionUnlocked(mIdx) ? Boolean(openModules[mod.id]) : false"
              class="w-full px-4 py-3 flex items-center justify-between gap-2 text-left transition-colors"
              :class="isModuleSectionUnlocked(mIdx) ? 'bg-[#f7f9fa] hover:bg-[#eef2f5] cursor-pointer' : 'bg-[#f3f4f6] text-[#6a6f73] cursor-not-allowed'"
              @click="toggleModuleSection(mod.id, mIdx)"
            >
              <div class="flex items-center gap-2 min-w-0">
                <Lock v-if="!isModuleSectionUnlocked(mIdx)" class="w-4 h-4 shrink-0 text-[#6a6f73]" />
                <span class="text-xs sm:text-sm font-bold" :class="isModuleSectionUnlocked(mIdx) ? 'text-[#1c1d1f]' : 'text-[#6a6f73]'">
                  {{ formatModuleTitle(mIdx, mod.title) }}
                </span>
              </div>
              <span v-if="!isModuleSectionUnlocked(mIdx)" class="text-[11px] font-semibold text-[#6a6f73] shrink-0">
                Bloqueado
              </span>
              <ChevronDown
                v-else
                class="w-4 h-4 shrink-0 text-[#6a6f73] transition-transform"
                :class="openModules[mod.id] ? 'rotate-180' : ''"
              />
            </button>

            <div v-if="isModuleSectionUnlocked(mIdx) && openModules[mod.id]" class="divide-y divide-[#d1d7dc]">
              <!-- GUIA DE ESTUDO / PLANO TEMÁTICO DO MÓDULO NA BARRA LATERAL -->
              <a
                v-if="moduleGuideLink(mod).valid"
                :href="moduleGuideLink(mod).downloadUrl"
                download
                target="_blank"
                rel="noopener noreferrer"
                class="px-4 py-2.5 bg-[#f2fbfb] hover:bg-[#e8f6f3] flex items-center justify-between gap-2 text-xs font-bold text-[#007981] transition-colors"
              >
                <span class="flex items-center gap-2 truncate">
                  <Download class="w-3.5 h-3.5 shrink-0" />
                  <span class="truncate">{{ mod.studyGuideTitle || 'Plano temático / Guia do módulo' }}</span>
                </span>
                <span class="text-[11px] shrink-0">Download</span>
              </a>

              <button
                v-for="lesson in lessonsForModule(mod.id)"
                :key="lesson.id"
                type="button"
                class="w-full px-4 py-2.5 flex items-start justify-between gap-2 text-left transition-colors"
                :class="
                  viewMode === 'lesson' && currentLesson?.id === lesson.id
                    ? 'bg-[#ede5f9] cursor-pointer'
                    : lessonUnlockState(lesson).unlocked
                      ? 'hover:bg-[#f7f9fa] cursor-pointer'
                      : 'bg-[#fafbfc] opacity-75 cursor-not-allowed'
                "
                @click="selectLesson(lesson)"
              >
                <div class="flex items-start gap-2.5 min-w-0">
                  <CheckCircle2
                    v-if="learningStore.progressByLesson[lesson.id]?.completed"
                    class="w-4 h-4 text-[#1e6055] shrink-0 mt-0.5"
                  />
                  <PlayCircle
                    v-else-if="lessonUnlockState(lesson).unlocked"
                    class="w-4 h-4 text-[#007981] shrink-0 mt-0.5"
                  />
                  <Lock v-else class="w-4 h-4 text-[#6a6f73] shrink-0 mt-0.5" />
                  <div class="min-w-0">
                    <div class="text-xs font-semibold leading-snug" :class="lessonUnlockState(lesson).unlocked ? 'text-[#1c1d1f]' : 'text-[#6a6f73]'">
                      {{ lesson.globalOrder }}. {{ lesson.title }}
                    </div>
                    <div class="text-[11px] text-[#6a6f73] tabular-nums">
                      {{ formatDuration(lesson.durationSeconds) }}
                      <span v-if="!lessonUnlockState(lesson).unlocked"> · Bloqueada</span>
                    </div>
                  </div>
                </div>
              </button>

              <!-- TRABALHO DE INVESTIGAÇÃO OU QUIZ DO MÓDULO -->
              <button
                v-if="isModuleAssignmentMode(mod)"
                type="button"
                class="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left transition-colors"
                :class="
                  viewMode === 'assignment' && activeAssignment?.id === getModuleAssignmentId(mod.id)
                    ? 'bg-[#ede5f9] cursor-pointer'
                    : moduleAssignmentUnlocked(mod.id)
                      ? 'bg-[#fafbfc] hover:bg-[#f7f9fa] cursor-pointer'
                      : 'bg-[#f7f9fa] opacity-75 cursor-not-allowed'
                "
                @click="openModuleAssignmentFromSidebar(mod, mIdx)"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <CheckCircle2
                    v-if="learningStore.approvedAssignmentIds[getModuleAssignmentId(mod.id)]"
                    class="w-4 h-4 text-[#1e6055] shrink-0"
                  />
                  <FileCheck2
                    v-else-if="moduleAssignmentUnlocked(mod.id)"
                    class="w-4 h-4 text-[#a435f0] shrink-0"
                  />
                  <Lock v-else class="w-4 h-4 text-[#6a6f73] shrink-0" />
                  <span class="text-xs font-bold truncate" :class="moduleAssignmentUnlocked(mod.id) || learningStore.approvedAssignmentIds[getModuleAssignmentId(mod.id)] ? 'text-[#1c1d1f]' : 'text-[#6a6f73]'">
                    Trabalho · Módulo {{ mIdx + 1 }}
                  </span>
                </div>
                <span v-if="learningStore.approvedAssignmentIds[getModuleAssignmentId(mod.id)]" class="text-[11px] font-bold text-[#1e6055] shrink-0">Aprovado</span>
                <span v-else-if="learningStore.submissionsByAssignmentId[getModuleAssignmentId(mod.id)]?.status === 'revision'" class="text-[11px] font-bold text-[#b32d0f] shrink-0">Revisão</span>
                <span v-else-if="learningStore.submissionsByAssignmentId[getModuleAssignmentId(mod.id)]?.status === 'submitted'" class="text-[11px] font-bold text-[#b4690e] shrink-0">Em avaliação</span>
                <span v-else-if="!moduleAssignmentUnlocked(mod.id)" class="text-[11px] font-semibold text-[#6a6f73] shrink-0">Bloqueado</span>
              </button>

              <button
                v-else-if="mod.quizId"
                type="button"
                class="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left transition-colors"
                :class="
                  viewMode === 'quiz' && activeQuiz?.id === mod.quizId
                    ? 'bg-[#ede5f9] cursor-pointer'
                    : moduleQuizUnlocked(mod.id)
                      ? 'bg-[#fafbfc] hover:bg-[#f7f9fa] cursor-pointer'
                      : 'bg-[#f7f9fa] opacity-75 cursor-not-allowed'
                "
                @click="openModuleQuizFromSidebar(mod.id, mod.quizId)"
              >
                <div class="flex items-center gap-2">
                  <CheckCircle2
                    v-if="learningStore.passedQuizIds[mod.quizId]"
                    class="w-4 h-4 text-[#1e6055]"
                  />
                  <FileCheck2
                    v-else-if="moduleQuizUnlocked(mod.id)"
                    class="w-4 h-4 text-[#a435f0]"
                  />
                  <Lock v-else class="w-4 h-4 text-[#6a6f73]" />
                  <span class="text-xs font-bold" :class="moduleQuizUnlocked(mod.id) || learningStore.passedQuizIds[mod.quizId] ? 'text-[#1c1d1f]' : 'text-[#6a6f73]'">
                    Quiz do módulo {{ mIdx + 1 }}
                  </span>
                </div>
                <span v-if="learningStore.passedQuizIds[mod.quizId]" class="text-[11px] font-bold text-[#1e6055]">Concluído</span>
                <span v-else-if="!moduleQuizUnlocked(mod.id)" class="text-[11px] font-semibold text-[#6a6f73]">Bloqueado</span>
              </button>
            </div>
          </div>

          <!-- AVALIAÇÃO / TRABALHO FINAL -->
          <button
            type="button"
            class="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left transition-colors"
            :class="
              (viewMode === 'quiz' && activeQuiz?.type === 'final') || (viewMode === 'assignment' && activeAssignment?.scope === 'final')
                ? 'bg-[#ede5f9] cursor-pointer'
                : finalExamUnlocked
                  ? 'bg-[#f7f9fa] hover:bg-[#eef2f5] cursor-pointer'
                  : 'bg-[#f3f4f6] opacity-80 cursor-not-allowed'
            "
            @click="openFinalExamFromSidebar"
          >
            <div class="flex items-center gap-2 min-w-0">
              <Award v-if="finalExamUnlocked || finalCompleted" class="w-4 h-4 text-[#a435f0] shrink-0" />
              <Lock v-else class="w-4 h-4 text-[#6a6f73] shrink-0" />
              <span class="text-xs sm:text-sm font-bold truncate" :class="finalExamUnlocked ? 'text-[#1c1d1f]' : 'text-[#6a6f73]'">
                {{ isCourseFinalAssignmentMode(course) ? 'Trabalho final e certificado' : 'Avaliação final e certificado' }}
              </span>
            </div>
            <span v-if="finalCompleted" class="text-[11px] font-bold text-[#1e6055] shrink-0">
              Aprovado
            </span>
            <span v-else-if="finalAssignmentSubmission?.status === 'revision'" class="text-[11px] font-bold text-[#b32d0f] shrink-0">
              Revisão
            </span>
            <span v-else-if="finalAssignmentSubmission?.status === 'submitted'" class="text-[11px] font-bold text-[#b4690e] shrink-0">
              Em avaliação
            </span>
            <span v-else-if="!finalExamUnlocked" class="text-[11px] font-semibold text-[#6a6f73] shrink-0">
              Bloqueada
            </span>
          </button>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Award, CheckCircle2, ChevronDown, Download, FileCheck2, FileText, Lock, PlayCircle } from 'lucide-vue-next';
import AssignmentSubmissionPanel from '../components/AssignmentSubmissionPanel.vue';
import QuizRunner from '../components/QuizRunner.vue';
import YouTubeLessonPlayer from '../components/YouTubeLessonPlayer.vue';
import { useAuthStore } from '../stores/auth';
import { useCatalogStore } from '../stores/catalog';
import { useLearningStore } from '../stores/learning';
import type { CourseLesson, CourseModule, Quiz, QuizAttempt } from '../types/lms';
import { downloadCertificatePdf } from '../utils/certificatePdf';
import {
  computeCourseCompletionPercent,
  formatDuration,
  getCourseFinalAssignmentId,
  getModuleAssignmentId,
  isCourseFinalAssignmentMode,
  isFinalExamUnlocked,
  isLessonUnlocked,
  isModuleAssignmentMode,
  isModuleAssignmentUnlocked,
  isModuleQuizUnlocked,
  isModuleUnlocked,
  normalizeDownloadUrl
} from '../utils/lmsLogic';

interface ActiveAssignmentState {
  id: string;
  moduleId: string | null;
  scope: 'module' | 'final';
  title: string;
  instructions: string;
  passingScore: number;
}

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const catalogStore = useCatalogStore();
const learningStore = useLearningStore();

const course = computed(() => catalogStore.getCourseBySlug(String(route.params.slug || '')));
const modules = computed(() => (course.value ? catalogStore.getModulesForCourse(course.value.id) : []));
const lessons = computed(() => (course.value ? catalogStore.getLessonsForCourse(course.value.id) : []));

const viewMode = ref<'lesson' | 'quiz' | 'assignment'>('lesson');
const activeQuiz = ref<Quiz | null>(null);
const activeAssignment = ref<ActiveAssignmentState | null>(null);
const activeYoutubeId = ref<string | null>(null);
const issuingCert = ref(false);

const openModules = reactive<Record<string, boolean>>({});

const currentLesson = computed(() => {
  const id = String(route.params.lessonId || '');
  return lessons.value.find((l) => l.id === id) || lessons.value[0];
});

const currentModule = computed(() =>
  currentLesson.value ? modules.value.find((m) => m.id === currentLesson.value?.moduleId) : undefined
);

const courseGuide = computed(() => normalizeDownloadUrl(course.value?.studyGuideUrl));
const currentModuleGuide = computed(() => normalizeDownloadUrl(currentModule.value?.studyGuideUrl));

function moduleGuideLink(mod: CourseModule) {
  return normalizeDownloadUrl(mod.studyGuideUrl);
}

const hasCourseAccess = computed(() => (course.value ? learningStore.hasActiveAccess(course.value.id) : false));
const isStaff = computed(
  () =>
    authStore.isAdmin ||
    Boolean(course.value && authStore.isTeacher && authStore.profile?.assignedCourseIds?.includes(course.value.id))
);

const accessCtx = computed(() => ({
  hasCourseAccess: hasCourseAccess.value,
  isStaff: isStaff.value,
  progressByLessonId: learningStore.progressByLesson,
  passedQuizIds: learningStore.passedQuizIds,
  approvedAssignmentIds: learningStore.approvedAssignmentIds
}));

const lessonsByModuleMap = computed<Record<string, CourseLesson[]>>(() => {
  const map: Record<string, CourseLesson[]> = {};
  for (const mod of modules.value) {
    map[mod.id] = catalogStore.getLessonsForModule(mod.id);
  }
  return map;
});

function isModuleSectionUnlocked(modIndex: number): boolean {
  return isModuleUnlocked(modIndex, modules.value, lessonsByModuleMap.value, accessCtx.value);
}

function toggleModuleSection(moduleId: string, modIndex: number) {
  if (!isModuleSectionUnlocked(modIndex)) {
    openModules[moduleId] = false;
    learningStore.showToast(
      hasCourseAccess.value
        ? 'Conclua todas as aulas (90%) e a avaliação do módulo anterior para abrir esta secção.'
        : 'Inscreva-se, active o curso e conclua o módulo anterior para abrir esta secção.'
    );
    return;
  }
  openModules[moduleId] = !openModules[moduleId];
}

function lessonUnlockState(lesson: CourseLesson) {
  return isLessonUnlocked(lesson, accessCtx.value);
}

const currentAccess = computed(() =>
  currentLesson.value
    ? lessonUnlockState(currentLesson.value)
    : { unlocked: false, reason: 'locked_enrollment' as const }
);

const currentProgress = computed(() =>
  currentLesson.value ? learningStore.progressByLesson[currentLesson.value.id] : undefined
);

const canProceedFromLesson = computed(() => Boolean(isStaff.value || currentProgress.value?.completed));

const completedLessonsCount = computed(
  () => lessons.value.filter((l) => Boolean(learningStore.progressByLesson[l.id]?.completed)).length
);

const courseCompletion = computed(() =>
  computeCourseCompletionPercent(lessons.value, learningStore.progressByLesson)
);

const watermarkText = computed(() => {
  if (!authStore.isSignedIn) return '';
  const num = authStore.profile?.studentNumber || 'VISITANTE';
  return `${authStore.displayName} · ${num}`;
});

const lockMessage = computed(() => {
  if (course.value && learningStore.isEnrollmentAccessExpired(course.value.id)) {
    return 'O tempo de acesso desta inscrição expirou. Renove a inscrição na página do curso para continuar.';
  }
  if (currentAccess.value.reason === 'locked_enrollment') {
    return 'Apenas as duas primeiras aulas estão disponíveis em pré-visualização sequencial gratuita. Inscreva-se e active o código de acesso para continuar.';
  }
  if (currentAccess.value.reason === 'locked_assignment') {
    return 'Submeta e obtenha aprovação do docente no trabalho de investigação do módulo anterior para desbloquear esta secção.';
  }
  if (currentAccess.value.reason === 'locked_quiz') {
    return 'Conclua com aprovação o questionário do módulo anterior para desbloquear esta secção.';
  }
  return 'Conclua a aula anterior com pelo menos 90% de visualização real para abrir esta aula.';
});

const existingCertificate = computed(() =>
  course.value ? learningStore.certificatesByCourse[course.value.id] : undefined
);

function lessonsForModule(moduleId: string): CourseLesson[] {
  return lessonsByModuleMap.value[moduleId] || [];
}

function formatModuleTitle(idx: number, title: string): string {
  return /^Módulo\s+\d+/i.test(title.trim()) ? title : `Módulo ${idx + 1}: ${title}`;
}

function moduleQuizUnlocked(moduleId: string): boolean {
  const mod = modules.value.find((m) => m.id === moduleId);
  if (!mod) return false;
  return isModuleQuizUnlocked(mod, lessonsForModule(moduleId), accessCtx.value);
}

function moduleAssignmentUnlocked(moduleId: string): boolean {
  const mod = modules.value.find((m) => m.id === moduleId);
  if (!mod) return false;
  return isModuleAssignmentUnlocked(mod, lessonsForModule(moduleId), accessCtx.value);
}

const requiredModuleQuizzes = computed(() =>
  modules.value
    .filter((m) => !isModuleAssignmentMode(m) && Boolean(m.quizId))
    .map((m) => ({ id: m.quizId as string }))
);

const requiredModuleAssignmentIds = computed(() =>
  modules.value
    .filter((m) => isModuleAssignmentMode(m))
    .map((m) => getModuleAssignmentId(m.id))
);

const finalExamUnlocked = computed(() =>
  isFinalExamUnlocked(lessons.value, requiredModuleQuizzes.value, accessCtx.value, requiredModuleAssignmentIds.value)
);

const finalAssignmentSubmission = computed(() =>
  course.value ? learningStore.submissionsByAssignmentId[getCourseFinalAssignmentId(course.value.id)] : undefined
);

const finalCompleted = computed(() => {
  if (!course.value) return false;
  if (isCourseFinalAssignmentMode(course.value)) {
    return Boolean(learningStore.approvedAssignmentIds[getCourseFinalAssignmentId(course.value.id)]);
  }
  return Boolean(learningStore.passedQuizIds[`${course.value.id}_final`]);
});

const canAttemptActiveQuiz = computed(() => {
  if (!activeQuiz.value) return false;
  if (activeQuiz.value.type === 'final') {
    return finalExamUnlocked.value;
  }
  if (!activeQuiz.value.moduleId) return false;
  return moduleQuizUnlocked(activeQuiz.value.moduleId);
});

const canAttemptActiveAssignment = computed(() => {
  if (!activeAssignment.value) return false;
  if (activeAssignment.value.scope === 'final') {
    return finalExamUnlocked.value;
  }
  if (!activeAssignment.value.moduleId) return false;
  return moduleAssignmentUnlocked(activeAssignment.value.moduleId);
});

const nextAction = computed<{ label: string; type: 'lesson' | 'quiz' | 'assignment'; id: string } | null>(() => {
  if (!currentLesson.value || !course.value) return null;
  const modLessons = lessonsForModule(currentLesson.value.moduleId);
  const isLastInModule = modLessons[modLessons.length - 1]?.id === currentLesson.value.id;
  const mod = modules.value.find((m) => m.id === currentLesson.value?.moduleId);

  if (isLastInModule && mod) {
    if (isModuleAssignmentMode(mod)) {
      return { label: 'Abrir trabalho de investigação do módulo', type: 'assignment', id: mod.id };
    }
    if (mod.quizId) {
      return { label: 'Abrir quiz do módulo', type: 'quiz', id: mod.quizId };
    }
  }
  const idx = lessons.value.findIndex((l) => l.id === currentLesson.value?.id);
  const nextL = lessons.value[idx + 1];
  if (nextL) {
    return { label: 'Próxima aula', type: 'lesson', id: nextL.id };
  }
  if (isCourseFinalAssignmentMode(course.value)) {
    return { label: 'Abrir trabalho final de investigação', type: 'assignment', id: 'FINAL' };
  }
  return { label: 'Abrir avaliação final', type: 'quiz', id: `${course.value.id}_final` };
});

async function loadLessonVideo() {
  activeYoutubeId.value = null;
  if (!currentLesson.value || !currentAccess.value.unlocked) return;
  if (currentLesson.value.freeYoutubeId) {
    activeYoutubeId.value = currentLesson.value.freeYoutubeId;
    return;
  }
  activeYoutubeId.value = await learningStore.fetchPrivateVideoId(currentLesson.value.id);
}

watch(
  () => [currentLesson.value?.id, currentAccess.value.unlocked, course.value?.id],
  async () => {
    if (currentLesson.value) {
      const mIdx = modules.value.findIndex((m) => m.id === currentLesson.value?.moduleId);
      if (mIdx >= 0 && isModuleSectionUnlocked(mIdx)) {
        openModules[currentLesson.value.moduleId] = true;
      }
    }
    modules.value.forEach((m, idx) => {
      if (!isModuleSectionUnlocked(idx)) {
        openModules[m.id] = false;
      }
    });
    await loadLessonVideo();
  },
  { immediate: true }
);

function selectLesson(lesson: CourseLesson) {
  if (!course.value) return;
  const state = lessonUnlockState(lesson);
  if (!state.unlocked) {
    learningStore.showToast(
      state.reason === 'locked_enrollment'
        ? 'Inscreva-se e active o código de acesso para abrir esta aula.'
        : state.reason === 'locked_assignment'
          ? 'Obtenha aprovação no trabalho de investigação do módulo anterior para abrir esta secção.'
          : state.reason === 'locked_quiz'
            ? 'Conclua o quiz do módulo anterior para abrir esta secção.'
            : 'Assista pelo menos 90% da aula anterior para abrir esta aula.'
    );
    return;
  }
  viewMode.value = 'lesson';
  router.push(`/curso/${course.value.slug}/aula/${lesson.id}`);
}

function buildModuleAssignmentState(mod: CourseModule, mIdx: number): ActiveAssignmentState {
  const defaultTitle = `Trabalho de investigação do Módulo ${mIdx + 1}: ${mod.title}`;
  const defaultInstructions =
    'Elabore um trabalho de investigação sobre os conteúdos abordados neste módulo, apresentando análise crítica, aplicação prática e conclusões. Pode escrever o resumo directamente abaixo e anexar uma ligação do Google Drive ou PDF.';
  return {
    id: getModuleAssignmentId(mod.id),
    moduleId: mod.id,
    scope: 'module',
    title: mod.assignmentTitle || defaultTitle,
    instructions: mod.assignmentInstructions || defaultInstructions,
    passingScore: mod.assignmentPassingScore || course.value?.passingScore || 70
  };
}

function openModuleAssignmentFromSidebar(mod: CourseModule, mIdx: number) {
  if (!isStaff.value && !moduleAssignmentUnlocked(mod.id)) {
    learningStore.showToast(
      hasCourseAccess.value
        ? 'Assista pelo menos 90% de todas as aulas deste módulo para submeter o trabalho de investigação.'
        : 'Inscreva-se e conclua todas as aulas deste módulo para realizar o trabalho de investigação.'
    );
    return;
  }
  viewMode.value = 'assignment';
  activeQuiz.value = null;
  activeAssignment.value = buildModuleAssignmentState(mod, mIdx);
}

function openPrevModuleAssignment(assignmentId: string) {
  const mIdx = modules.value.findIndex((m) => getModuleAssignmentId(m.id) === assignmentId);
  if (mIdx < 0) return;
  const mod = modules.value[mIdx];
  openModuleAssignmentFromSidebar(mod, mIdx);
}

async function openModuleQuizFromSidebar(moduleId: string, quizId: string) {
  if (!isStaff.value && !moduleQuizUnlocked(moduleId)) {
    learningStore.showToast(
      hasCourseAccess.value
        ? 'Assista pelo menos 90% de todas as aulas deste módulo para desbloquear o quiz.'
        : 'Inscreva-se e conclua todas as aulas deste módulo para realizar o quiz.'
    );
    return;
  }
  await openQuizView(quizId);
}

async function openFinalExamFromSidebar() {
  if (!course.value) return;
  if (!isStaff.value && !finalExamUnlocked.value) {
    learningStore.showToast('Conclua todas as aulas (90%) e todas as avaliações dos módulos anteriores para abrir a etapa final.');
    return;
  }
  if (isCourseFinalAssignmentMode(course.value)) {
    viewMode.value = 'assignment';
    activeQuiz.value = null;
    activeAssignment.value = {
      id: getCourseFinalAssignmentId(course.value.id),
      moduleId: null,
      scope: 'final',
      title: course.value.finalAssignmentTitle || `Trabalho final de investigação: ${course.value.title}`,
      instructions:
        course.value.finalAssignmentInstructions ||
        'Desenvolva um trabalho de investigação final integrando as competências adquiridas ao longo de todos os módulos deste curso.',
      passingScore: course.value.passingScore
    };
    return;
  }
  await openQuizView(`${course.value.id}_final`);
}

async function openQuizView(quizId: string) {
  viewMode.value = 'quiz';
  activeAssignment.value = null;
  activeQuiz.value = await learningStore.fetchQuiz(quizId);
}

function goToNextAction() {
  if (!nextAction.value || !canProceedFromLesson.value) return;
  if (nextAction.value.type === 'lesson') {
    const targetLesson = lessons.value.find((l) => l.id === nextAction.value?.id);
    if (targetLesson) {
      selectLesson(targetLesson);
    }
  } else if (nextAction.value.type === 'assignment') {
    if (nextAction.value.id === 'FINAL') {
      openFinalExamFromSidebar();
    } else {
      const mIdx = modules.value.findIndex((m) => m.id === nextAction.value?.id);
      if (mIdx >= 0) {
        openModuleAssignmentFromSidebar(modules.value[mIdx], mIdx);
      }
    }
  } else {
    openQuizView(nextAction.value.id);
  }
}

async function onPlayerProgress(payload: {
  watchedSeconds: number;
  durationSeconds: number;
  percent: number;
  completed: boolean;
}) {
  if (!course.value || !currentLesson.value || !currentAccess.value.unlocked) return;
  await learningStore.saveLessonProgress({
    courseId: course.value.id,
    moduleId: currentLesson.value.moduleId,
    lessonId: currentLesson.value.id,
    lessonOrder: currentLesson.value.globalOrder,
    watchedSeconds: payload.watchedSeconds,
    durationSeconds: payload.durationSeconds,
    percent: payload.percent,
    completed: payload.completed
  });
}

function onQuizCompleted(_attempt: QuizAttempt) {
  // Listener actualiza estado em tempo real
}

async function handleIssueAndDownloadCertificate() {
  if (!course.value) return;
  issuingCert.value = true;
  try {
    let bestScore = course.value.passingScore;
    if (activeQuiz.value) {
      const attempts = learningStore.attemptsByQuiz[activeQuiz.value.id] || [];
      bestScore = attempts.reduce((m, a) => Math.max(m, a.score), activeQuiz.value.passingScore);
    } else if (activeAssignment.value?.scope === 'final') {
      const sub = learningStore.submissionsByAssignmentId[activeAssignment.value.id];
      if (typeof sub?.score === 'number') {
        bestScore = sub.score;
      }
    }
    const cert = existingCertificate.value || (await learningStore.issueCourseCertificate(course.value, bestScore));
    await downloadCertificatePdf(cert, window.location.origin);
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao emitir certificado.');
  } finally {
    issuingCert.value = false;
  }
}
</script>
