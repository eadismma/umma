<template>
  <div class="space-y-6">
    <div v-if="courses.length === 0" class="bg-white border border-[#d1d7dc] rounded-lg p-6 text-sm text-[#6a6f73]">
      Não existem cursos disponíveis para edição neste momento.
    </div>

    <template v-else>
      <div class="bg-white border border-[#d1d7dc] rounded-lg p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div class="flex-1 min-w-[240px]">
          <label for="curriculum-course-select" class="block text-xs font-bold text-[#6a6f73] uppercase tracking-wide mb-1">
            Seleccionar curso para gerir currículo e progresso
          </label>
          <select
            id="curriculum-course-select"
            v-model="selectedCourseId"
            class="w-full max-w-md border border-[#d1d7dc] rounded-md px-3 py-2 text-sm font-semibold text-[#1c1d1f] bg-white"
          >
            <option v-for="c in courses" :key="c.id" :value="c.id">
              {{ c.title }} ({{ c.priceMzn.toLocaleString('pt-MZ') }} MZN)
            </option>
          </select>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="px-3.5 py-2 text-xs font-bold rounded-md border cursor-pointer"
            :class="subTab === 'curriculum' ? 'bg-[#1c1d1f] text-white border-[#1c1d1f]' : 'bg-white text-[#1c1d1f] border-[#d1d7dc]'"
            @click="subTab = 'curriculum'"
          >
            Módulos, aulas e guias
          </button>
          <button
            type="button"
            class="px-3.5 py-2 text-xs font-bold rounded-md border cursor-pointer flex items-center gap-1.5"
            :class="subTab === 'assignments' ? 'bg-[#1c1d1f] text-white border-[#1c1d1f]' : 'bg-white text-[#1c1d1f] border-[#d1d7dc]'"
            @click="loadSubmittedAssignments"
          >
            <span>Trabalhos submetidos</span>
            <span
              v-if="pendingSubmissionsCount > 0"
              class="px-1.5 py-0.5 text-[10px] rounded bg-[#b4690e] text-white tabular-nums"
            >
              {{ pendingSubmissionsCount }}
            </span>
          </button>
          <button
            type="button"
            class="px-3.5 py-2 text-xs font-bold rounded-md border cursor-pointer"
            :class="subTab === 'progress' ? 'bg-[#1c1d1f] text-white border-[#1c1d1f]' : 'bg-white text-[#1c1d1f] border-[#d1d7dc]'"
            @click="loadStudentProgress"
          >
            Progresso dos estudantes
          </button>
        </div>
      </div>

      <!-- SUB-ABA 1: CURRÍCULO -->
      <div v-if="subTab === 'curriculum' && selectedCourse" class="space-y-5">
        <!-- CONFIGURAÇÕES DO DOCENTE: PRÉ-VISUALIZAÇÃO, TEMPO DE INSCRIÇÃO E GUIA DE ESTUDO -->
        <div class="bg-white border border-[#d1d7dc] rounded-lg p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-[#1c1d1f]">Pré-visualização, validade e guia de estudo do curso</h3>
              <p class="text-xs text-[#6a6f73]">
                Defina o vídeo exibido na secção do preço, o tempo de validade da inscrição e o plano temático / guia de estudo (Google Drive ou PDF).
              </p>
            </div>
            <RouterLink
              :to="`/curso/${selectedCourse.slug}`"
              class="text-xs font-bold text-[#007981] hover:underline"
            >
              Ver página pública do curso
            </RouterLink>
          </div>

          <form class="space-y-4" @submit.prevent="saveCourseSettings">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div class="lg:col-span-6">
                <label class="block text-xs font-bold text-[#1c1d1f] mb-1">
                  Vídeo de pré-visualização (ligação ou ID do YouTube)
                </label>
                <input
                  v-model="courseSettingsForm.previewInput"
                  type="text"
                  placeholder="https://youtu.be/... ou ID (deixe vazio para usar a aula 1)"
                  class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-xs bg-white"
                />
                <p v-if="extractedCoursePreviewId" class="text-[11px] text-[#1e6055] font-mono mt-1">
                  ID válido: {{ extractedCoursePreviewId }}
                </p>
                <p v-else-if="courseSettingsForm.previewInput.trim()" class="text-[11px] text-[#b32d0f] mt-1">
                  Ligação ou ID do YouTube inválido.
                </p>
                <p v-else class="text-[11px] text-[#6a6f73] mt-1">
                  Sem vídeo próprio definido será usada automaticamente a primeira aula do Módulo 1.
                </p>
              </div>

              <div class="lg:col-span-6">
                <AccessDurationField
                  v-model="courseSettingsForm.accessDurationMinutes"
                  label="Tempo de inscrição (validade após activação)"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-3 border-t border-[#d1d7dc]">
              <div class="lg:col-span-6">
                <label class="block text-xs font-bold text-[#1c1d1f] mb-1">
                  Guia de estudo / Plano temático do curso (link Google Drive ou PDF)
                </label>
                <input
                  v-model="courseSettingsForm.studyGuideUrl"
                  type="url"
                  maxlength="600"
                  placeholder="https://drive.google.com/file/d/... (opcional)"
                  class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-xs bg-white"
                />
                <p v-if="normalizedCourseStudyGuide.valid && normalizedCourseStudyGuide.isGoogleDrive" class="text-[11px] text-[#1e6055] mt-1 font-semibold">
                  Ligação Google Drive convertida automaticamente para download directo.
                </p>
                <p v-else-if="normalizedCourseStudyGuide.valid" class="text-[11px] text-[#1e6055] mt-1 font-semibold">
                  Ligação HTTPS válida para download directo.
                </p>
                <p v-else-if="courseSettingsForm.studyGuideUrl.trim()" class="text-[11px] text-[#b32d0f] mt-1">
                  A ligação deve iniciar por https:// ou http://.
                </p>
              </div>

              <div class="lg:col-span-4">
                <label class="block text-xs font-bold text-[#1c1d1f] mb-1">
                  Título do botão do guia do curso (opcional)
                </label>
                <input
                  v-model="courseSettingsForm.studyGuideTitle"
                  type="text"
                  maxlength="150"
                  placeholder="Ex: Guia de estudo e plano temático"
                  class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-xs bg-white"
                />
              </div>

              <div class="lg:col-span-2 lg:pt-5">
                <button
                  type="submit"
                  :disabled="savingCourseSettings"
                  class="w-full px-3.5 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md hover:bg-black cursor-pointer disabled:opacity-60"
                >
                  {{ savingCourseSettings ? 'A guardar' : 'Guardar opções' }}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-[#1c1d1f]">Estrutura do curso: {{ selectedCourse.title }}</h3>
            <p class="text-xs text-[#6a6f73]">
              Arraste módulos ou aulas para alterar a ordem sequencial. As duas primeiras aulas do Módulo 1 ficam disponíveis para pré-visualização gratuita.
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="px-3.5 py-2 text-xs font-bold bg-[#007981] text-white rounded-md hover:bg-[#006168] cursor-pointer flex items-center gap-1.5"
              @click="openModuleModal()"
            >
              <Plus class="w-4 h-4" />
              <span>Novo módulo</span>
            </button>
            <button
              type="button"
              class="px-3.5 py-2 text-xs font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8] cursor-pointer flex items-center gap-1.5"
              @click="openFinalAssessmentModal"
            >
              <Award class="w-4 h-4" />
              <span>{{ isCourseFinalAssignmentMode(selectedCourse) ? 'Trabalho final do curso' : 'Editar avaliação final' }}</span>
            </button>
          </div>
        </div>

        <div v-if="courseModules.length === 0" class="bg-white border border-[#d1d7dc] rounded-lg p-6 text-sm text-[#6a6f73]">
          Este curso ainda não tem módulos publicados no Firestore. Utilize o botão Novo módulo para começar.
        </div>

        <div class="space-y-4">
          <div
            v-for="(mod, mIdx) in courseModules"
            :key="mod.id"
            draggable="true"
            class="bg-white border border-[#d1d7dc] rounded-lg overflow-hidden"
            @dragstart="onModuleDragStart(mod.id)"
            @dragover.prevent
            @drop="onModuleDrop(mod.id)"
          >
            <div class="bg-[#f7f9fa] px-4 py-3 border-b border-[#d1d7dc] flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <GripVertical class="w-4 h-4 text-[#6a6f73] cursor-grab shrink-0" />
                <div class="min-w-0">
                  <div class="text-sm font-bold text-[#1c1d1f]">
                    {{ /^Módulo\s+\d+/i.test(mod.title.trim()) ? mod.title : `Módulo ${mIdx + 1}: ${mod.title}` }}
                  </div>
                  <p v-if="mod.description" class="text-xs text-[#6a6f73] truncate">{{ mod.description }}</p>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  :disabled="mIdx === 0 || savingOrder"
                  class="px-2 py-1 text-xs border border-[#d1d7dc] rounded bg-white disabled:opacity-40 cursor-pointer"
                  title="Mover módulo para cima"
                  @click="moveModule(mIdx, -1)"
                >
                  Subir
                </button>
                <button
                  type="button"
                  :disabled="mIdx === courseModules.length - 1 || savingOrder"
                  class="px-2 py-1 text-xs border border-[#d1d7dc] rounded bg-white disabled:opacity-40 cursor-pointer"
                  title="Mover módulo para baixo"
                  @click="moveModule(mIdx, 1)"
                >
                  Descer
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 text-xs font-semibold border border-[#1c1d1f] rounded bg-white text-[#1c1d1f] hover:bg-[#f7f9fa] cursor-pointer"
                  @click="openLessonModal(mod.id)"
                >
                  + Aula
                </button>
                <button
                  v-if="isModuleAssignmentMode(mod)"
                  type="button"
                  class="px-2.5 py-1 text-xs font-semibold border border-[#a435f0] rounded bg-white text-[#a435f0] hover:bg-[#f7f9fa] cursor-pointer"
                  @click="openModuleModal(mod)"
                >
                  Trabalho e guia
                </button>
                <button
                  v-else
                  type="button"
                  class="px-2.5 py-1 text-xs font-semibold border border-[#a435f0] rounded bg-white text-[#a435f0] hover:bg-[#f7f9fa] cursor-pointer"
                  @click="openQuizModal(mod.quizId || `${mod.id}_quiz`, mod.id, 'module', `Quiz: ${mod.title}`)"
                >
                  Quiz do módulo
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 text-xs font-semibold border border-[#d1d7dc] rounded bg-white text-[#1c1d1f] hover:bg-[#f7f9fa] cursor-pointer"
                  @click="openModuleModal(mod)"
                >
                  Editar
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 text-xs font-semibold border border-[#b32d0f] rounded bg-white text-[#b32d0f] hover:bg-[#fdf2f0] cursor-pointer"
                  @click="deleteModule(mod)"
                >
                  Remover
                </button>
              </div>
            </div>

            <!-- RESUMO DO GUIA E DO TRABALHO/QUIZ DO MÓDULO -->
            <div class="px-4 py-2 bg-[#fcfdfe] border-b border-[#d1d7dc] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6a6f73]">
              <div class="flex flex-wrap items-center gap-3">
                <span>
                  <strong class="text-[#1c1d1f]">Guia de estudo:</strong>
                  <span v-if="normalizeDownloadUrl(mod.studyGuideUrl).valid" class="text-[#1e6055] font-semibold ml-1">
                    {{ mod.studyGuideTitle || 'Plano temático ligado' }}
                  </span>
                  <span v-else class="ml-1">Ainda sem link</span>
                </span>
                <span>·</span>
                <span>
                  <strong class="text-[#1c1d1f]">Conclusão:</strong>
                  <span class="ml-1">
                    {{
                      isModuleAssignmentMode(mod)
                        ? `Trabalho de investigação (${mod.assignmentTitle || 'Tema padrão do módulo'})`
                        : 'Questionário (Quiz)'
                    }}
                  </span>
                </span>
              </div>
              <a
                v-if="normalizeDownloadUrl(mod.studyGuideUrl).valid"
                :href="normalizeDownloadUrl(mod.studyGuideUrl).downloadUrl"
                download
                target="_blank"
                rel="noopener noreferrer"
                class="font-bold text-[#007981] hover:underline"
              >
                Testar download do guia
              </a>
            </div>

            <div class="divide-y divide-[#d1d7dc]">
              <div
                v-for="(lesson, lIdx) in lessonsForModule(mod.id)"
                :key="lesson.id"
                draggable="true"
                class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 hover:bg-[#f7f9fa]"
                @dragstart.stop="onLessonDragStart(mod.id, lesson.id)"
                @dragover.prevent
                @drop.stop="onLessonDrop(mod.id, lesson.id)"
              >
                <div class="flex items-center gap-2.5 min-w-0 flex-1">
                  <GripVertical class="w-4 h-4 text-[#6a6f73] cursor-grab shrink-0" />
                  <PlayCircle class="w-4 h-4 text-[#007981] shrink-0" />
                  <div class="min-w-0">
                    <div class="text-xs sm:text-sm font-semibold text-[#1c1d1f] truncate">
                      {{ lesson.globalOrder }}. {{ lesson.title }}
                    </div>
                    <div class="text-[11px] text-[#6a6f73] tabular-nums">
                      Duração: {{ formatDuration(lesson.durationSeconds) }} · {{ lesson.isFreePreview ? 'Pré-visualização gratuita' : 'Apenas inscritos' }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    :disabled="lIdx === 0 || savingOrder"
                    class="px-2 py-1 text-[11px] border border-[#d1d7dc] rounded bg-white disabled:opacity-40 cursor-pointer"
                    @click="moveLesson(mod.id, lIdx, -1)"
                  >
                    Subir
                  </button>
                  <button
                    type="button"
                    :disabled="lIdx === lessonsForModule(mod.id).length - 1 || savingOrder"
                    class="px-2 py-1 text-[11px] border border-[#d1d7dc] rounded bg-white disabled:opacity-40 cursor-pointer"
                    @click="moveLesson(mod.id, lIdx, 1)"
                  >
                    Descer
                  </button>
                  <button
                    type="button"
                    class="px-2.5 py-1 text-xs font-semibold border border-[#d1d7dc] rounded bg-white text-[#1c1d1f] cursor-pointer"
                    @click="openLessonModal(mod.id, lesson)"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    class="px-2.5 py-1 text-xs font-semibold border border-[#b32d0f] rounded bg-white text-[#b32d0f] cursor-pointer"
                    @click="deleteLesson(lesson)"
                  >
                    Remover
                  </button>
                </div>
              </div>

              <div v-if="lessonsForModule(mod.id).length === 0" class="px-4 py-3 text-xs text-[#6a6f73]">
                Sem aulas neste módulo. Clique em + Aula para adicionar uma aula com vídeo do YouTube.
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SUB-ABA 2: TRABALHOS DE INVESTIGAÇÃO SUBMETIDOS -->
      <div v-if="subTab === 'assignments' && selectedCourse" class="bg-white border border-[#d1d7dc] rounded-lg overflow-hidden">
        <div class="px-5 py-4 border-b border-[#d1d7dc] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-[#1c1d1f]">Trabalhos de investigação em {{ selectedCourse.title }}</h3>
            <p class="text-xs text-[#6a6f73]">
              Avalie os trabalhos submetidos pelos estudantes para desbloquear o módulo seguinte ou emitir o certificado final.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select v-model="assignmentStatusFilter" class="border border-[#d1d7dc] rounded px-2.5 py-1.5 text-xs bg-white font-semibold">
              <option value="all">Todos</option>
              <option value="submitted">Em avaliação</option>
              <option value="approved">Aprovados</option>
              <option value="revision">Revisão pedida</option>
            </select>
            <button
              type="button"
              class="px-3 py-1.5 text-xs font-bold border border-[#d1d7dc] rounded-md hover:bg-[#f7f9fa] cursor-pointer"
              @click="loadSubmittedAssignments"
            >
              Actualizar lista
            </button>
          </div>
        </div>

        <div v-if="loadingAssignments" class="p-6 text-sm text-[#6a6f73]">
          A carregar trabalhos submetidos pelos estudantes.
        </div>

        <div v-else-if="filteredSubmissions.length === 0" class="p-6 text-sm text-[#6a6f73]">
          Ainda não existem trabalhos de investigação nesta categoria.
        </div>

        <div v-else class="divide-y divide-[#d1d7dc]">
          <div v-for="sub in filteredSubmissions" :key="sub.id" class="p-5 space-y-3">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-sm font-bold text-[#1c1d1f]">{{ sub.studentName }}</span>
                  <span v-if="sub.studentNumber" class="font-mono text-xs text-[#007981] font-semibold">{{ sub.studentNumber }}</span>
                  <span class="px-2 py-0.5 rounded text-[11px] font-bold bg-[#f7f9fa] border border-[#d1d7dc] text-[#1c1d1f]">
                    {{ sub.scope === 'final' ? 'Trabalho Final do Curso' : moduleLabelById(sub.moduleId) }}
                  </span>
                </div>
                <div class="text-xs text-[#6a6f73] mt-0.5">
                  Submetido em {{ formatTimestamp(sub.submittedAt) }}
                </div>
              </div>
              <span
                class="px-2.5 py-1 rounded text-xs font-bold"
                :class="sub.status === 'approved' ? 'bg-[#e8f6f3] text-[#1e6055]' : sub.status === 'revision' ? 'bg-[#fdf2f0] text-[#b32d0f]' : 'bg-[#fef7e0] text-[#b4690e]'"
              >
                {{ sub.status === 'approved' ? `Aprovado (${sub.score ?? 100}%)` : sub.status === 'revision' ? 'Revisão pedida' : 'Em avaliação' }}
              </span>
            </div>

            <div class="p-3.5 bg-[#f7f9fa] border border-[#d1d7dc] rounded-md space-y-1.5 text-xs">
              <div class="font-bold text-[#1c1d1f]">{{ sub.title }}</div>
              <p class="text-[#3e4143] whitespace-pre-line leading-relaxed">{{ sub.summary }}</p>
              <a
                v-if="sub.fileUrl && isSafeHttpUrl(sub.fileUrl)"
                :href="sub.fileUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-block font-bold text-[#007981] hover:underline pt-1"
              >
                Abrir documento anexo (Google Drive / PDF)
              </a>
            </div>

            <div v-if="sub.status === 'approved' && !authStore.isAdmin" class="text-xs text-[#1e6055] font-semibold">
              Trabalho aprovado por {{ sub.reviewedBy || 'Docente' }}.
              <span v-if="sub.feedback" class="font-normal text-[#3e4143]"> Comentário: {{ sub.feedback }}</span>
            </div>

            <div v-else-if="reviewDrafts[sub.id]" class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-1">
              <div class="md:col-span-2">
                <label class="block text-[11px] font-bold text-[#1c1d1f] mb-1">Nota (%)</label>
                <input
                  v-model.number="reviewDrafts[sub.id].score"
                  type="number"
                  min="0"
                  max="100"
                  class="w-full border border-[#d1d7dc] rounded px-2.5 py-1.5 text-xs tabular-nums bg-white"
                />
              </div>
              <div class="md:col-span-6">
                <label class="block text-[11px] font-bold text-[#1c1d1f] mb-1">Comentário / parecer de avaliação</label>
                <input
                  v-model="reviewDrafts[sub.id].feedback"
                  type="text"
                  maxlength="2000"
                  placeholder="Escreva o parecer para o estudante"
                  class="w-full border border-[#d1d7dc] rounded px-2.5 py-1.5 text-xs bg-white"
                />
              </div>
              <div class="md:col-span-4 flex flex-wrap gap-2 justify-end">
                <button
                  v-if="sub.status !== 'approved'"
                  type="button"
                  :disabled="savingReviewId === sub.id"
                  class="px-3 py-1.5 text-xs font-bold border border-[#b32d0f] text-[#b32d0f] rounded hover:bg-[#fdf2f0] cursor-pointer"
                  @click="reviewAssignmentSubmission(sub, 'revision')"
                >
                  Pedir revisão
                </button>
                <button
                  type="button"
                  :disabled="savingReviewId === sub.id"
                  class="px-3.5 py-1.5 text-xs font-bold bg-[#1e6055] text-white rounded hover:bg-[#14473e] cursor-pointer"
                  @click="reviewAssignmentSubmission(sub, 'approved')"
                >
                  {{ savingReviewId === sub.id ? 'A guardar' : 'Aprovar trabalho' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SUB-ABA 3: PROGRESSO DOS ESTUDANTES -->
      <div v-if="subTab === 'progress' && selectedCourse" class="bg-white border border-[#d1d7dc] rounded-lg overflow-hidden">
        <div class="px-5 py-4 border-b border-[#d1d7dc] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-bold text-[#1c1d1f]">Progresso dos estudantes em {{ selectedCourse.title }}</h3>
            <p class="text-xs text-[#6a6f73]">Inscrições, activação de código, aulas concluídas e trabalhos aprovados.</p>
          </div>
          <button
            type="button"
            class="px-3 py-1.5 text-xs font-bold border border-[#d1d7dc] rounded-md hover:bg-[#f7f9fa] cursor-pointer"
            @click="loadStudentProgress"
          >
            Actualizar lista
          </button>
        </div>

        <div v-if="loadingProgress" class="p-6 text-sm text-[#6a6f73]">
          A carregar dados de progresso dos estudantes.
        </div>

        <div v-else-if="studentRows.length === 0" class="p-6 text-sm text-[#6a6f73]">
          Ainda não existem estudantes inscritos neste curso.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-[#f7f9fa] border-b border-[#d1d7dc] text-[#6a6f73]">
                <th class="py-2.5 px-4 font-bold">Estudante</th>
                <th class="py-2.5 px-4 font-bold">Número</th>
                <th class="py-2.5 px-4 font-bold">Inscrição</th>
                <th class="py-2.5 px-4 font-bold text-right">Aulas concluídas</th>
                <th class="py-2.5 px-4 font-bold text-right">Trabalhos aprovados</th>
                <th class="py-2.5 px-4 font-bold text-right">Quizzes aprovados</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#d1d7dc]">
              <tr v-for="row in studentRows" :key="row.uid" class="hover:bg-[#f7f9fa]">
                <td class="py-2.5 px-4">
                  <div class="font-semibold text-[#1c1d1f]">{{ row.name }}</div>
                  <div class="text-xs text-[#6a6f73]">{{ row.email }}</div>
                </td>
                <td class="py-2.5 px-4 font-mono text-xs text-[#007981] tabular-nums">{{ row.studentNumber }}</td>
                <td class="py-2.5 px-4">
                  <span
                    class="inline-block px-2 py-0.5 rounded text-[11px] font-bold"
                    :class="row.expired ? 'bg-[#fdf2f0] text-[#b32d0f]' : row.activated ? 'bg-[#e8f6f3] text-[#1e6055]' : 'bg-[#fef7e0] text-[#b4690e]'"
                  >
                    {{ row.expired ? 'Expirada' : row.activated ? 'Activa' : row.status === 'confirmed' ? 'A aguardar código' : 'Pendente' }}
                  </span>
                  <div v-if="row.durationLabel" class="text-[11px] text-[#6a6f73] mt-0.5">
                    {{ row.durationLabel }}
                  </div>
                </td>
                <td class="py-2.5 px-4 text-right tabular-nums font-semibold">
                  {{ row.completedLessons }} / {{ totalCourseLessons }} ({{ row.percent }}%)
                </td>
                <td class="py-2.5 px-4 text-right tabular-nums font-semibold text-[#1e6055]">
                  {{ row.approvedWorks }}
                </td>
                <td class="py-2.5 px-4 text-right tabular-nums">
                  {{ row.passedQuizzes }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- MODAL MÓDULO -->
    <div v-if="moduleModal.open" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white rounded-lg border border-[#d1d7dc] max-w-xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
        <h3 class="text-base font-bold text-[#1c1d1f] mb-4">
          {{ moduleModal.editingId ? 'Editar módulo, guia e avaliação' : 'Adicionar novo módulo' }}
        </h3>
        <form class="space-y-3.5" @submit.prevent="saveModule">
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Título do módulo *</label>
            <input
              v-model="moduleModal.title"
              type="text"
              required
              maxlength="200"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Descrição / Apresentação do módulo</label>
            <textarea
              v-model="moduleModal.description"
              rows="2"
              maxlength="1000"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div class="p-3 bg-[#f7f9fa] border border-[#d1d7dc] rounded-md space-y-2.5">
            <div class="text-xs font-bold text-[#007981] uppercase tracking-wide">
              Guia de estudo e plano temático (Google Drive ou PDF)
            </div>
            <div>
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Ligação do guia de estudo do módulo (opcional)</label>
              <input
                v-model="moduleModal.studyGuideUrl"
                type="url"
                maxlength="600"
                placeholder="https://drive.google.com/file/d/... (partilha pública de leitura)"
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-1.5 text-xs bg-white"
              />
              <p v-if="normalizedModuleGuide.valid && normalizedModuleGuide.isGoogleDrive" class="text-[11px] text-[#1e6055] mt-1 font-semibold">
                Ligação Google Drive reconhecida (download directo para o computador do estudante).
              </p>
              <p v-else-if="normalizedModuleGuide.valid" class="text-[11px] text-[#1e6055] mt-1 font-semibold">
                Ligação válida para download directo.
              </p>
              <p v-else-if="moduleModal.studyGuideUrl.trim()" class="text-[11px] text-[#b32d0f] mt-1">
                Introduza uma ligação válida iniciada por https:// ou http://.
              </p>
            </div>
            <div>
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Título do botão (opcional)</label>
              <input
                v-model="moduleModal.studyGuideTitle"
                type="text"
                maxlength="150"
                placeholder="Ex: Guia de Estudo e Plano Temático do Módulo"
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-1.5 text-xs bg-white"
              />
            </div>
          </div>

          <div class="p-3 bg-[#f7f9fa] border border-[#d1d7dc] rounded-md space-y-2.5">
            <div>
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Conclusão obrigatória do módulo (para abrir o módulo seguinte)</label>
              <select v-model="moduleModal.assessmentType" class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-xs bg-white font-semibold">
                <option value="assignment">Trabalho de investigação (sem quiz)</option>
                <option value="quiz">Questionário (Quiz)</option>
              </select>
            </div>

            <template v-if="moduleModal.assessmentType === 'assignment'">
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div class="sm:col-span-3">
                  <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Tema do trabalho de investigação</label>
                  <input
                    v-model="moduleModal.assignmentTitle"
                    type="text"
                    maxlength="200"
                    placeholder="Ex: Pesquisa prática sobre os conceitos do módulo"
                    class="w-full border border-[#d1d7dc] rounded-md px-3 py-1.5 text-xs bg-white"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Nota min %</label>
                  <input
                    v-model.number="moduleModal.assignmentPassingScore"
                    type="number"
                    min="1"
                    max="100"
                    class="w-full border border-[#d1d7dc] rounded-md px-2.5 py-1.5 text-xs bg-white tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Orientações do trabalho de investigação</label>
                <textarea
                  v-model="moduleModal.assignmentInstructions"
                  rows="3"
                  maxlength="4000"
                  placeholder="Explique o que o estudante deve investigar, desenvolver e entregar neste trabalho."
                  class="w-full border border-[#d1d7dc] rounded-md px-3 py-1.5 text-xs bg-white"
                />
              </div>
            </template>
            <p v-else class="text-[11px] text-[#6a6f73]">
              Após guardar o módulo, utilize o botão Quiz do módulo para editar as perguntas e respostas.
            </p>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded-md cursor-pointer"
              @click="moduleModal.open = false"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="savingEntity"
              class="px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer"
            >
              {{ savingEntity ? 'A guardar' : 'Guardar módulo' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL AVALIAÇÃO / TRABALHO FINAL DO CURSO -->
    <div v-if="finalModal.open" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white rounded-lg border border-[#d1d7dc] max-w-lg w-full p-6 my-8">
        <h3 class="text-base font-bold text-[#1c1d1f] mb-4">Trabalho e avaliação final do curso</h3>
        <form class="space-y-3.5" @submit.prevent="saveFinalAssessmentModal">
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Formato da avaliação final (antes do certificado)</label>
            <select v-model="finalModal.finalAssessmentType" class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-xs bg-white font-semibold">
              <option value="assignment">Trabalho de investigação final (sem quiz)</option>
              <option value="quiz">Questionário final (Quiz)</option>
            </select>
          </div>

          <template v-if="finalModal.finalAssessmentType === 'assignment'">
            <div>
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Tema do trabalho de investigação final *</label>
              <input
                v-model="finalModal.finalAssignmentTitle"
                type="text"
                required
                maxlength="200"
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Orientações do trabalho final para o estudante *</label>
              <textarea
                v-model="finalModal.finalAssignmentInstructions"
                rows="4"
                required
                maxlength="4000"
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
              />
            </div>
          </template>

          <div v-else class="p-3 rounded bg-[#f7f9fa] border border-[#d1d7dc] text-xs space-y-2">
            <p class="text-[#3e4143]">O curso usa um questionário final antes de emitir o certificado.</p>
            <button
              v-if="selectedCourse"
              type="button"
              class="px-3 py-1.5 text-xs font-bold bg-[#a435f0] text-white rounded cursor-pointer"
              @click="openQuizFromFinalModal"
            >
              Editar perguntas do questionário final
            </button>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded-md cursor-pointer"
              @click="finalModal.open = false"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="savingEntity"
              class="px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer"
            >
              {{ savingEntity ? 'A guardar' : 'Guardar avaliação final' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL AULA -->
    <div v-if="lessonModal.open" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div class="bg-white rounded-lg border border-[#d1d7dc] max-w-lg w-full p-6">
        <h3 class="text-base font-bold text-[#1c1d1f] mb-4">
          {{ lessonModal.editingId ? 'Editar aula' : 'Adicionar nova aula' }}
        </h3>
        <form class="space-y-3" @submit.prevent="saveLesson">
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Título da aula *</label>
            <input
              v-model="lessonModal.title"
              type="text"
              required
              maxlength="200"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Resumo da aula</label>
            <textarea
              v-model="lessonModal.summary"
              rows="2"
              maxlength="1000"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Ligação ou ID do YouTube *</label>
              <input
                v-model="lessonModal.youtubeInput"
                type="text"
                required
                placeholder="https://youtu.be/... ou ID de 11 caracteres"
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
              />
              <p v-if="extractedYtPreview" class="text-[11px] text-[#1e6055] mt-1 font-mono">
                ID extraído: {{ extractedYtPreview }}
              </p>
              <p v-else-if="lessonModal.youtubeInput.trim()" class="text-[11px] text-[#b32d0f] mt-1">
                Ligação ou ID do YouTube inválido.
              </p>
            </div>
            <div>
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Duração em minutos *</label>
              <input
                v-model.number="lessonModal.durationMinutes"
                type="number"
                min="1"
                max="600"
                required
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
          <p v-if="lessonError" class="text-xs font-semibold text-[#b32d0f]">{{ lessonError }}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded-md cursor-pointer"
              @click="lessonModal.open = false"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="savingEntity"
              class="px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer"
            >
              {{ savingEntity ? 'A guardar' : 'Guardar aula' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL QUIZ -->
    <div v-if="quizModal.open" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white rounded-lg border border-[#d1d7dc] max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between gap-2 pb-3 border-b border-[#d1d7dc] mb-4">
          <h3 class="text-base font-bold text-[#1c1d1f]">{{ quizModal.title }}</h3>
          <button
            type="button"
            class="text-xs font-bold text-[#6a6f73] hover:text-[#1c1d1f] cursor-pointer"
            @click="quizModal.open = false"
          >
            Fechar
          </button>
        </div>

        <form class="space-y-4" @submit.prevent="saveQuiz">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="sm:col-span-1">
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Nota mínima (%)</label>
              <input
                v-model.number="quizModal.passingScore"
                type="number"
                min="1"
                max="100"
                required
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div class="sm:col-span-1">
              <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Máximo de tentativas</label>
              <input
                v-model.number="quizModal.maxAttempts"
                type="number"
                min="1"
                max="20"
                required
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div class="sm:col-span-1 flex items-end">
              <button
                type="button"
                class="w-full px-3 py-2 text-xs font-bold bg-[#007981] text-white rounded-md cursor-pointer"
                @click="addQuizQuestion"
              >
                + Adicionar pergunta
              </button>
            </div>
          </div>

          <div v-for="(q, qIdx) in quizModal.questions" :key="q.id" class="p-4 border border-[#d1d7dc] rounded-md bg-[#f7f9fa] space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-[#1c1d1f]">Pergunta {{ qIdx + 1 }}</span>
              <div class="flex items-center gap-2">
                <select
                  v-model="q.type"
                  class="text-xs border border-[#d1d7dc] rounded px-2 py-1 bg-white"
                  @change="onQuestionTypeChange(q)"
                >
                  <option value="mcq">Escolha múltipla</option>
                  <option value="tf">Verdadeiro ou Falso</option>
                </select>
                <button
                  type="button"
                  class="text-xs font-bold text-[#b32d0f] cursor-pointer"
                  @click="quizModal.questions.splice(qIdx, 1)"
                >
                  Remover
                </button>
              </div>
            </div>

            <input
              v-model="q.prompt"
              type="text"
              required
              placeholder="Escreva o enunciado da pergunta"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white"
            />

            <div class="space-y-1.5">
              <div v-for="(_opt, oIdx) in q.options" :key="oIdx" class="flex items-center gap-2">
                <input
                  v-model="q.correctIndex"
                  type="radio"
                  :name="`correct-${q.id}`"
                  :value="oIdx"
                  class="accent-[#1e6055]"
                />
                <input
                  v-model="q.options[oIdx]"
                  type="text"
                  required
                  :readonly="q.type === 'tf'"
                  class="flex-1 border border-[#d1d7dc] rounded px-2.5 py-1.5 text-xs bg-white"
                />
              </div>
              <p class="text-[11px] text-[#6a6f73]">Marque o círculo correspondente à resposta correcta.</p>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded-md cursor-pointer"
              @click="quizModal.open = false"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="savingEntity"
              class="px-4 py-2 text-xs font-bold bg-[#a435f0] text-white rounded-md cursor-pointer"
            >
              {{ savingEntity ? 'A guardar' : 'Guardar questionário' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore';
import { Award, GripVertical, PlayCircle, Plus } from 'lucide-vue-next';
import AccessDurationField from './AccessDurationField.vue';
import { getFirebaseServices, handleFirestoreError, OperationType } from '../services/firebase';
import { useAuthStore } from '../stores/auth';
import { useCatalogStore } from '../stores/catalog';
import { useLearningStore } from '../stores/learning';
import type {
  AssessmentType,
  AssignmentSubmission,
  AssignmentSubmissionStatus,
  Course,
  CourseLesson,
  CourseModule,
  Enrollment,
  LessonProgress,
  LessonVideo,
  Quiz,
  QuizAttempt,
  QuizQuestion
} from '../types/lms';
import {
  extractYoutubeId,
  formatAccessDuration,
  formatDuration,
  getModuleAssignmentId,
  isCourseFinalAssignmentMode,
  isEnrollmentExpired,
  isModuleAssignmentMode,
  isSafeHttpUrl,
  normalizeDownloadUrl,
  timestampToMillis
} from '../utils/lmsLogic';

const props = defineProps<{
  courses: Course[];
  focusCourseId?: string;
}>();

const authStore = useAuthStore();
const catalogStore = useCatalogStore();
const learningStore = useLearningStore();

const selectedCourseId = ref(props.focusCourseId || props.courses[0]?.id || '');
const subTab = ref<'curriculum' | 'assignments' | 'progress'>('curriculum');
const savingOrder = ref(false);
const savingEntity = ref(false);
const savingCourseSettings = ref(false);
const lessonError = ref('');

let draggedModuleId = '';
let draggedLessonInfo: { moduleId: string; lessonId: string } | null = null;

watch(
  () => props.focusCourseId,
  (id) => {
    if (id && props.courses.some((c) => c.id === id)) {
      selectedCourseId.value = id;
      subTab.value = 'curriculum';
    }
  }
);

watch(
  () => props.courses,
  (list) => {
    if (list.length > 0 && !list.some((c) => c.id === selectedCourseId.value)) {
      selectedCourseId.value = list[0].id;
    }
  },
  { immediate: true }
);

const selectedCourse = computed(() => props.courses.find((c) => c.id === selectedCourseId.value));
const courseModules = computed(() => catalogStore.getModulesForCourse(selectedCourseId.value));
const totalCourseLessons = computed(() => catalogStore.getLessonsForCourse(selectedCourseId.value).length);

const courseSettingsForm = reactive<{
  previewInput: string;
  accessDurationMinutes: number | null;
  studyGuideUrl: string;
  studyGuideTitle: string;
}>({
  previewInput: '',
  accessDurationMinutes: null,
  studyGuideUrl: '',
  studyGuideTitle: ''
});

watch(
  selectedCourse,
  (course) => {
    courseSettingsForm.previewInput = course?.previewYoutubeId || '';
    courseSettingsForm.accessDurationMinutes = course?.accessDurationMinutes ?? null;
    courseSettingsForm.studyGuideUrl = course?.studyGuideUrl || '';
    courseSettingsForm.studyGuideTitle = course?.studyGuideTitle || '';
  },
  { immediate: true }
);

const extractedCoursePreviewId = computed(() => extractYoutubeId(courseSettingsForm.previewInput));
const normalizedCourseStudyGuide = computed(() => normalizeDownloadUrl(courseSettingsForm.studyGuideUrl));

async function saveCourseSettings() {
  if (!selectedCourse.value) return;
  const rawPreview = courseSettingsForm.previewInput.trim();
  const ytId = rawPreview ? extractYoutubeId(rawPreview) : null;
  if (rawPreview && !ytId) {
    learningStore.showToast('Ligação ou ID do YouTube inválido para a pré-visualização.');
    return;
  }
  const rawGuideUrl = courseSettingsForm.studyGuideUrl.trim().slice(0, 600);
  if (rawGuideUrl && !isSafeHttpUrl(rawGuideUrl)) {
    learningStore.showToast('A ligação do guia de estudo deve iniciar por https:// ou http://.');
    return;
  }

  savingCourseSettings.value = true;
  try {
    await ensureCatalogInFirestore();
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'courses', selectedCourse.value.id), {
      previewYoutubeId: ytId,
      accessDurationMinutes:
        courseSettingsForm.accessDurationMinutes && courseSettingsForm.accessDurationMinutes > 0
          ? Math.round(courseSettingsForm.accessDurationMinutes)
          : null,
      studyGuideUrl: rawGuideUrl || null,
      studyGuideTitle: courseSettingsForm.studyGuideTitle.trim().slice(0, 150) || null,
      updatedAt: serverTimestamp()
    });
    await catalogStore.loadCatalog(true);
    learningStore.showToast('Configurações do curso guardadas.');
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao guardar configurações.');
  } finally {
    savingCourseSettings.value = false;
  }
}

function lessonsForModule(moduleId: string): CourseLesson[] {
  return catalogStore.getLessonsForModule(moduleId);
}

async function ensureCatalogInFirestore() {
  if (catalogStore.usingFallbackSeed) {
    throw new Error('Publique primeiro o catálogo inicial no painel de administração para gravar alterações no Firestore.');
  }
}

async function resequenceAndPersist(orderedModules: CourseModule[], lessonsByModuleMap: Record<string, CourseLesson[]>) {
  savingOrder.value = true;
  try {
    await ensureCatalogInFirestore();
    const { db } = await getFirebaseServices();
    const batch = writeBatch(db);

    let globalOrder = 1;
    let prevLessonId: string | null = null;
    let prevModuleQuizId: string | null = null;
    let prevModuleAssignmentId: string | null = null;

    for (let mIdx = 0; mIdx < orderedModules.length; mIdx++) {
      const mod = orderedModules[mIdx];
      const modOrder = mIdx + 1;
      batch.update(doc(db, 'modules', mod.id), {
        order: modOrder,
        updatedAt: serverTimestamp()
      });

      const modLessons = lessonsByModuleMap[mod.id] || [];
      for (let lIdx = 0; lIdx < modLessons.length; lIdx++) {
        const l = modLessons[lIdx];
        const isFree = globalOrder <= 2;
        let freeYt: string | null = l.freeYoutubeId;
        if (isFree && !freeYt) {
          const vidSnap = await getDoc(doc(db, 'lessonVideos', l.id));
          freeYt = vidSnap.exists() ? (vidSnap.data() as LessonVideo).youtubeId : null;
        }
        if (!isFree) {
          freeYt = null;
        }

        batch.update(doc(db, 'lessons', l.id), {
          globalOrder,
          moduleOrder: lIdx + 1,
          isFreePreview: isFree,
          freeYoutubeId: freeYt,
          prevLessonId,
          prevModuleQuizId: lIdx === 0 ? prevModuleQuizId : null,
          prevModuleAssignmentId: lIdx === 0 ? prevModuleAssignmentId : null,
          updatedAt: serverTimestamp()
        });

        prevLessonId = l.id;
        globalOrder += 1;
      }

      if (isModuleAssignmentMode(mod)) {
        prevModuleAssignmentId = getModuleAssignmentId(mod.id);
        prevModuleQuizId = null;
      } else {
        prevModuleAssignmentId = null;
        prevModuleQuizId = mod.quizId || null;
      }
    }

    await batch.commit();
    await catalogStore.loadCatalog(true);
    learningStore.showToast('Ordem sequencial actualizada.');
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao actualizar ordem.');
  } finally {
    savingOrder.value = false;
  }
}

function buildLessonsMap(): Record<string, CourseLesson[]> {
  const map: Record<string, CourseLesson[]> = {};
  for (const mod of courseModules.value) {
    map[mod.id] = [...lessonsForModule(mod.id)];
  }
  return map;
}

function onModuleDragStart(moduleId: string) {
  draggedModuleId = moduleId;
}

async function onModuleDrop(targetModuleId: string) {
  if (!draggedModuleId || draggedModuleId === targetModuleId) return;
  const list = [...courseModules.value];
  const fromIdx = list.findIndex((m) => m.id === draggedModuleId);
  const toIdx = list.findIndex((m) => m.id === targetModuleId);
  if (fromIdx < 0 || toIdx < 0) return;
  const [moved] = list.splice(fromIdx, 1);
  list.splice(toIdx, 0, moved);
  draggedModuleId = '';
  await resequenceAndPersist(list, buildLessonsMap());
}

async function moveModule(index: number, delta: number) {
  const list = [...courseModules.value];
  const target = index + delta;
  if (target < 0 || target >= list.length) return;
  const [moved] = list.splice(index, 1);
  list.splice(target, 0, moved);
  await resequenceAndPersist(list, buildLessonsMap());
}

function onLessonDragStart(moduleId: string, lessonId: string) {
  draggedLessonInfo = { moduleId, lessonId };
}

async function onLessonDrop(targetModuleId: string, targetLessonId: string) {
  if (!draggedLessonInfo) return;
  if (draggedLessonInfo.moduleId !== targetModuleId || draggedLessonInfo.lessonId === targetLessonId) {
    draggedLessonInfo = null;
    return;
  }
  const map = buildLessonsMap();
  const list = map[targetModuleId] || [];
  const fromIdx = list.findIndex((l) => l.id === draggedLessonInfo?.lessonId);
  const toIdx = list.findIndex((l) => l.id === targetLessonId);
  draggedLessonInfo = null;
  if (fromIdx < 0 || toIdx < 0) return;
  const [moved] = list.splice(fromIdx, 1);
  list.splice(toIdx, 0, moved);
  await resequenceAndPersist(courseModules.value, map);
}

async function moveLesson(moduleId: string, index: number, delta: number) {
  const map = buildLessonsMap();
  const list = map[moduleId] || [];
  const target = index + delta;
  if (target < 0 || target >= list.length) return;
  const [moved] = list.splice(index, 1);
  list.splice(target, 0, moved);
  await resequenceAndPersist(courseModules.value, map);
}

// MÓDULO CRUD
const moduleModal = reactive<{
  open: boolean;
  editingId: string;
  title: string;
  description: string;
  studyGuideUrl: string;
  studyGuideTitle: string;
  assessmentType: AssessmentType;
  assignmentTitle: string;
  assignmentInstructions: string;
  assignmentPassingScore: number;
}>({
  open: false,
  editingId: '',
  title: '',
  description: '',
  studyGuideUrl: '',
  studyGuideTitle: '',
  assessmentType: 'assignment',
  assignmentTitle: '',
  assignmentInstructions: '',
  assignmentPassingScore: 70
});

const normalizedModuleGuide = computed(() => normalizeDownloadUrl(moduleModal.studyGuideUrl));

function openModuleModal(mod?: CourseModule) {
  moduleModal.editingId = mod ? mod.id : '';
  moduleModal.title = mod ? mod.title : '';
  moduleModal.description = mod ? mod.description : '';
  moduleModal.studyGuideUrl = mod?.studyGuideUrl || '';
  moduleModal.studyGuideTitle = mod?.studyGuideTitle || '';
  if (mod) {
    moduleModal.assessmentType = isModuleAssignmentMode(mod) ? 'assignment' : 'quiz';
    moduleModal.assignmentTitle = mod.assignmentTitle || '';
    moduleModal.assignmentInstructions = mod.assignmentInstructions || '';
    moduleModal.assignmentPassingScore = mod.assignmentPassingScore || selectedCourse.value?.passingScore || 70;
  } else {
    moduleModal.assessmentType = 'assignment';
    moduleModal.assignmentTitle = 'Trabalho de investigação do módulo';
    moduleModal.assignmentInstructions =
      'Elabore um trabalho de investigação aprofundado sobre os conteúdos deste módulo e submeta o resumo e a ligação do documento no Google Drive.';
    moduleModal.assignmentPassingScore = selectedCourse.value?.passingScore || 70;
  }
  moduleModal.open = true;
}

async function saveModule() {
  if (!selectedCourse.value) return;
  const rawGuideUrl = moduleModal.studyGuideUrl.trim().slice(0, 600);
  if (rawGuideUrl && !isSafeHttpUrl(rawGuideUrl)) {
    learningStore.showToast('A ligação do guia de estudo do módulo deve iniciar por https:// ou http://.');
    return;
  }

  savingEntity.value = true;
  try {
    await ensureCatalogInFirestore();
    const { db } = await getFirebaseServices();
    const passing = Math.max(1, Math.min(100, Math.round(Number(moduleModal.assignmentPassingScore) || 70)));
    const guideTitle = moduleModal.studyGuideTitle.trim().slice(0, 150) || null;
    const workTitle = moduleModal.assignmentTitle.trim().slice(0, 200) || null;
    const workInstructions = moduleModal.assignmentInstructions.trim().slice(0, 4000) || null;

    if (moduleModal.editingId) {
      await updateDoc(doc(db, 'modules', moduleModal.editingId), {
        title: moduleModal.title.trim().slice(0, 200),
        description: moduleModal.description.trim().slice(0, 1000),
        studyGuideUrl: rawGuideUrl || null,
        studyGuideTitle: guideTitle,
        assessmentType: moduleModal.assessmentType,
        assignmentTitle: workTitle,
        assignmentInstructions: workInstructions,
        assignmentPassingScore: passing,
        updatedAt: serverTimestamp()
      });
    } else {
      const id = `${selectedCourse.value.id}_m_${Date.now().toString(36)}`;
      const order = courseModules.value.length + 1;
      await setDoc(doc(db, 'modules', id), {
        id,
        courseId: selectedCourse.value.id,
        title: moduleModal.title.trim().slice(0, 200),
        description: moduleModal.description.trim().slice(0, 1000),
        order,
        quizId: null,
        assessmentType: moduleModal.assessmentType,
        assignmentTitle: workTitle,
        assignmentInstructions: workInstructions,
        assignmentPassingScore: passing,
        studyGuideUrl: rawGuideUrl || null,
        studyGuideTitle: guideTitle,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    moduleModal.open = false;
    await catalogStore.loadCatalog(true);
    if (courseModules.value.length > 0) {
      await resequenceAndPersist(courseModules.value, buildLessonsMap());
    }
    learningStore.showToast('Módulo guardado com sucesso.');
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao guardar módulo.');
  } finally {
    savingEntity.value = false;
  }
}

// AVALIAÇÃO / TRABALHO FINAL DO CURSO
const finalModal = reactive<{
  open: boolean;
  finalAssessmentType: AssessmentType;
  finalAssignmentTitle: string;
  finalAssignmentInstructions: string;
}>({
  open: false,
  finalAssessmentType: 'assignment',
  finalAssignmentTitle: '',
  finalAssignmentInstructions: ''
});

function openFinalAssessmentModal() {
  if (!selectedCourse.value) return;
  finalModal.finalAssessmentType = selectedCourse.value.finalAssessmentType || 'assignment';
  finalModal.finalAssignmentTitle =
    selectedCourse.value.finalAssignmentTitle || `Trabalho final de investigação: ${selectedCourse.value.title}`;
  finalModal.finalAssignmentInstructions =
    selectedCourse.value.finalAssignmentInstructions ||
    'Desenvolva um trabalho de investigação final integrando as competências adquiridas ao longo dos módulos deste curso.';
  finalModal.open = true;
}

function openQuizFromFinalModal() {
  if (!selectedCourse.value) return;
  finalModal.open = false;
  openQuizModal(`${selectedCourse.value.id}_final`, null, 'final', `Avaliação Final: ${selectedCourse.value.title}`);
}

async function saveFinalAssessmentModal() {
  if (!selectedCourse.value) return;
  savingEntity.value = true;
  try {
    await ensureCatalogInFirestore();
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'courses', selectedCourse.value.id), {
      finalAssessmentType: finalModal.finalAssessmentType,
      finalAssignmentTitle: finalModal.finalAssignmentTitle.trim().slice(0, 200) || null,
      finalAssignmentInstructions: finalModal.finalAssignmentInstructions.trim().slice(0, 4000) || null,
      updatedAt: serverTimestamp()
    });
    finalModal.open = false;
    await catalogStore.loadCatalog(true);
    learningStore.showToast('Avaliação final do curso actualizada.');
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao guardar avaliação final.');
  } finally {
    savingEntity.value = false;
  }
}

async function deleteModule(mod: CourseModule) {
  try {
    await ensureCatalogInFirestore();
    const { db } = await getFirebaseServices();
    const modLessons = lessonsForModule(mod.id);
    const batch = writeBatch(db);
    for (const l of modLessons) {
      batch.delete(doc(db, 'lessons', l.id));
      batch.delete(doc(db, 'lessonVideos', l.id));
    }
    if (mod.quizId) {
      batch.delete(doc(db, 'quizzes', mod.quizId));
    }
    batch.delete(doc(db, 'modules', mod.id));
    await batch.commit();
    await catalogStore.loadCatalog(true);
    const remaining = catalogStore.getModulesForCourse(mod.courseId);
    const map: Record<string, CourseLesson[]> = {};
    remaining.forEach((m) => { map[m.id] = catalogStore.getLessonsForModule(m.id); });
    if (remaining.length > 0) {
      await resequenceAndPersist(remaining, map);
    }
    learningStore.showToast('Módulo removido.');
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao remover módulo.');
  }
}

// AULA CRUD
const lessonModal = reactive({
  open: false,
  editingId: '',
  moduleId: '',
  title: '',
  summary: '',
  youtubeInput: '',
  durationMinutes: 10
});

const extractedYtPreview = computed(() => extractYoutubeId(lessonModal.youtubeInput));

async function openLessonModal(moduleId: string, lesson?: CourseLesson) {
  lessonError.value = '';
  lessonModal.moduleId = moduleId;
  lessonModal.editingId = lesson ? lesson.id : '';
  lessonModal.title = lesson ? lesson.title : '';
  lessonModal.summary = lesson ? lesson.summary : '';
  lessonModal.durationMinutes = lesson ? Math.max(1, Math.round(lesson.durationSeconds / 60)) : 10;
  lessonModal.youtubeInput = lesson?.freeYoutubeId || '';

  if (lesson && !lesson.freeYoutubeId) {
    const priv = await learningStore.fetchPrivateVideoId(lesson.id);
    if (priv) lessonModal.youtubeInput = priv;
  }
  lessonModal.open = true;
}

async function saveLesson() {
  if (!selectedCourse.value) return;
  lessonError.value = '';
  const ytId = extractYoutubeId(lessonModal.youtubeInput);
  if (!ytId) {
    lessonError.value = 'Introduza uma ligação do YouTube válida ou um identificador de 11 caracteres.';
    return;
  }

  savingEntity.value = true;
  try {
    await ensureCatalogInFirestore();
    const { db } = await getFirebaseServices();
    const durationSeconds = Math.max(60, Math.round(lessonModal.durationMinutes * 60));

    if (lessonModal.editingId) {
      const existing = catalogStore.lessons.find((l) => l.id === lessonModal.editingId);
      const batch = writeBatch(db);
      batch.set(
        doc(db, 'lessons', lessonModal.editingId),
        {
          title: lessonModal.title.trim().slice(0, 200),
          summary: lessonModal.summary.trim().slice(0, 1000),
          durationSeconds,
          freeYoutubeId: existing?.isFreePreview ? ytId : null,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
      batch.set(doc(db, 'lessonVideos', lessonModal.editingId), {
        lessonId: lessonModal.editingId,
        courseId: selectedCourse.value.id,
        youtubeId: ytId,
        updatedAt: serverTimestamp()
      });
      await batch.commit();
      await catalogStore.loadCatalog(true);
    } else {
      const id = `${selectedCourse.value.id}_l_${Date.now().toString(36)}`;
      const existingCourseLessons = catalogStore.getLessonsForCourse(selectedCourse.value.id);
      const modLessons = lessonsForModule(lessonModal.moduleId);
      const globalOrder = existingCourseLessons.length + 1;
      const isFree = globalOrder <= 2;

      const batch = writeBatch(db);
      batch.set(doc(db, 'lessons', id), {
        id,
        courseId: selectedCourse.value.id,
        moduleId: lessonModal.moduleId,
        title: lessonModal.title.trim().slice(0, 200),
        summary: lessonModal.summary.trim().slice(0, 1000),
        durationSeconds,
        globalOrder,
        moduleOrder: modLessons.length + 1,
        isFreePreview: isFree,
        freeYoutubeId: isFree ? ytId : null,
        prevLessonId: existingCourseLessons[existingCourseLessons.length - 1]?.id || null,
        prevModuleQuizId: null,
        prevModuleAssignmentId: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      batch.set(doc(db, 'lessonVideos', id), {
        lessonId: id,
        courseId: selectedCourse.value.id,
        youtubeId: ytId,
        updatedAt: serverTimestamp()
      });
      await batch.commit();
      await catalogStore.loadCatalog(true);
      await resequenceAndPersist(courseModules.value, buildLessonsMap());
    }

    lessonModal.open = false;
    learningStore.showToast('Aula guardada com sucesso.');
  } catch (err) {
    lessonError.value = err instanceof Error ? err.message : 'Erro ao guardar aula.';
  } finally {
    savingEntity.value = false;
  }
}

async function deleteLesson(lesson: CourseLesson) {
  try {
    await ensureCatalogInFirestore();
    const { db } = await getFirebaseServices();
    await deleteDoc(doc(db, 'lessonVideos', lesson.id));
    await deleteDoc(doc(db, 'lessons', lesson.id));
    await catalogStore.loadCatalog(true);
    await resequenceAndPersist(courseModules.value, buildLessonsMap());
    learningStore.showToast('Aula removida.');
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao remover aula.');
  }
}

// QUIZ CRUD
const quizModal = reactive<{
  open: boolean;
  quizId: string;
  moduleId: string | null;
  type: 'module' | 'final';
  title: string;
  passingScore: number;
  maxAttempts: number;
  questions: QuizQuestion[];
}>({
  open: false,
  quizId: '',
  moduleId: null,
  type: 'module',
  title: '',
  passingScore: 70,
  maxAttempts: 3,
  questions: []
});

async function openQuizModal(quizId: string, moduleId: string | null, type: 'module' | 'final', defaultTitle: string) {
  quizModal.quizId = quizId;
  quizModal.moduleId = moduleId;
  quizModal.type = type;
  quizModal.title = defaultTitle;
  const existing = await learningStore.fetchQuiz(quizId);
  if (existing) {
    quizModal.title = existing.title;
    quizModal.passingScore = existing.passingScore;
    quizModal.maxAttempts = existing.maxAttempts;
    quizModal.questions = existing.questions.map((q) => ({ ...q, options: [...q.options] }));
  } else {
    quizModal.passingScore = selectedCourse.value?.passingScore || 70;
    quizModal.maxAttempts = selectedCourse.value?.maxAttempts || 3;
    quizModal.questions = [
      {
        id: `q_${Date.now().toString(36)}`,
        type: 'mcq',
        prompt: '',
        options: ['', '', ''],
        correctIndex: 0
      }
    ];
  }
  quizModal.open = true;
}

function addQuizQuestion() {
  quizModal.questions.push({
    id: `q_${Date.now().toString(36)}_${quizModal.questions.length}`,
    type: 'mcq',
    prompt: '',
    options: ['', '', ''],
    correctIndex: 0
  });
}

function onQuestionTypeChange(q: QuizQuestion) {
  if (q.type === 'tf') {
    q.options = ['Verdadeiro', 'Falso'];
    if (q.correctIndex > 1) q.correctIndex = 0;
  } else if (q.options.length < 3) {
    q.options = ['', '', ''];
    q.correctIndex = 0;
  }
}

async function saveQuiz() {
  if (!selectedCourse.value) return;
  savingEntity.value = true;
  try {
    await ensureCatalogInFirestore();
    const { db } = await getFirebaseServices();
    const payload: Quiz = {
      id: quizModal.quizId,
      courseId: selectedCourse.value.id,
      moduleId: quizModal.moduleId,
      type: quizModal.type,
      title: quizModal.title,
      passingScore: Math.max(1, Math.min(100, quizModal.passingScore)),
      maxAttempts: Math.max(1, Math.min(20, quizModal.maxAttempts)),
      questions: quizModal.questions
    };
    const quizRef = doc(db, 'quizzes', payload.id);
    const existingQuizSnap = await getDoc(quizRef);
    const batch = writeBatch(db);
    if (existingQuizSnap.exists()) {
      batch.update(quizRef, {
        title: payload.title,
        passingScore: payload.passingScore,
        maxAttempts: payload.maxAttempts,
        questions: payload.questions,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(quizRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    if (quizModal.moduleId) {
      batch.set(
        doc(db, 'modules', quizModal.moduleId),
        { quizId: payload.id, updatedAt: serverTimestamp() },
        { merge: true }
      );
    }
    await batch.commit();
    quizModal.open = false;
    await catalogStore.loadCatalog(true);
    learningStore.showToast('Questionário guardado com sucesso.');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `quizzes/${quizModal.quizId}`);
  } finally {
    savingEntity.value = false;
  }
}

// TRABALHOS SUBMETIDOS (AVALIAÇÃO PELO DOCENTE / ADMIN)
const loadingAssignments = ref(false);
const assignmentSubmissions = ref<AssignmentSubmission[]>([]);
const assignmentStatusFilter = ref<'all' | AssignmentSubmissionStatus>('all');
const savingReviewId = ref('');
const reviewDrafts = reactive<Record<string, { score: number; feedback: string }>>({});

const pendingSubmissionsCount = computed(
  () => assignmentSubmissions.value.filter((s) => s.status === 'submitted').length
);

const filteredSubmissions = computed(() =>
  assignmentSubmissions.value.filter(
    (s) => assignmentStatusFilter.value === 'all' || s.status === assignmentStatusFilter.value
  )
);

function formatTimestamp(ts: unknown): string {
  const ms = timestampToMillis(ts);
  return ms ? new Date(ms).toLocaleString('pt-PT') : 'Agora';
}

function moduleLabelById(moduleId: string | null): string {
  if (!moduleId) return 'Módulo';
  const idx = courseModules.value.findIndex((m) => m.id === moduleId);
  if (idx < 0) return 'Módulo';
  return `Módulo ${idx + 1}: ${courseModules.value[idx].title}`;
}

async function loadSubmittedAssignments() {
  subTab.value = 'assignments';
  if (!selectedCourse.value) return;
  loadingAssignments.value = true;
  try {
    const { db } = await getFirebaseServices();
    const cid = selectedCourse.value.id;
    const snap = await getDocs(query(collection(db, 'assignmentSubmissions'), where('courseId', '==', cid)));
    const list: AssignmentSubmission[] = [];
    snap.forEach((d) => {
      const sub = d.data() as AssignmentSubmission;
      list.push(sub);
      reviewDrafts[sub.id] = {
        score: typeof sub.score === 'number' ? sub.score : 80,
        feedback: sub.feedback || ''
      };
    });
    list.sort((a, b) => (timestampToMillis(b.submittedAt) || 0) - (timestampToMillis(a.submittedAt) || 0));
    assignmentSubmissions.value = list;
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao carregar trabalhos submetidos.');
  } finally {
    loadingAssignments.value = false;
  }
}

async function reviewAssignmentSubmission(sub: AssignmentSubmission, nextStatus: 'approved' | 'revision') {
  const draft = reviewDrafts[sub.id];
  if (!draft) return;
  const numericScore = Math.max(0, Math.min(100, Math.round(Number(draft.score) || 0)));
  savingReviewId.value = sub.id;
  try {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'assignmentSubmissions', sub.id), {
      status: nextStatus,
      score: numericScore,
      feedback: draft.feedback.trim().slice(0, 2000) || null,
      reviewedBy: authStore.displayName.slice(0, 150),
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    learningStore.showToast(
      nextStatus === 'approved' ? `Trabalho aprovado (${numericScore}%).` : 'Pedido de revisão enviado ao estudante.'
    );
    await loadSubmittedAssignments();
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao gravar avaliação.');
  } finally {
    savingReviewId.value = '';
  }
}

// PROGRESSO DOS ESTUDANTES
interface StudentProgressRow {
  uid: string;
  name: string;
  email: string;
  studentNumber: string;
  status: string;
  activated: boolean;
  expired: boolean;
  durationLabel: string;
  completedLessons: number;
  percent: number;
  approvedWorks: number;
  passedQuizzes: number;
}

const loadingProgress = ref(false);
const studentRows = ref<StudentProgressRow[]>([]);

async function loadStudentProgress() {
  subTab.value = 'progress';
  if (!selectedCourse.value) return;
  loadingProgress.value = true;
  try {
    const { db } = await getFirebaseServices();
    const cid = selectedCourse.value.id;
    const [enrSnap, progSnap, attSnap, subSnap] = await Promise.all([
      getDocs(query(collection(db, 'enrollments'), where('courseId', '==', cid))),
      getDocs(query(collection(db, 'progress'), where('courseId', '==', cid))),
      getDocs(query(collection(db, 'attempts'), where('courseId', '==', cid))),
      getDocs(query(collection(db, 'assignmentSubmissions'), where('courseId', '==', cid)))
    ]);

    const completedCountByUid: Record<string, number> = {};
    progSnap.forEach((d) => {
      const p = d.data() as LessonProgress;
      if (p.completed) {
        completedCountByUid[p.uid] = (completedCountByUid[p.uid] || 0) + 1;
      }
    });

    const passedSetByUid: Record<string, Set<string>> = {};
    attSnap.forEach((d) => {
      const a = d.data() as QuizAttempt;
      if (a.passed) {
        if (!passedSetByUid[a.uid]) passedSetByUid[a.uid] = new Set();
        passedSetByUid[a.uid].add(a.quizId);
      }
    });

    const approvedWorksByUid: Record<string, Set<string>> = {};
    subSnap.forEach((d) => {
      const s = d.data() as AssignmentSubmission;
      if (s.status === 'approved') {
        if (!approvedWorksByUid[s.uid]) approvedWorksByUid[s.uid] = new Set();
        approvedWorksByUid[s.uid].add(s.assignmentId);
      }
    });

    const total = Math.max(1, totalCourseLessons.value);
    const now = Date.now();
    const rows: StudentProgressRow[] = [];
    enrSnap.forEach((d) => {
      const e = d.data() as Enrollment;
      const done = completedCountByUid[e.studentUid] || 0;
      const expired = isEnrollmentExpired(e, now);
      const expMs = timestampToMillis(e.expiresAt);
      const durationLabel = expMs
        ? `Expira: ${new Date(expMs).toLocaleString('pt-PT')}`
        : formatAccessDuration(e.accessDurationMinutes);
      rows.push({
        uid: e.studentUid,
        name: e.studentName,
        email: e.studentEmail,
        studentNumber: e.studentNumber,
        status: e.status,
        activated: e.activated,
        expired,
        durationLabel,
        completedLessons: done,
        percent: Math.min(100, Math.round((done / total) * 100)),
        approvedWorks: approvedWorksByUid[e.studentUid]?.size || 0,
        passedQuizzes: passedSetByUid[e.studentUid]?.size || 0
      });
    });

    studentRows.value = rows;
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao carregar progresso.');
  } finally {
    loadingProgress.value = false;
  }
}

watch(selectedCourseId, () => {
  if (subTab.value === 'progress') {
    loadStudentProgress();
  } else if (subTab.value === 'assignments') {
    loadSubmittedAssignments();
  }
});
</script>
