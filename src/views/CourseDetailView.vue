<template>
  <div v-if="!course" class="max-w-[1180px] mx-auto px-4 py-16 text-center">
    <h1 class="text-2xl font-bold text-[#1c1d1f]">Curso não encontrado</h1>
    <RouterLink to="/catalogo" class="mt-4 inline-block px-5 py-2.5 text-sm font-bold bg-[#1c1d1f] text-white rounded-md">
      Voltar ao catálogo
    </RouterLink>
  </div>

  <div v-else>
    <!-- CABEÇALHO ESCURO ESTILO UDEMY -->
    <section class="bg-[#1c1d1f] text-white py-8 sm:py-10 px-4 sm:px-6">
      <div class="max-w-[1180px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-8">
          <div class="text-xs font-semibold text-[#c0c4fc] flex flex-wrap items-center gap-2">
            <RouterLink to="/catalogo" class="hover:underline">Catálogo</RouterLink>
            <span>/</span>
            <span>{{ categoryLabel }}</span>
          </div>

          <h1 class="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
            {{ course.title }}
          </h1>
          <p class="mt-3 text-sm sm:text-base text-[#d1d7dc] leading-relaxed">
            {{ course.subtitle }}
          </p>

          <div class="mt-4 flex flex-wrap items-center gap-3 text-xs sm:text-sm tabular-nums">
            <span v-if="course.badge" class="bg-[#eceb98] text-[#3d3c0a] font-bold px-2 py-0.5 rounded">
              {{ course.badge }}
            </span>
            <span class="font-bold text-[#f3ca8c]">{{ course.rating.toFixed(1) }}</span>
            <span class="text-[#d1d7dc]">({{ course.reviewsCount }} avaliações)</span>
            <span class="text-[#d1d7dc]">{{ course.studentsCount.toLocaleString('pt-MZ') }} estudantes</span>
            <span class="text-[#d1d7dc]">Carga horária: {{ course.durationHours }}h</span>
          </div>

          <p class="mt-3 text-xs text-[#d1d7dc]">
            Instituição: <strong class="text-white">Dondza Educacional</strong> · Idioma: Português (Moçambique)
          </p>
        </div>

        <div class="lg:col-span-4 bg-white text-[#1c1d1f] rounded-lg border border-[#d1d7dc] overflow-hidden shadow-md">
          <div class="aspect-video bg-[#1c1d1f] relative overflow-hidden">
            <template v-if="previewPlaying && previewVideoId">
              <iframe
                :src="`https://www.youtube-nocookie.com/embed/${previewVideoId}?autoplay=1&rel=0&modestbranding=1`"
                title="Vídeo de pré-visualização do curso"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowfullscreen
                class="w-full h-full border-0"
              />
              <button
                type="button"
                class="absolute top-2 right-2 px-2.5 py-1 text-[11px] font-bold bg-black/80 text-white rounded hover:bg-black cursor-pointer"
                @click="previewPlaying = false"
              >
                Fechar pré-visualização
              </button>
            </template>

            <template v-else>
              <img
                v-if="course.imageUrl"
                :src="course.imageUrl"
                :alt="course.title"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover"
              />
              <div
                v-else
                class="w-full h-full bg-gradient-to-br from-[#1c1d1f] to-[#007981] text-white p-4 flex items-end"
              >
                <span class="text-sm font-bold">{{ course.title }}</span>
              </div>

              <button
                v-if="previewVideoId"
                type="button"
                aria-label="Pré-visualizar este curso"
                class="absolute inset-0 bg-black/35 hover:bg-black/45 transition-colors flex flex-col items-center justify-center gap-2 text-white cursor-pointer group"
                @click="previewPlaying = true"
              >
                <span class="w-14 h-14 rounded-full bg-white text-[#1c1d1f] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                  <Play class="w-6 h-6 fill-current ml-0.5" />
                </span>
                <span class="text-xs font-extrabold tracking-wide bg-black/75 px-3 py-1 rounded">
                  Pré-visualizar este curso
                </span>
              </button>
            </template>
          </div>
          <div class="p-5 space-y-4">
            <div class="flex items-baseline justify-between">
              <strong class="text-2xl font-extrabold text-[#1c1d1f] tabular-nums">
                {{ course.priceMzn.toLocaleString('pt-MZ') }} MZN
              </strong>
              <span class="text-xs font-semibold text-[#007981]">Certificado incluído</span>
            </div>

            <!-- ESTADO DO ACESSO DO UTILIZADOR -->
            <template v-if="hasAccess || authStore.isAdmin || isAssignedTeacher">
              <RouterLink
                :to="`/curso/${course.slug}/aula/${resumeLessonId}`"
                class="w-full block text-center px-4 py-3 text-sm font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8]"
              >
                {{ hasAccess ? 'Aceder às aulas do curso' : 'Pré-visualizar como docente' }}
              </RouterLink>
              <div v-if="hasAccess" class="text-xs text-[#1e6055] font-semibold text-center space-y-0.5 tabular-nums">
                <div>Progresso actual: {{ progressPercent }}%</div>
                <div v-if="expiresAtLabel" class="text-[11px] text-[#007981]">
                  Acesso válido até {{ expiresAtLabel }}
                </div>
              </div>
            </template>

            <template v-else-if="isExpired">
              <div class="p-3 bg-[#fdf2f0] border border-[#b32d0f] rounded-md text-xs text-[#b32d0f] space-y-1.5">
                <p class="font-bold">Tempo de inscrição expirado</p>
                <p v-if="expiresAtLabel">O acesso expirou em {{ expiresAtLabel }}.</p>
                <p>Efectue uma nova inscrição para voltar a desbloquear todas as aulas.</p>
              </div>
              <button
                type="button"
                class="w-full px-4 py-3 text-sm font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8] cursor-pointer"
                @click="startEnrollmentFlow"
              >
                Renovar inscrição neste curso
              </button>
              <RouterLink
                v-if="firstLesson"
                :to="`/curso/${course.slug}/aula/${firstLesson.id}`"
                class="w-full block text-center px-3 py-2.5 text-xs sm:text-[13px] font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-[#f7f9fa]"
              >
                Assistir às 2 aulas gratuitas do Módulo 1
              </RouterLink>
            </template>

            <template v-else-if="enrollment?.status === 'confirmed' && !enrollment.activated">
              <div class="p-3 bg-[#e8f6f3] border border-[#0097a1] rounded-md text-xs text-[#1e6055] space-y-2">
                <p class="font-bold">Inscrição confirmada pela administração.</p>
                <p>Introduza o código de acesso de 8 caracteres fornecido pela equipa.</p>
                <form class="flex gap-2" @submit.prevent="handleActivateCode">
                  <input
                    v-model="accessCodeInput"
                    type="text"
                    maxlength="8"
                    required
                    placeholder="EX: A1B2C3D4"
                    class="flex-1 min-w-0 border border-[#0097a1] rounded px-2.5 py-1.5 text-xs font-mono uppercase bg-white text-[#1c1d1f]"
                  />
                  <button
                    type="submit"
                    :disabled="activatingCode"
                    class="px-3 py-1.5 text-xs font-bold bg-[#1c1d1f] text-white rounded cursor-pointer"
                  >
                    {{ activatingCode ? 'A activar' : 'Activar' }}
                  </button>
                </form>
                <p v-if="codeError" class="text-[#b32d0f] font-semibold">{{ codeError }}</p>
              </div>
            </template>

            <template v-else-if="enrollment?.status === 'pending'">
              <div class="p-3 bg-[#fef7e0] border border-[#b4690e] rounded-md text-xs text-[#734206] space-y-1">
                <p class="font-bold">Pedido de inscrição pendente</p>
                <p>Referência submetida: <span class="font-mono">{{ enrollment.paymentRef }}</span></p>
                <p>Assim que a administração confirmar o pagamento receberá o código de acesso.</p>
              </div>
            </template>

            <template v-else>
              <button
                type="button"
                class="w-full px-4 py-3 text-sm font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8] cursor-pointer"
                @click="startEnrollmentFlow"
              >
                Inscrever-me neste curso
              </button>
              <RouterLink
                v-if="firstLesson"
                :to="`/curso/${course.slug}/aula/${firstLesson.id}`"
                class="w-full block text-center px-3 py-2.5 text-xs sm:text-[13px] font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-[#f7f9fa]"
              >
                Assistir às 2 aulas gratuitas do Módulo 1
              </RouterLink>
            </template>

            <ul class="text-xs text-[#6a6f73] space-y-1.5 pt-2 border-t border-[#d1d7dc]">
              <li>{{ modules.length }} módulos estruturados</li>
              <li>{{ lessons.length }} aulas em vídeo sequenciais</li>
              <li>2 aulas gratuitas no Módulo 1</li>
              <li v-if="hasAnyStudyGuide">Guias de estudo e plano temático para download directo</li>
              <li>Validade: <strong class="text-[#1c1d1f]">{{ accessDurationLabel }}</strong></li>
              <li>{{ isCourseFinalAssignmentMode(course) ? 'Trabalhos de investigação e projecto final' : 'Avaliações de módulo e avaliação final' }}</li>
              <li>Certificado PDF verificável por código QR</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- CORPO DA PÁGINA -->
    <div class="max-w-[1180px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div class="lg:col-span-8 space-y-8">
        <!-- O QUE VAI APRENDER -->
        <section class="border border-[#d1d7dc] rounded-lg p-6 bg-white">
          <h2 class="text-xl font-extrabold text-[#1c1d1f] mb-4">O que vai aprender</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#1c1d1f]">
            <div v-for="(item, idx) in course.outcomes" :key="idx" class="flex items-start gap-2.5">
              <Check class="w-4 h-4 text-[#007981] shrink-0 mt-0.5" />
              <span>{{ item }}</span>
            </div>
          </div>
        </section>

        <!-- DESCRIÇÃO -->
        <section>
          <h2 class="text-xl font-extrabold text-[#1c1d1f] mb-3">Descrição do curso</h2>
          <p class="text-sm text-[#3e4143] leading-relaxed">{{ course.description }}</p>
          <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="bg-[#f7f9fa] border border-[#d1d7dc] rounded-lg p-4">
              <h3 class="text-sm font-bold text-[#1c1d1f] mb-1.5">Requisitos</h3>
              <p class="text-xs text-[#6a6f73] leading-relaxed">{{ course.requirements }}</p>
            </div>
            <div class="bg-[#f7f9fa] border border-[#d1d7dc] rounded-lg p-4">
              <h3 class="text-sm font-bold text-[#1c1d1f] mb-1.5">Destinatários</h3>
              <ul class="text-xs text-[#6a6f73] space-y-1 list-disc pl-4">
                <li v-for="(aud, i) in course.audience" :key="i">{{ aud }}</li>
              </ul>
            </div>
          </div>
        </section>

        <!-- CURRÍCULO EM ACORDEÃO -->
        <section>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 class="text-xl font-extrabold text-[#1c1d1f]">Currículo do curso</h2>
            <span class="text-xs text-[#6a6f73] tabular-nums">
              {{ modules.length }} módulos · {{ lessons.length }} aulas · {{ course.durationHours }} horas
            </span>
          </div>

          <!-- GUIA DE ESTUDO E PLANO TEMÁTICO GERAL DO CURSO -->
          <div
            v-if="courseGuideLink.valid"
            class="mb-4 p-4 rounded-lg border border-[#0097a1] bg-[#e8f6f3] flex flex-wrap items-center justify-between gap-3"
          >
            <div class="flex items-start gap-2.5 min-w-0">
              <FileText class="w-5 h-5 text-[#007981] shrink-0 mt-0.5" />
              <div class="min-w-0">
                <div class="text-sm font-bold text-[#1c1d1f]">
                  {{ course.studyGuideTitle || 'Guia de estudo e plano temático do curso' }}
                </div>
                <p class="text-xs text-[#1e6055]">
                  Documento de apoio disponível para download directo para o seu computador.
                </p>
              </div>
            </div>
            <a
              :href="courseGuideLink.downloadUrl"
              download
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#007981] text-white rounded-md hover:bg-[#006168] shrink-0"
            >
              <Download class="w-4 h-4" />
              <span>Descarregar guia de estudo</span>
            </a>
          </div>

          <div class="border border-[#d1d7dc] rounded-lg divide-y divide-[#d1d7dc] overflow-hidden bg-white">
            <div v-for="(mod, mIdx) in modules" :key="mod.id">
              <button
                type="button"
                class="w-full px-4 py-3.5 bg-[#f7f9fa] hover:bg-[#eef2f5] flex items-center justify-between gap-3 text-left cursor-pointer"
                @click="toggleModule(mod.id)"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <ChevronDown
                    class="w-4 h-4 text-[#1c1d1f] shrink-0 transition-transform"
                    :class="openModules[mod.id] ? 'rotate-180' : ''"
                  />
                  <span class="text-sm font-bold text-[#1c1d1f] truncate">
                    {{ formatModuleTitle(mIdx, mod.title) }}
                  </span>
                </div>
                <span class="text-xs text-[#6a6f73] shrink-0 tabular-nums flex items-center gap-1.5">
                  <Lock v-if="!moduleSectionUnlocked(mIdx)" class="w-3.5 h-3.5 text-[#6a6f73]" />
                  <span>{{ lessonsForModule(mod.id).length }} aulas</span>
                </span>
              </button>

              <div v-if="openModules[mod.id]" class="divide-y divide-[#d1d7dc]">
                <!-- APRESENTAÇÃO DO MÓDULO E GUIA DE ESTUDO / PLANO TEMÁTICO -->
                <div
                  v-if="mod.description || moduleGuideLink(mod).valid"
                  class="px-5 py-3 bg-[#f9fbfb] flex flex-wrap items-center justify-between gap-3"
                >
                  <div class="min-w-0 flex-1">
                    <div class="text-[11px] font-bold uppercase tracking-wide text-[#007981]">
                      Apresentação do módulo · Plano temático e guia de estudo
                    </div>
                    <p v-if="mod.description" class="text-xs text-[#3e4143] mt-0.5 leading-relaxed">
                      {{ mod.description }}
                    </p>
                  </div>
                  <template v-if="moduleGuideLink(mod).valid">
                    <a
                      v-if="mIdx === 0 || moduleSectionUnlocked(mIdx)"
                      :href="moduleGuideLink(mod).downloadUrl"
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#1c1d1f] text-white rounded hover:bg-black shrink-0"
                    >
                      <Download class="w-3.5 h-3.5" />
                      <span>{{ mod.studyGuideTitle || 'Descarregar plano do módulo' }}</span>
                    </a>
                    <span v-else class="text-[11px] text-[#6a6f73] font-semibold shrink-0 flex items-center gap-1">
                      <Lock class="w-3.5 h-3.5" />
                      <span>Guia disponível ao desbloquear módulo</span>
                    </span>
                  </template>
                </div>

                <RouterLink
                  v-for="lesson in lessonsForModule(mod.id)"
                  :key="lesson.id"
                  :to="`/curso/${course.slug}/aula/${lesson.id}`"
                  class="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#f7f9fa] transition-colors"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2
                      v-if="learningStore.progressByLesson[lesson.id]?.completed"
                      class="w-4 h-4 text-[#1e6055] shrink-0"
                    />
                    <PlayCircle
                      v-else-if="lessonState(lesson).unlocked"
                      class="w-4 h-4 text-[#007981] shrink-0"
                    />
                    <Lock v-else class="w-4 h-4 text-[#6a6f73] shrink-0" />
                    <span class="text-xs sm:text-sm truncate" :class="lessonState(lesson).unlocked ? 'text-[#1c1d1f]' : 'text-[#6a6f73]'">
                      {{ lesson.globalOrder }}. {{ lesson.title }}
                    </span>
                  </div>

                  <div class="flex items-center gap-3 shrink-0 text-xs tabular-nums">
                    <span v-if="lesson.isFreePreview && lessonState(lesson).unlocked" class="text-[#007981] font-bold">Gratuita</span>
                    <span v-else-if="lesson.isFreePreview" class="text-[#6a6f73] font-semibold">Pré-visualização</span>
                    <span class="text-[#6a6f73]">{{ formatDuration(lesson.durationSeconds) }}</span>
                  </div>
                </RouterLink>

                <div v-if="isModuleAssignmentMode(mod)" class="px-5 py-2.5 bg-[#fafbfc] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6a6f73]">
                  <span class="font-semibold text-[#1c1d1f]">
                    Trabalho de investigação do Módulo {{ mIdx + 1 }}
                    <span v-if="mod.assignmentTitle" class="font-normal text-[#6a6f73]"> · {{ mod.assignmentTitle }}</span>
                  </span>
                  <span v-if="learningStore.approvedAssignmentIds[getModuleAssignmentId(mod.id)]" class="text-[#1e6055] font-bold">Aprovado</span>
                  <span v-else class="text-[#6a6f73]">Obrigatório para abrir o módulo seguinte</span>
                </div>
                <div v-else-if="mod.quizId" class="px-5 py-2.5 bg-[#fafbfc] flex items-center justify-between text-xs text-[#6a6f73]">
                  <span>Questionário de validação do Módulo {{ mIdx + 1 }}</span>
                  <span v-if="learningStore.passedQuizIds[mod.quizId]" class="text-[#1e6055] font-bold">Aprovado</span>
                  <span v-else class="text-[#6a6f73]">Obrigatório para abrir o módulo seguinte</span>
                </div>
              </div>
            </div>

            <!-- TRABALHO / AVALIAÇÃO FINAL DO CURSO -->
            <div class="px-4 py-3 bg-[#f7f9fa] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="font-bold text-[#1c1d1f]">
                {{
                  isCourseFinalAssignmentMode(course)
                    ? `Conclusão final: ${course.finalAssignmentTitle || 'Trabalho de investigação final'}`
                    : 'Conclusão final: Avaliação final e certificado PDF'
                }}
              </div>
              <span
                v-if="
                  isCourseFinalAssignmentMode(course)
                    ? learningStore.approvedAssignmentIds[getCourseFinalAssignmentId(course.id)]
                    : learningStore.passedQuizIds[`${course.id}_final`]
                "
                class="text-[#1e6055] font-bold"
              >
                Aprovado
              </span>
              <span v-else class="text-[#6a6f73]">Obrigatório para emissão do certificado</span>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- MODAL DE INSCRIÇÃO E PAGAMENTO -->
    <div
      v-if="enrollModalOpen"
      class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      @click.self="enrollModalOpen = false"
    >
      <div class="bg-white border border-[#d1d7dc] rounded-lg max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 class="text-lg font-bold text-[#1c1d1f]">Inscrição em {{ course.title }}</h2>
        <p class="mt-1 text-xs text-[#6a6f73] tabular-nums">
          Valor do curso: <strong class="text-[#1c1d1f]">{{ course.priceMzn.toLocaleString('pt-MZ') }} MZN</strong>
        </p>

        <div class="mt-4 p-4 rounded-md bg-[#f7f9fa] border border-[#d1d7dc] text-xs text-[#1c1d1f] leading-relaxed">
          <strong class="block mb-1 text-[#007981]">Instruções de pagamento</strong>
          <p class="whitespace-pre-line">{{ catalogStore.settings.paymentInstructions }}</p>
        </div>

        <form class="mt-4 space-y-3" @submit.prevent="submitEnrollmentForm">
          <div>
            <label for="enroll-method" class="block text-xs font-bold text-[#1c1d1f] mb-1">Método de pagamento *</label>
            <select
              id="enroll-method"
              v-model="enrollForm.paymentMethod"
              required
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white"
            >
              <option value="M-Pesa">M-Pesa</option>
              <option value="e-Mola">e-Mola</option>
              <option value="Transferência bancária">Transferência bancária</option>
              <option value="Outro">Outro</option>
            </select>
          </div>
          <div>
            <label for="enroll-ref" class="block text-xs font-bold text-[#1c1d1f] mb-1">Referência do pagamento *</label>
            <input
              id="enroll-ref"
              v-model="enrollForm.paymentRef"
              type="text"
              required
              maxlength="120"
              placeholder="Introduza o código da transacção ou referência do talão"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label for="enroll-notes" class="block text-xs font-bold text-[#1c1d1f] mb-1">Observações adicionais</label>
            <textarea
              id="enroll-notes"
              v-model="enrollForm.notes"
              rows="2"
              maxlength="1000"
              placeholder="Número remetente ou data da transferência"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
            />
          </div>

          <p v-if="enrollError" class="text-xs font-semibold text-[#b32d0f]">{{ enrollError }}</p>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded-md cursor-pointer"
              @click="enrollModalOpen = false"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="submittingEnroll"
              class="px-4 py-2 text-xs font-bold bg-[#a435f0] text-white rounded-md cursor-pointer disabled:opacity-60"
            >
              {{ submittingEnroll ? 'A submeter' : 'Confirmar referência de pagamento' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Check, CheckCircle2, ChevronDown, Download, FileText, Lock, Play, PlayCircle } from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth';
import { useCatalogStore } from '../stores/catalog';
import { useLearningStore } from '../stores/learning';
import type { CourseLesson, CourseModule } from '../types/lms';
import {
  computeCourseCompletionPercent,
  formatAccessDuration,
  formatDuration,
  getCourseFinalAssignmentId,
  getModuleAssignmentId,
  isCourseFinalAssignmentMode,
  isLessonUnlocked,
  isModuleAssignmentMode,
  isModuleUnlocked,
  normalizeDownloadUrl,
  resolveCoursePreviewYoutubeId
} from '../utils/lmsLogic';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const catalogStore = useCatalogStore();
const learningStore = useLearningStore();

const course = computed(() => catalogStore.getCourseBySlug(String(route.params.slug || '')));
const modules = computed(() => (course.value ? catalogStore.getModulesForCourse(course.value.id) : []));
const lessons = computed(() => (course.value ? catalogStore.getLessonsForCourse(course.value.id) : []));
const firstLesson = computed(() => lessons.value[0]);

const previewPlaying = ref(false);
const previewVideoId = computed(() => resolveCoursePreviewYoutubeId(course.value, firstLesson.value));
const courseGuideLink = computed(() => normalizeDownloadUrl(course.value?.studyGuideUrl));
const hasAnyStudyGuide = computed(
  () => courseGuideLink.value.valid || modules.value.some((m) => normalizeDownloadUrl(m.studyGuideUrl).valid)
);

function moduleGuideLink(mod: CourseModule) {
  return normalizeDownloadUrl(mod.studyGuideUrl);
}

watch(
  () => course.value?.id,
  () => {
    previewPlaying.value = false;
  }
);

const openModules = reactive<Record<string, boolean>>({});
watch(
  modules,
  (list) => {
    if (list.length > 0 && Object.keys(openModules).length === 0) {
      openModules[list[0].id] = true;
    }
  },
  { immediate: true }
);

function toggleModule(id: string) {
  openModules[id] = !openModules[id];
}

function lessonsForModule(moduleId: string): CourseLesson[] {
  return catalogStore.getLessonsForModule(moduleId);
}

function formatModuleTitle(idx: number, title: string): string {
  return /^Módulo\s+\d+/i.test(title.trim()) ? title : `Módulo ${idx + 1}: ${title}`;
}

const categoryLabel = computed(() => {
  if (!course.value) return '';
  if (course.value.category === 'operacoes') return 'Operações e Segurança';
  if (course.value.category === 'negocios') return 'Negócios e Pessoas';
  return 'Normas ISO e Qualidade';
});

const enrollment = computed(() => (course.value ? learningStore.enrollments[course.value.id] : undefined));
const hasAccess = computed(() => (course.value ? learningStore.hasActiveAccess(course.value.id) : false));
const isExpired = computed(() => (course.value ? learningStore.isEnrollmentAccessExpired(course.value.id) : false));
const accessDurationLabel = computed(() => formatAccessDuration(course.value?.accessDurationMinutes));
const expiresAtLabel = computed(() => {
  if (!course.value) return '';
  const ms = learningStore.getEnrollmentExpiresAtMs(course.value.id);
  return ms ? new Date(ms).toLocaleString('pt-PT') : '';
});
const isAssignedTeacher = computed(
  () => Boolean(course.value && authStore.isTeacher && authStore.profile?.assignedCourseIds?.includes(course.value.id))
);

const progressPercent = computed(() =>
  computeCourseCompletionPercent(lessons.value, learningStore.progressByLesson)
);

const resumeLessonId = computed(() => {
  const nextIncomplete = lessons.value.find((l) => !learningStore.progressByLesson[l.id]?.completed);
  return nextIncomplete?.id || firstLesson.value?.id || '';
});

const lessonsByModuleMap = computed<Record<string, CourseLesson[]>>(() => {
  const map: Record<string, CourseLesson[]> = {};
  for (const mod of modules.value) {
    map[mod.id] = lessonsForModule(mod.id);
  }
  return map;
});

function accessContext() {
  return {
    hasCourseAccess: hasAccess.value,
    isStaff: authStore.isAdmin || isAssignedTeacher.value,
    progressByLessonId: learningStore.progressByLesson,
    passedQuizIds: learningStore.passedQuizIds,
    approvedAssignmentIds: learningStore.approvedAssignmentIds
  };
}

function moduleSectionUnlocked(modIndex: number): boolean {
  return isModuleUnlocked(modIndex, modules.value, lessonsByModuleMap.value, accessContext());
}

function lessonState(lesson: CourseLesson) {
  return isLessonUnlocked(lesson, accessContext());
}

// ACTIVAR CÓDIGO
const accessCodeInput = ref('');
const activatingCode = ref(false);
const codeError = ref('');

async function handleActivateCode() {
  if (!course.value) return;
  codeError.value = '';
  activatingCode.value = true;
  try {
    await learningStore.activateAccessCode(course.value.id, accessCodeInput.value);
    accessCodeInput.value = '';
  } catch (err) {
    codeError.value = err instanceof Error ? err.message : 'Código inválido.';
  } finally {
    activatingCode.value = false;
  }
}

// MODAL DE INSCRIÇÃO
const enrollModalOpen = ref(false);
const submittingEnroll = ref(false);
const enrollError = ref('');
const enrollForm = reactive({
  paymentMethod: 'M-Pesa',
  paymentRef: '',
  notes: ''
});

function startEnrollmentFlow() {
  if (!authStore.isSignedIn) {
    router.push({ path: '/entrar', query: { redirect: route.fullPath } });
    return;
  }
  if (!authStore.isActiveStudent) {
    learningStore.showToast('A sua conta ainda aguarda aprovação da administração para efectuar inscrições.');
    router.push('/painel');
    return;
  }
  enrollError.value = '';
  enrollModalOpen.value = true;
}

async function submitEnrollmentForm() {
  if (!course.value) return;
  if (enrollForm.paymentRef.trim().length < 2) {
    enrollError.value = 'Introduza a referência válida do seu pagamento.';
    return;
  }
  submittingEnroll.value = true;
  enrollError.value = '';
  try {
    await learningStore.submitEnrollment({
      course: course.value,
      paymentMethod: enrollForm.paymentMethod,
      paymentRef: enrollForm.paymentRef,
      notes: enrollForm.notes
    });
    enrollModalOpen.value = false;
    enrollForm.paymentRef = '';
    enrollForm.notes = '';
  } catch (err) {
    enrollError.value = err instanceof Error ? err.message : 'Erro ao registar inscrição.';
  } finally {
    submittingEnroll.value = false;
  }
}
</script>
