<template>
  <div class="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 space-y-6">
    <!-- CABEÇALHO E KPIs -->
    <header class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-[#a435f0]">Administração Dondza</span>
          <h1 class="text-2xl font-extrabold text-[#1c1d1f] mt-0.5">Painel de gestão da plataforma</h1>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="px-4 py-2 text-xs sm:text-sm font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8] cursor-pointer"
            @click="goToCoursesAndCreate"
          >
            + Novo curso
          </button>
          <button
            type="button"
            class="px-3.5 py-2 text-xs sm:text-sm font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-[#f7f9fa] cursor-pointer"
            @click="switchTab('courses')"
          >
            Gerir cursos e aulas
          </button>
          <button
            type="button"
            :disabled="seeding"
            class="px-3.5 py-2 text-xs sm:text-sm font-bold bg-[#007981] text-white rounded-md hover:bg-[#006168] cursor-pointer disabled:opacity-60"
            @click="handlePublishSeed"
          >
            {{ seeding ? 'A publicar catálogo' : catalogStore.usingFallbackSeed ? 'Publicar catálogo inicial no Firestore' : 'Sincronizar catálogo inicial' }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <button
          type="button"
          class="text-left bg-white border border-[#d1d7dc] rounded-lg p-4 hover:border-[#a435f0] transition-colors cursor-pointer"
          @click="switchTab('courses')"
        >
          <span class="text-xs font-semibold text-[#a435f0]">Cursos no catálogo</span>
          <div class="text-2xl font-extrabold text-[#1c1d1f] mt-1 tabular-nums">{{ orderedCourses.length }}</div>
        </button>
        <div class="bg-white border border-[#d1d7dc] rounded-lg p-4">
          <span class="text-xs font-semibold text-[#6a6f73]">Contas registadas</span>
          <div class="text-2xl font-extrabold text-[#1c1d1f] mt-1 tabular-nums">{{ users.length }}</div>
        </div>
        <div class="bg-white border border-[#d1d7dc] rounded-lg p-4">
          <span class="text-xs font-semibold text-[#6a6f73]">Contas pendentes</span>
          <div class="text-2xl font-extrabold text-[#b4690e] mt-1 tabular-nums">{{ pendingUsersCount }}</div>
        </div>
        <div class="bg-white border border-[#d1d7dc] rounded-lg p-4">
          <span class="text-xs font-semibold text-[#6a6f73]">Inscrições pendentes</span>
          <div class="text-2xl font-extrabold text-[#a435f0] mt-1 tabular-nums">{{ pendingEnrollmentsCount }}</div>
        </div>
        <div class="bg-white border border-[#d1d7dc] rounded-lg p-4 col-span-2 lg:col-span-1">
          <span class="text-xs font-semibold text-[#6a6f73]">Pedidos de ajuda abertos</span>
          <div class="text-2xl font-extrabold text-[#007981] mt-1 tabular-nums">{{ openHelpCount }}</div>
        </div>
      </div>
    </header>

    <!-- SEPARADORES -->
    <nav class="flex flex-wrap items-center gap-1 sm:gap-2 border-b border-[#d1d7dc]">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 cursor-pointer"
        :class="activeTab === tab.id ? 'border-[#1c1d1f] text-[#1c1d1f]' : 'border-transparent text-[#6a6f73] hover:text-[#1c1d1f]'"
        @click="switchTab(tab.id)"
      >
        {{ tab.label }}
      </button>
    </nav>

    <!-- ABA 1: CONTAS E DOCENTES -->
    <section v-if="activeTab === 'accounts'" class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          <input
            v-model="userSearch"
            type="search"
            placeholder="Procurar por nome, e-mail ou DONDZA"
            class="border border-[#d1d7dc] rounded-md px-3 py-1.5 text-sm bg-white w-60"
          />
          <select v-model="userRoleFilter" class="border border-[#d1d7dc] rounded-md px-3 py-1.5 text-sm bg-white">
            <option value="all">Todos os perfis</option>
            <option value="student">Estudantes</option>
            <option value="teacher">Docentes</option>
            <option value="admin">Administradores</option>
          </select>
          <select v-model="userStatusFilter" class="border border-[#d1d7dc] rounded-md px-3 py-1.5 text-sm bg-white">
            <option value="all">Todos os estados</option>
            <option value="pending">Pendentes</option>
            <option value="active">Activas</option>
            <option value="rejected">Recusadas</option>
            <option value="suspended">Suspensas</option>
          </select>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="px-3.5 py-1.5 text-xs font-bold bg-[#007981] text-white rounded-md hover:bg-[#006168] cursor-pointer"
            @click="openTeacherModal"
          >
            + Criar docente com credenciais
          </button>
          <button type="button" class="px-3 py-1.5 text-xs font-bold border border-[#d1d7dc] rounded-md bg-white cursor-pointer" @click="loadAllAdminData">
            Actualizar dados
          </button>
        </div>
      </div>

      <div class="bg-white border border-[#d1d7dc] rounded-lg overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr class="bg-[#f7f9fa] border-b border-[#d1d7dc] text-[#6a6f73]">
              <th class="py-2.5 px-4 font-bold">Utilizador</th>
              <th class="py-2.5 px-4 font-bold">Número</th>
              <th class="py-2.5 px-4 font-bold">Perfil</th>
              <th class="py-2.5 px-4 font-bold">Estado</th>
              <th class="py-2.5 px-4 font-bold">Acções</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#d1d7dc]">
            <tr v-for="u in filteredUsers" :key="u.uid" class="hover:bg-[#f7f9fa]">
              <td class="py-3 px-4">
                <div class="font-bold text-[#1c1d1f]">{{ u.name }}</div>
                <div class="text-xs text-[#6a6f73]">{{ u.email }} {{ u.phone ? `· ${u.phone}` : '' }}</div>
              </td>
              <td class="py-3 px-4 font-mono text-xs font-bold text-[#007981] tabular-nums">
                {{ u.role === 'teacher' ? 'Docente' : u.studentNumber || 'Sem número' }}
              </td>
              <td class="py-3 px-4">
                <select
                  :value="u.role"
                  class="border border-[#d1d7dc] rounded px-2 py-1 text-xs bg-white"
                  @change="changeUserRole(u, ($event.target as HTMLSelectElement).value as 'student' | 'teacher' | 'admin')"
                >
                  <option value="student">Estudante</option>
                  <option value="teacher">Professor</option>
                  <option value="admin">Administrador</option>
                </select>
                <button
                  v-if="u.role === 'teacher'"
                  type="button"
                  class="block mt-1 text-[11px] font-bold text-[#007981] hover:underline cursor-pointer"
                  @click="openAssignCourses(u)"
                >
                  Atribuir cursos ({{ u.assignedCourseIds?.length || 0 }})
                </button>
              </td>
              <td class="py-3 px-4">
                <span
                  class="inline-block px-2 py-0.5 rounded text-[11px] font-bold"
                  :class="statusBadgeClass(u.status)"
                >
                  {{ statusText(u.status) }}
                </span>
              </td>
              <td class="py-3 px-4">
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-if="u.status !== 'active'"
                    type="button"
                    class="px-2.5 py-1 text-xs font-bold bg-[#1e6055] text-white rounded cursor-pointer"
                    @click="approveUserAccount(u)"
                  >
                    Aprovar
                  </button>
                  <button
                    v-if="u.status === 'pending'"
                    type="button"
                    class="px-2.5 py-1 text-xs font-bold border border-[#b32d0f] text-[#b32d0f] rounded cursor-pointer"
                    @click="updateUserStatus(u, 'rejected')"
                  >
                    Recusar
                  </button>
                  <button
                    v-if="u.status === 'active'"
                    type="button"
                    class="px-2.5 py-1 text-xs font-bold border border-[#b32d0f] text-[#b32d0f] rounded cursor-pointer"
                    @click="updateUserStatus(u, 'suspended')"
                  >
                    Suspender
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="5" class="py-6 px-4 text-center text-xs text-[#6a6f73]">
                Nenhuma conta encontrada com os critérios seleccionados.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ABA 2: INSCRIÇÕES E CÓDIGOS -->
    <section v-if="activeTab === 'enrollments'" class="space-y-6">
      <!-- INSCRIÇÕES -->
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-lg font-bold text-[#1c1d1f]">Pedidos de inscrição e confirmação de pagamentos</h2>
          <select v-model="enrollmentFilter" class="border border-[#d1d7dc] rounded-md px-3 py-1.5 text-sm bg-white">
            <option value="all">Todas as inscrições</option>
            <option value="pending">Pendentes</option>
            <option value="confirmed">Confirmadas</option>
            <option value="rejected">Recusadas</option>
          </select>
        </div>

        <div class="bg-white border border-[#d1d7dc] rounded-lg overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-[#f7f9fa] border-b border-[#d1d7dc] text-[#6a6f73]">
                <th class="py-2.5 px-4 font-bold">Estudante</th>
                <th class="py-2.5 px-4 font-bold">Curso</th>
                <th class="py-2.5 px-4 font-bold">Pagamento e referência</th>
                <th class="py-2.5 px-4 font-bold">Estado / Código</th>
                <th class="py-2.5 px-4 font-bold">Acções</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#d1d7dc]">
              <tr v-for="enr in filteredEnrollments" :key="enr.id" class="hover:bg-[#f7f9fa]">
                <td class="py-3 px-4">
                  <div class="font-bold text-[#1c1d1f]">{{ enr.studentName }}</div>
                  <div class="text-xs font-mono text-[#007981]">{{ enr.studentNumber }}</div>
                </td>
                <td class="py-3 px-4 font-semibold text-[#1c1d1f]">{{ enr.courseTitle }}</td>
                <td class="py-3 px-4">
                  <div class="font-semibold">{{ enr.paymentMethod }}</div>
                  <div class="font-mono text-xs text-[#6a6f73]">Ref: {{ enr.paymentRef }}</div>
                  <div v-if="enr.notes" class="text-[11px] text-[#6a6f73]">{{ enr.notes }}</div>
                </td>
                <td class="py-3 px-4">
                  <div class="font-bold text-xs" :class="isEnrollmentExpired(enr) ? 'text-[#b32d0f]' : enr.status === 'confirmed' ? 'text-[#1e6055]' : enr.status === 'rejected' ? 'text-[#b32d0f]' : 'text-[#b4690e]'">
                    {{ isEnrollmentExpired(enr) ? 'Expirado' : enr.status === 'confirmed' ? (enr.activated ? 'Activado' : 'Confirmado') : enr.status === 'rejected' ? 'Recusado' : 'Pendente' }}
                  </div>
                  <div class="text-[11px] text-[#6a6f73] mt-0.5">
                    {{ formatEnrollmentValidity(enr) }}
                  </div>
                  <div v-if="enr.accessCode" class="mt-1 flex items-center gap-2">
                    <span class="font-mono font-bold text-xs bg-[#f7f9fa] border border-[#d1d7dc] px-2 py-0.5 rounded">
                      {{ enr.accessCode }}
                    </span>
                    <button
                      type="button"
                      class="text-[11px] font-bold text-[#a435f0] hover:underline cursor-pointer"
                      @click="copyCode(enr.accessCode)"
                    >
                      Copiar
                    </button>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-if="enr.status === 'pending'"
                      type="button"
                      class="px-2.5 py-1 text-xs font-bold bg-[#1e6055] text-white rounded cursor-pointer"
                      @click="openConfirmModal(enr)"
                    >
                      Confirmar e gerar código
                    </button>
                    <button
                      v-if="enr.status === 'pending'"
                      type="button"
                      class="px-2.5 py-1 text-xs font-bold border border-[#b32d0f] text-[#b32d0f] rounded cursor-pointer"
                      @click="rejectEnrollment(enr)"
                    >
                      Recusar
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredEnrollments.length === 0">
                <td colspan="5" class="py-6 px-4 text-center text-xs text-[#6a6f73]">
                  Nenhuma inscrição neste filtro.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- CÓDIGO MANUAL E REVOGAÇÃO -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-5 bg-white border border-[#d1d7dc] rounded-lg p-5 space-y-3">
          <h3 class="text-base font-bold text-[#1c1d1f]">Emitir código manual</h3>
          <p class="text-xs text-[#6a6f73]">
            Gere um código único de 8 caracteres ligado directamente a um estudante aprovado e a um curso, definindo a duração do acesso.
          </p>
          <form class="space-y-3" @submit.prevent="createManualCode">
            <div>
              <label class="block text-xs font-bold mb-1">Estudante aprovado *</label>
              <select v-model="manualCodeForm.studentUid" required class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white">
                <option value="" disabled>Seleccione um estudante</option>
                <option v-for="s in activeStudentsWithNumber" :key="s.uid" :value="s.uid">
                  {{ s.studentNumber }} · {{ s.name }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Curso *</label>
              <select
                v-model="manualCodeForm.courseId"
                required
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm bg-white"
                @change="onManualCourseChange"
              >
                <option value="" disabled>Seleccione um curso</option>
                <option v-for="c in catalogStore.courses" :key="c.id" :value="c.id">{{ c.title }}</option>
              </select>
            </div>
            <AccessDurationField
              v-model="manualCodeForm.accessDurationMinutes"
              label="Tempo de acesso deste código"
            />
            <button type="submit" class="w-full px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer">
              Gerar código manual
            </button>
          </form>
        </div>

        <div class="lg:col-span-7 bg-white border border-[#d1d7dc] rounded-lg overflow-hidden">
          <div class="px-5 py-3.5 border-b border-[#d1d7dc] bg-[#f7f9fa] flex items-center justify-between">
            <h3 class="text-sm font-bold text-[#1c1d1f]">Códigos de acesso emitidos</h3>
            <span class="text-xs text-[#6a6f73] tabular-nums">{{ accessCodes.length }} códigos</span>
          </div>
          <div class="max-h-[380px] overflow-y-auto divide-y divide-[#d1d7dc]">
            <div v-for="ac in accessCodes" :key="ac.code" class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span class="font-mono font-bold text-sm text-[#1c1d1f]">{{ ac.code }}</span>
                <span class="ml-2 text-[#6a6f73]">{{ ac.studentNumber || ac.studentUid }} · {{ ac.courseId.toUpperCase() }}</span>
                <div class="text-[11px] text-[#007981] mt-0.5">
                  {{ formatAccessDuration(ac.accessDurationMinutes) }}
                  <span v-if="ac.expiresAt"> · Expira: {{ formatTimestamp(ac.expiresAt) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span
                  class="font-bold px-2 py-0.5 rounded text-[11px]"
                  :class="ac.status === 'activated' ? 'bg-[#e8f6f3] text-[#1e6055]' : ac.status === 'revoked' ? 'bg-[#fdf2f0] text-[#b32d0f]' : 'bg-[#ede5f9] text-[#a435f0]'"
                >
                  {{ ac.status === 'activated' ? 'Activado' : ac.status === 'revoked' ? 'Revogado' : 'Emitido' }}
                </span>
                <button
                  type="button"
                  class="text-[#007981] font-bold hover:underline cursor-pointer"
                  @click="copyCode(ac.code)"
                >
                  Copiar
                </button>
                <button
                  v-if="ac.status !== 'revoked'"
                  type="button"
                  class="text-[#b32d0f] font-bold hover:underline cursor-pointer"
                  @click="revokeAccessCode(ac)"
                >
                  Revogar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ABA 3: CURSOS E CURRÍCULO -->
    <section v-if="activeTab === 'courses'" class="space-y-6">
      <div class="bg-white border border-[#d1d7dc] rounded-lg p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold text-[#1c1d1f]">Catálogo completo de cursos</h2>
            <p class="text-xs text-[#6a6f73]">
              Crie novos cursos, carregue ou altere imagens de capa, defina preços, vídeos de pré-visualização e tempo de inscrição.
            </p>
          </div>
          <button
            type="button"
            class="px-3.5 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer"
            @click="openCourseModal()"
          >
            + Novo curso
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="c in orderedCourses" :key="c.id" class="border border-[#d1d7dc] rounded-md overflow-hidden flex flex-col justify-between bg-white">
            <div>
              <div class="aspect-video bg-[#f7f9fa] border-b border-[#d1d7dc] relative overflow-hidden">
                <img
                  v-if="c.imageUrl"
                  :src="c.imageUrl"
                  :alt="c.title"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-cover"
                />
                <div v-else class="w-full h-full bg-gradient-to-br from-[#1c1d1f] to-[#007981] text-white p-3 flex items-end text-xs font-bold">
                  {{ c.title }}
                </div>
                <span
                  class="absolute top-2 right-2 px-2 py-0.5 rounded text-[11px] font-bold"
                  :class="c.published ? 'bg-[#e8f6f3] text-[#1e6055]' : 'bg-[#fef7e0] text-[#b4690e]'"
                >
                  {{ c.published ? 'Publicado' : 'Oculto' }}
                </span>
              </div>
              <div class="p-4 space-y-1.5">
                <div class="flex items-center justify-between text-[11px] text-[#6a6f73]">
                  <span class="uppercase font-bold">{{ c.category }}</span>
                  <span v-if="c.badge" class="font-bold text-[#3d3c0a] bg-[#eceb98] px-1.5 py-0.5 rounded">{{ c.badge }}</span>
                </div>
                <h3 class="text-sm font-bold text-[#1c1d1f]">{{ c.title }}</h3>
                <p class="text-xs text-[#6a6f73] tabular-nums">
                  <strong class="text-[#1c1d1f]">{{ c.priceMzn.toLocaleString('pt-MZ') }} MZN</strong> · {{ c.durationHours }}h · Nota {{ c.passingScore }}%
                </p>
                <p class="text-[11px] text-[#007981] font-semibold">
                  Validade: {{ formatAccessDuration(c.accessDurationMinutes) }}
                  <span v-if="c.previewYoutubeId" class="ml-1 text-[#6a6f73]">· Pré-visualização definida</span>
                </p>
                <p class="text-[11px] text-[#6a6f73]">
                  Conclusão: {{ isCourseFinalAssignmentMode(c) ? 'Trabalho de investigação final' : 'Avaliação final' }}
                  <span v-if="c.studyGuideUrl" class="text-[#1e6055] font-semibold"> · Guia de estudo ligado</span>
                </p>
              </div>
            </div>
            <div class="p-3 pt-0 flex flex-wrap gap-2">
              <button
                type="button"
                class="flex-1 px-3 py-1.5 text-xs font-bold border border-[#1c1d1f] rounded hover:bg-[#f7f9fa] cursor-pointer"
                @click="openCourseModal(c)"
              >
                Editar curso
              </button>
              <button
                type="button"
                class="px-2.5 py-1.5 text-xs font-bold border border-[#007981] text-[#007981] rounded hover:bg-[#e8f6f3] cursor-pointer"
                @click="focusCurriculumForCourse(c.id)"
              >
                Módulos e aulas
              </button>
              <button
                type="button"
                class="px-2.5 py-1.5 text-xs font-bold border border-[#d1d7dc] rounded hover:bg-[#f7f9fa] cursor-pointer"
                @click="toggleCoursePublished(c)"
              >
                {{ c.published ? 'Ocultar' : 'Publicar' }}
              </button>
              <button
                v-if="confirmDeleteCourseId !== c.id"
                type="button"
                class="px-2.5 py-1.5 text-xs font-bold border border-[#b32d0f] text-[#b32d0f] rounded hover:bg-[#fdf2f0] cursor-pointer"
                @click="confirmDeleteCourseId = c.id"
              >
                Remover
              </button>
              <button
                v-else
                type="button"
                class="px-2.5 py-1.5 text-xs font-bold bg-[#b32d0f] text-white rounded cursor-pointer"
                @click="deleteCourseRecord(c)"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div id="curriculum-editor-section">
        <CurriculumEditor :courses="orderedCourses" :focus-course-id="focusedCourseId" />
      </div>
    </section>

    <!-- ABA 4: CERTIFICADOS -->
    <section v-if="activeTab === 'certificates'" class="bg-white border border-[#d1d7dc] rounded-lg overflow-x-auto">
      <table class="w-full text-left border-collapse text-xs sm:text-sm">
        <thead>
          <tr class="bg-[#f7f9fa] border-b border-[#d1d7dc] text-[#6a6f73]">
            <th class="py-2.5 px-4 font-bold">Código</th>
            <th class="py-2.5 px-4 font-bold">Estudante</th>
            <th class="py-2.5 px-4 font-bold">Curso</th>
            <th class="py-2.5 px-4 font-bold">Nota</th>
            <th class="py-2.5 px-4 font-bold">Estado</th>
            <th class="py-2.5 px-4 font-bold">Acções</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#d1d7dc]">
          <tr v-for="cert in certificates" :key="cert.code" class="hover:bg-[#f7f9fa]">
            <td class="py-3 px-4 font-mono text-xs font-bold">{{ cert.code }}</td>
            <td class="py-3 px-4">
              <div class="font-semibold">{{ cert.studentName }}</div>
              <div class="text-xs font-mono text-[#007981]">{{ cert.studentNumber }}</div>
            </td>
            <td class="py-3 px-4">{{ cert.courseTitle }}</td>
            <td class="py-3 px-4 tabular-nums font-bold">{{ cert.finalScore }}%</td>
            <td class="py-3 px-4">
              <span
                class="px-2 py-0.5 rounded text-[11px] font-bold"
                :class="cert.status === 'valid' ? 'bg-[#e8f6f3] text-[#1e6055]' : 'bg-[#fdf2f0] text-[#b32d0f]'"
              >
                {{ cert.status === 'valid' ? 'Válido' : 'Revogado' }}
              </span>
            </td>
            <td class="py-3 px-4 flex flex-wrap gap-2">
              <RouterLink :to="`/verificar/${cert.code}`" class="text-xs font-bold text-[#007981] hover:underline">
                Ver página
              </RouterLink>
              <button
                type="button"
                class="text-xs font-bold cursor-pointer"
                :class="cert.status === 'valid' ? 'text-[#b32d0f]' : 'text-[#1e6055]'"
                @click="toggleCertificateStatus(cert)"
              >
                {{ cert.status === 'valid' ? 'Revogar' : 'Reactivar' }}
              </button>
            </td>
          </tr>
          <tr v-if="certificates.length === 0">
            <td colspan="6" class="py-6 px-4 text-center text-xs text-[#6a6f73]">Nenhum certificado emitido até ao momento.</td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- ABA 5: PEDIDOS DE AJUDA -->
    <section v-if="activeTab === 'help'" class="space-y-3">
      <div v-if="helpRequests.length === 0" class="bg-white border border-[#d1d7dc] rounded-lg p-6 text-sm text-[#6a6f73]">
        Não existem pedidos de ajuda registados.
      </div>
      <div
        v-for="req in helpRequests"
        :key="req.id"
        class="bg-white border border-[#d1d7dc] rounded-lg p-5 space-y-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="text-[11px] font-bold uppercase text-[#007981]">Origem: {{ req.source }}</span>
            <h3 class="text-sm font-bold text-[#1c1d1f]">{{ req.subject }}</h3>
            <p class="text-xs text-[#6a6f73]">
              {{ req.name }} · {{ req.email }} {{ req.phone ? `· ${req.phone}` : '' }}
              {{ req.studentNumber ? `· ${req.studentNumber}` : '' }}
            </p>
          </div>
          <span
            class="px-2.5 py-0.5 rounded text-xs font-bold"
            :class="req.status === 'resolved' ? 'bg-[#e8f6f3] text-[#1e6055]' : 'bg-[#fef7e0] text-[#b4690e]'"
          >
            {{ req.status === 'resolved' ? 'Resolvido' : 'Aberto' }}
          </span>
        </div>
        <p class="text-sm text-[#3e4143]">{{ req.message }}</p>
        <div class="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#d1d7dc]">
          <input
            v-model="req.adminNote"
            type="text"
            placeholder="Nota interna ou resposta da equipa"
            class="flex-1 border border-[#d1d7dc] rounded px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            class="px-3.5 py-1.5 text-xs font-bold bg-[#1c1d1f] text-white rounded cursor-pointer"
            @click="saveHelpRequest(req, req.status === 'resolved' ? 'open' : 'resolved')"
          >
            {{ req.status === 'resolved' ? 'Reabrir pedido' : 'Guardar nota e marcar resolvido' }}
          </button>
        </div>
      </div>
    </section>

    <!-- ABA 6: DEFINIÇÕES -->
    <section v-if="activeTab === 'settings'" class="bg-white border border-[#d1d7dc] rounded-lg p-6 max-w-3xl">
      <h2 class="text-lg font-bold text-[#1c1d1f] mb-4">Definições gerais e instruções de pagamento</h2>
      <form class="space-y-4" @submit.prevent="savePlatformSettings">
        <div>
          <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Instruções de pagamento exibidas na inscrição *</label>
          <textarea
            v-model="settingsForm.paymentInstructions"
            rows="4"
            required
            maxlength="4000"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
          />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">WhatsApp da equipa (apenas dígitos com indicativo) *</label>
            <input v-model="settingsForm.whatsappNumber" type="text" required class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">E-mail de suporte *</label>
            <input v-model="settingsForm.supportEmail" type="email" required class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Telefone visível no rodapé</label>
            <input v-model="settingsForm.supportPhone" type="text" class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Horário de atendimento</label>
            <input v-model="settingsForm.officeHours" type="text" class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Endereço físico</label>
          <input v-model="settingsForm.officeAddress" type="text" class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm" />
        </div>
        <button type="submit" :disabled="savingSettings" class="px-5 py-2.5 text-sm font-bold bg-[#007981] text-white rounded-md cursor-pointer">
          {{ savingSettings ? 'A guardar' : 'Guardar definições' }}
        </button>
      </form>
    </section>

    <!-- MODAL ATRIBUIR CURSOS A DOCENTE -->
    <div v-if="assignModal.open" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div class="bg-white border border-[#d1d7dc] rounded-lg max-w-md w-full p-6 space-y-4">
        <h3 class="text-base font-bold text-[#1c1d1f]">Atribuir cursos a {{ assignModal.teacherName }}</h3>
        <div class="space-y-2 max-h-64 overflow-y-auto">
          <label v-for="c in orderedCourses" :key="c.id" class="flex items-center gap-2 text-sm cursor-pointer">
            <input v-model="assignModal.courseIds" type="checkbox" :value="c.id" class="accent-[#007981]" />
            <span>{{ c.title }}</span>
          </label>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded-md cursor-pointer" @click="assignModal.open = false">
            Cancelar
          </button>
          <button type="button" class="px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer" @click="saveAssignedCourses">
            Guardar atribuições
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL CRIAR DOCENTE COM CREDENCIAIS -->
    <div v-if="teacherModal.open" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white border border-[#d1d7dc] rounded-lg max-w-lg w-full p-6 space-y-4 my-8">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-base font-bold text-[#1c1d1f]">Criar conta de docente</h3>
          <button type="button" class="text-xs font-bold text-[#6a6f73] cursor-pointer" @click="teacherModal.open = false">
            Fechar
          </button>
        </div>

        <div v-if="teacherModal.createdSummary" class="p-4 rounded-md bg-[#e8f6f3] border border-[#0097a1] space-y-2 text-xs text-[#1e6055]">
          <p class="font-bold text-sm">Conta de docente pronta para envio</p>
          <p>O docente já pode iniciar sessão directamente sem precisar de aprovação pendente.</p>
          <div class="bg-white border border-[#d1d7dc] rounded p-3 font-mono text-xs text-[#1c1d1f] space-y-1">
            <div>Nome: {{ teacherModal.createdSummary.name }}</div>
            <div>E-mail: {{ teacherModal.createdSummary.email }}</div>
            <div>Palavra-passe: {{ teacherModal.createdSummary.password }}</div>
            <div>Acesso: {{ teacherModal.createdSummary.loginUrl }}</div>
          </div>
          <div class="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              class="px-3.5 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded cursor-pointer"
              @click="copyTeacherCredentials"
            >
              Copiar credenciais completas
            </button>
            <button
              type="button"
              class="px-3.5 py-2 text-xs font-bold border border-[#d1d7dc] bg-white text-[#1c1d1f] rounded cursor-pointer"
              @click="teacherModal.open = false"
            >
              Concluir
            </button>
          </div>
        </div>

        <form v-else class="space-y-3" @submit.prevent="createTeacherAccount">
          <p class="text-xs text-[#6a6f73]">
            Defina os dados de entrada do docente. A conta fica imediatamente activa e com acesso ao Painel do Docente.
          </p>
          <div>
            <label class="block text-xs font-bold mb-1">Nome completo do docente *</label>
            <input v-model="teacherModal.name" type="text" required maxlength="150" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">E-mail de acesso *</label>
              <input v-model="teacherModal.email" type="email" required class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Telefone ou WhatsApp</label>
              <input v-model="teacherModal.phone" type="tel" maxlength="40" placeholder="+258 84 ..." class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm" />
            </div>
          </div>
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="text-xs font-bold">Palavra-passe inicial (mínimo 6 caracteres) *</label>
              <button type="button" class="text-[11px] font-bold text-[#007981] hover:underline cursor-pointer" @click="generateTeacherPassword">
                Gerar palavra-passe
              </button>
            </div>
            <input v-model="teacherModal.password" type="text" required minlength="6" maxlength="64" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm font-mono" />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1.5">Cursos atribuídos ao docente</label>
            <div class="border border-[#d1d7dc] rounded p-3 max-h-40 overflow-y-auto space-y-1.5 bg-[#f7f9fa]">
              <label v-for="c in orderedCourses" :key="c.id" class="flex items-center gap-2 text-xs cursor-pointer">
                <input v-model="teacherModal.courseIds" type="checkbox" :value="c.id" class="accent-[#007981]" />
                <span>{{ c.title }}</span>
              </label>
            </div>
          </div>
          <p v-if="teacherModal.error" class="text-xs font-semibold text-[#b32d0f]">{{ teacherModal.error }}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded cursor-pointer" @click="teacherModal.open = false">
              Cancelar
            </button>
            <button type="submit" :disabled="teacherModal.saving" class="px-4 py-2 text-xs font-bold bg-[#007981] text-white rounded cursor-pointer disabled:opacity-60">
              {{ teacherModal.saving ? 'A criar docente' : 'Criar docente e gerar credenciais' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL CONFIRMAR INSCRIÇÃO E DURAÇÃO -->
    <div v-if="confirmModal.open && confirmModal.enrollment" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div class="bg-white border border-[#d1d7dc] rounded-lg max-w-md w-full p-6 space-y-4">
        <h3 class="text-base font-bold text-[#1c1d1f]">Confirmar pagamento e emitir código</h3>
        <div class="text-xs text-[#3e4143] space-y-1 bg-[#f7f9fa] border border-[#d1d7dc] rounded p-3">
          <div><strong>Estudante:</strong> {{ confirmModal.enrollment.studentName }} ({{ confirmModal.enrollment.studentNumber }})</div>
          <div><strong>Curso:</strong> {{ confirmModal.enrollment.courseTitle }}</div>
          <div><strong>Referência:</strong> <span class="font-mono">{{ confirmModal.enrollment.paymentRef }}</span></div>
        </div>
        <AccessDurationField
          v-model="confirmModal.accessDurationMinutes"
          label="Tempo de inscrição válido após activação"
          hint="Pode usar a duração predefinida do curso ou ajustar para este estudante."
        />
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded cursor-pointer" @click="confirmModal.open = false">
            Cancelar
          </button>
          <button type="button" :disabled="confirmModal.saving" class="px-4 py-2 text-xs font-bold bg-[#1e6055] text-white rounded cursor-pointer" @click="confirmEnrollment">
            {{ confirmModal.saving ? 'A confirmar' : 'Confirmar e gerar código' }}
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL CURSO COMPLETO -->
    <div v-if="courseModal.open" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white border border-[#d1d7dc] rounded-lg max-w-2xl w-full p-6 space-y-3 my-8 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#d1d7dc]">
          <h3 class="text-base font-bold text-[#1c1d1f]">{{ courseModal.isEdit ? 'Editar curso completo' : 'Criar novo curso' }}</h3>
          <button type="button" class="text-xs font-bold text-[#6a6f73] cursor-pointer" @click="courseModal.open = false">
            Fechar
          </button>
        </div>
        <form class="space-y-3" @submit.prevent="saveCourseModal">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Título *</label>
              <input
                v-model="courseModal.title"
                type="text"
                required
                class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm"
                @input="onCourseTitleInput"
              />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Identificador (slug) *</label>
              <input v-model="courseModal.id" type="text" required :disabled="courseModal.isEdit" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm font-mono" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Categoria *</label>
              <select v-model="courseModal.category" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm bg-white">
                <option value="operacoes">Operações e Segurança</option>
                <option value="negocios">Negócios e Pessoas</option>
                <option value="iso">Normas ISO</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">Subtítulo</label>
            <input v-model="courseModal.subtitle" type="text" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">Descrição</label>
            <textarea v-model="courseModal.description" rows="2" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-sm" />
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Preço MZN</label>
              <input v-model.number="courseModal.priceMzn" type="number" min="0" required class="w-full border border-[#d1d7dc] rounded px-2.5 py-1.5 text-sm tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Horas</label>
              <input v-model.number="courseModal.durationHours" type="number" min="1" required class="w-full border border-[#d1d7dc] rounded px-2.5 py-1.5 text-sm tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Nota min %</label>
              <input v-model.number="courseModal.passingScore" type="number" min="1" max="100" required class="w-full border border-[#d1d7dc] rounded px-2.5 py-1.5 text-sm tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Tentativas</label>
              <input v-model.number="courseModal.maxAttempts" type="number" min="1" max="20" required class="w-full border border-[#d1d7dc] rounded px-2.5 py-1.5 text-sm tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Ordem</label>
              <input v-model.number="courseModal.order" type="number" min="0" max="1000" required class="w-full border border-[#d1d7dc] rounded px-2.5 py-1.5 text-sm tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Etiqueta</label>
              <input v-model="courseModal.badge" type="text" maxlength="40" placeholder="Mais vendido" class="w-full border border-[#d1d7dc] rounded px-2.5 py-1.5 text-sm" />
            </div>
          </div>

          <!-- IMAGEM DE CAPA COM UPLOAD LOCAL OU LIGAÇÃO -->
          <div class="p-3 bg-[#f7f9fa] border border-[#d1d7dc] rounded-md space-y-2">
            <label class="block text-xs font-bold text-[#1c1d1f]">Imagem de capa do curso</label>
            <div class="flex flex-col sm:flex-row gap-3 items-start">
              <div class="w-36 aspect-video bg-white border border-[#d1d7dc] rounded overflow-hidden shrink-0">
                <img v-if="courseModal.imageUrl" :src="courseModal.imageUrl" alt="Pré-visualização" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
              </div>
              <div class="flex-1 w-full space-y-2">
                <input
                  v-model="courseModal.imageUrl"
                  type="text"
                  placeholder="Cole a ligação da imagem (https://...) ou carregue abaixo"
                  class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs bg-white"
                />
                <div class="flex flex-wrap items-center gap-2">
                  <label class="px-3 py-1.5 text-[11px] font-bold bg-[#1c1d1f] text-white rounded cursor-pointer">
                    Carregar imagem do dispositivo
                    <input type="file" accept="image/*" class="hidden" @change="handleCourseImageFile" />
                  </label>
                  <button
                    v-for="preset in imagePresets"
                    :key="preset.label"
                    type="button"
                    class="px-2 py-1 text-[11px] border border-[#d1d7dc] bg-white rounded cursor-pointer hover:bg-[#eef2f5]"
                    @click="courseModal.imageUrl = preset.url"
                  >
                    {{ preset.label }}
                  </button>
                </div>
                <p v-if="courseImageError" class="text-[11px] font-semibold text-[#b32d0f]">{{ courseImageError }}</p>
              </div>
            </div>
          </div>

          <!-- VÍDEO DE PRÉ-VISUALIZAÇÃO E TEMPO DE INSCRIÇÃO -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-[#f7f9fa] border border-[#d1d7dc] rounded-md">
            <div>
              <label class="block text-xs font-bold mb-1">Vídeo de pré-visualização (cartão do preço)</label>
              <input
                v-model="courseModal.previewYoutubeInput"
                type="text"
                placeholder="https://youtu.be/... ou ID (opcional)"
                class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs bg-white"
              />
              <p v-if="extractedModalPreviewId" class="text-[11px] text-[#1e6055] font-mono mt-1">
                ID extraído: {{ extractedModalPreviewId }}
              </p>
              <p v-else-if="courseModal.previewYoutubeInput.trim()" class="text-[11px] text-[#b32d0f] mt-1">
                Ligação ou ID do YouTube inválido.
              </p>
              <p v-else class="text-[11px] text-[#6a6f73] mt-1">
                Se ficar vazio usa a primeira aula gratuita do Módulo 1.
              </p>
            </div>
            <div>
              <AccessDurationField
                v-model="courseModal.accessDurationMinutes"
                label="Tempo de inscrição (validade padrão)"
              />
            </div>
          </div>

          <!-- GUIA DE ESTUDO DO CURSO E AVALIAÇÃO FINAL -->
          <div class="p-3 bg-[#f7f9fa] border border-[#d1d7dc] rounded-md space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold mb-1">Guia de estudo / Plano temático do curso (Google Drive ou PDF)</label>
                <input
                  v-model="courseModal.studyGuideUrl"
                  type="url"
                  maxlength="600"
                  placeholder="https://drive.google.com/file/d/... (opcional)"
                  class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs bg-white"
                />
                <p v-if="normalizedCourseGuide.valid && normalizedCourseGuide.isGoogleDrive" class="text-[11px] text-[#1e6055] mt-1 font-semibold">
                  Ligação Google Drive detectada (download directo no dispositivo do estudante).
                </p>
                <p v-else-if="normalizedCourseGuide.valid" class="text-[11px] text-[#1e6055] mt-1 font-semibold">
                  Ligação válida para download directo.
                </p>
                <p v-else-if="courseModal.studyGuideUrl.trim()" class="text-[11px] text-[#b32d0f] mt-1">
                  Introduza uma ligação válida iniciada por https:// ou http://.
                </p>
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Nome do botão do guia do curso (opcional)</label>
                <input
                  v-model="courseModal.studyGuideTitle"
                  type="text"
                  maxlength="150"
                  placeholder="Ex: Plano temático geral do curso"
                  class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs bg-white"
                />
              </div>
            </div>

            <div class="pt-2 border-t border-[#d1d7dc] space-y-2">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold mb-1">Avaliação final do curso (antes do certificado)</label>
                  <select v-model="courseModal.finalAssessmentType" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs bg-white font-semibold">
                    <option value="assignment">Trabalho de investigação final (sem quiz)</option>
                    <option value="quiz">Questionário final (Quiz)</option>
                  </select>
                </div>
                <div v-if="courseModal.finalAssessmentType === 'assignment'">
                  <label class="block text-xs font-bold mb-1">Tema do trabalho de investigação final</label>
                  <input
                    v-model="courseModal.finalAssignmentTitle"
                    type="text"
                    maxlength="200"
                    placeholder="Ex: Trabalho final de investigação aplicada"
                    class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs bg-white"
                  />
                </div>
              </div>
              <div v-if="courseModal.finalAssessmentType === 'assignment'">
                <label class="block text-xs font-bold mb-1">Orientações do trabalho final para o estudante</label>
                <textarea
                  v-model="courseModal.finalAssignmentInstructions"
                  rows="2"
                  maxlength="4000"
                  placeholder="Descreva os objectivos, estrutura e critérios do trabalho final de investigação."
                  class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs bg-white"
                />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">O que vai aprender (uma linha por ponto)</label>
              <textarea v-model="courseModal.outcomesText" rows="3" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Destinatários (uma linha por perfil)</label>
              <textarea v-model="courseModal.audienceText" rows="3" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Requisitos</label>
              <input v-model="courseModal.requirements" type="text" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Tópicos (separados por vírgula)</label>
              <input v-model="courseModal.topicsText" type="text" placeholder="HST, Segurança, ISO 45001" class="w-full border border-[#d1d7dc] rounded px-3 py-1.5 text-xs" />
            </div>
          </div>

          <label class="flex items-center gap-2 text-xs font-bold">
            <input v-model="courseModal.published" type="checkbox" class="accent-[#1e6055]" />
            <span>Curso publicado e visível no catálogo</span>
          </label>
          <p v-if="courseModalError" class="text-xs font-semibold text-[#b32d0f]">{{ courseModalError }}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded cursor-pointer" @click="courseModal.open = false">
              Cancelar
            </button>
            <button type="submit" :disabled="savingCourseModal" class="px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded cursor-pointer">
              {{ savingCourseModal ? 'A guardar' : 'Guardar curso' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import AccessDurationField from '../components/AccessDurationField.vue';
import CurriculumEditor from '../components/CurriculumEditor.vue';
import {
  getFirebaseServices,
  handleFirestoreError,
  OperationType,
  provisionTeacherAuthAccount
} from '../services/firebase';
import { publishSeedCatalogToFirestore } from '../services/seedService';
import { useCatalogStore } from '../stores/catalog';
import { useLearningStore } from '../stores/learning';
import type {
  AccessCodeRecord,
  AccountStatus,
  AssessmentType,
  CertificateRecord,
  Course,
  CourseCategory,
  Enrollment,
  HelpRequest,
  PlatformSettings,
  UserProfile,
  UserRole
} from '../types/lms';
import { compressImageFileToDataUrl } from '../utils/imageHelper';
import {
  extractYoutubeId,
  formatAccessDuration,
  formatStudentNumber,
  generateAccessCode,
  isCourseFinalAssignmentMode,
  isEnrollmentExpired,
  isSafeHttpUrl,
  normalizeDownloadUrl,
  slugifyCourseId,
  timestampToMillis
} from '../utils/lmsLogic';

const route = useRoute();
const router = useRouter();
const catalogStore = useCatalogStore();
const learningStore = useLearningStore();

const tabs = [
  { id: 'courses' as const, label: 'Cursos e Currículo' },
  { id: 'accounts' as const, label: 'Contas e Docentes' },
  { id: 'enrollments' as const, label: 'Inscrições e Códigos' },
  { id: 'certificates' as const, label: 'Certificados' },
  { id: 'help' as const, label: 'Pedidos de Ajuda' },
  { id: 'settings' as const, label: 'Definições' }
];
type AdminTabId = (typeof tabs)[number]['id'];

const TAB_QUERY_TO_ID: Record<string, AdminTabId> = {
  cursos: 'courses',
  courses: 'courses',
  contas: 'accounts',
  accounts: 'accounts',
  inscricoes: 'enrollments',
  enrollments: 'enrollments',
  certificados: 'certificates',
  certificates: 'certificates',
  ajuda: 'help',
  help: 'help',
  definicoes: 'settings',
  settings: 'settings'
};

function resolveTabFromQuery(aba: unknown): AdminTabId {
  const key = String(aba || '').trim().toLowerCase();
  return TAB_QUERY_TO_ID[key] || 'courses';
}

const activeTab = ref<AdminTabId>(resolveTabFromQuery(route.query.aba));
const focusedCourseId = ref('');

watch(
  () => route.query.aba,
  (val) => {
    if (typeof val === 'string' && TAB_QUERY_TO_ID[val.toLowerCase()]) {
      activeTab.value = TAB_QUERY_TO_ID[val.toLowerCase()];
    }
  }
);

function switchTab(tabId: AdminTabId) {
  activeTab.value = tabId;
  router.replace({ path: '/admin', query: tabId === 'courses' ? { aba: 'cursos' } : { aba: tabId } });
}

function goToCoursesAndCreate() {
  switchTab('courses');
  openCourseModal();
}

function focusCurriculumForCourse(courseId: string) {
  focusedCourseId.value = '';
  requestAnimationFrame(() => {
    focusedCourseId.value = courseId;
    const el = document.getElementById('curriculum-editor-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

const users = ref<UserProfile[]>([]);
const enrollments = ref<Enrollment[]>([]);
const accessCodes = ref<AccessCodeRecord[]>([]);
const certificates = ref<CertificateRecord[]>([]);
const helpRequests = ref<HelpRequest[]>([]);

const seeding = ref(false);
const savingSettings = ref(false);
const userSearch = ref('');
const userRoleFilter = ref<'all' | UserRole>('all');
const userStatusFilter = ref<'all' | AccountStatus>('all');
const enrollmentFilter = ref<'all' | 'pending' | 'confirmed' | 'rejected'>('all');
const confirmDeleteCourseId = ref('');

const settingsForm = reactive<PlatformSettings>({
  ...catalogStore.settings
});

const orderedCourses = computed(() => [...catalogStore.courses].sort((a, b) => a.order - b.order));
const pendingUsersCount = computed(() => users.value.filter((u) => u.status === 'pending').length);
const pendingEnrollmentsCount = computed(() => enrollments.value.filter((e) => e.status === 'pending').length);
const openHelpCount = computed(() => helpRequests.value.filter((h) => h.status === 'open').length);
const activeStudentsWithNumber = computed(() => users.value.filter((u) => u.status === 'active' && u.studentNumber));

const filteredUsers = computed(() => {
  const q = userSearch.value.trim().toLowerCase();
  return users.value.filter((u) => {
    if (userRoleFilter.value !== 'all' && u.role !== userRoleFilter.value) return false;
    if (userStatusFilter.value !== 'all' && u.status !== userStatusFilter.value) return false;
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.studentNumber || '').toLowerCase().includes(q)
    );
  });
});

const filteredEnrollments = computed(() =>
  enrollments.value.filter((e) => enrollmentFilter.value === 'all' || e.status === enrollmentFilter.value)
);

function formatTimestamp(ts: unknown): string {
  const ms = timestampToMillis(ts);
  return ms ? new Date(ms).toLocaleString('pt-PT') : '';
}

function formatEnrollmentValidity(enr: Enrollment): string {
  if (isEnrollmentExpired(enr)) {
    const expStr = formatTimestamp(enr.expiresAt);
    return expStr ? `Expirado em ${expStr}` : 'Expirado';
  }
  if (enr.activated && enr.expiresAt) {
    return `Válido até ${formatTimestamp(enr.expiresAt)}`;
  }
  return formatAccessDuration(enr.accessDurationMinutes);
}

function statusText(status: AccountStatus): string {
  if (status === 'active') return 'Activa';
  if (status === 'rejected') return 'Recusada';
  if (status === 'suspended') return 'Suspensa';
  return 'Pendente';
}

function statusBadgeClass(status: AccountStatus): string {
  if (status === 'active') return 'bg-[#e8f6f3] text-[#1e6055]';
  if (status === 'pending') return 'bg-[#fef7e0] text-[#b4690e]';
  return 'bg-[#fdf2f0] text-[#b32d0f]';
}

async function loadAllAdminData() {
  try {
    const { db } = await getFirebaseServices();
    const [uSnap, eSnap, aSnap, cSnap, hSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'enrollments')),
      getDocs(collection(db, 'accessCodes')),
      getDocs(collection(db, 'certificates')),
      getDocs(collection(db, 'helpRequests'))
    ]);
    users.value = uSnap.docs.map((d) => d.data() as UserProfile);
    enrollments.value = eSnap.docs.map((d) => d.data() as Enrollment);
    accessCodes.value = aSnap.docs.map((d) => d.data() as AccessCodeRecord);
    certificates.value = cSnap.docs.map((d) => d.data() as CertificateRecord);
    helpRequests.value = hSnap.docs.map((d) => d.data() as HelpRequest);
    Object.assign(settingsForm, catalogStore.settings);
  } catch (err) {
    console.warn('Erro ao carregar dados administrativos:', err);
  }
}

async function handlePublishSeed() {
  seeding.value = true;
  try {
    const { db } = await getFirebaseServices();
    await publishSeedCatalogToFirestore(db);
    await catalogStore.loadCatalog(true);
    learningStore.showToast('Catálogo inicial publicado no Firestore.');
  } catch (err) {
    learningStore.showToast(err instanceof Error ? err.message : 'Erro ao publicar catálogo.');
  } finally {
    seeding.value = false;
  }
}

async function approveUserAccount(user: UserProfile) {
  try {
    const { db } = await getFirebaseServices();
    const counterRef = doc(db, 'counters', 'students');
    const userRef = doc(db, 'users', user.uid);

    const assignedNum = await runTransaction(db, async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists()) throw new Error('Conta não encontrada.');

      const existingNum = (userSnap.data() as UserProfile).studentNumber;
      let nextSeq = counterSnap.exists() ? Number(counterSnap.data().lastNumber || 0) : 0;
      let finalNumber = existingNum;

      if (!finalNumber) {
        nextSeq += 1;
        finalNumber = formatStudentNumber(nextSeq);
        tx.set(counterRef, {
          lastNumber: nextSeq,
          updatedAt: serverTimestamp()
        });
      }

      tx.update(userRef, {
        status: 'active',
        studentNumber: finalNumber,
        updatedAt: serverTimestamp()
      });

      return finalNumber;
    });

    learningStore.showToast(`Conta aprovada com número ${assignedNum}.`);
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
  }
}

async function updateUserStatus(user: UserProfile, status: AccountStatus) {
  try {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'users', user.uid), {
      status,
      updatedAt: serverTimestamp()
    });
    learningStore.showToast('Estado da conta actualizado.');
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
  }
}

async function changeUserRole(user: UserProfile, role: UserRole) {
  try {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'users', user.uid), {
      role,
      updatedAt: serverTimestamp()
    });
    learningStore.showToast('Perfil actualizado.');
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
  }
}

const assignModal = reactive<{
  open: boolean;
  teacherUid: string;
  teacherName: string;
  courseIds: string[];
}>({
  open: false,
  teacherUid: '',
  teacherName: '',
  courseIds: []
});

function openAssignCourses(teacher: UserProfile) {
  assignModal.teacherUid = teacher.uid;
  assignModal.teacherName = teacher.name;
  assignModal.courseIds = [...(teacher.assignedCourseIds || [])];
  assignModal.open = true;
}

async function saveAssignedCourses() {
  try {
    const { db } = await getFirebaseServices();
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', assignModal.teacherUid), {
      assignedCourseIds: assignModal.courseIds,
      updatedAt: serverTimestamp()
    });
    if (!catalogStore.usingFallbackSeed) {
      for (const c of catalogStore.courses) {
        const currentTeachers = new Set(c.teacherIds || []);
        if (assignModal.courseIds.includes(c.id)) {
          currentTeachers.add(assignModal.teacherUid);
        } else {
          currentTeachers.delete(assignModal.teacherUid);
        }
        batch.update(doc(db, 'courses', c.id), {
          teacherIds: Array.from(currentTeachers),
          updatedAt: serverTimestamp()
        });
      }
    }
    await batch.commit();
    assignModal.open = false;
    await Promise.all([loadAllAdminData(), catalogStore.loadCatalog(true)]);
    learningStore.showToast('Cursos atribuídos ao docente.');
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${assignModal.teacherUid}`);
  }
}

// CRIAR DOCENTE COM CREDENCIAIS
const teacherModal = reactive<{
  open: boolean;
  name: string;
  email: string;
  phone: string;
  password: string;
  courseIds: string[];
  saving: boolean;
  error: string;
  createdSummary: { name: string; email: string; password: string; loginUrl: string } | null;
}>({
  open: false,
  name: '',
  email: '',
  phone: '',
  password: '',
  courseIds: [],
  saving: false,
  error: '',
  createdSummary: null
});

function generateTeacherPassword() {
  teacherModal.password = `Dondza#${generateAccessCode(6)}`;
}

function openTeacherModal() {
  teacherModal.name = '';
  teacherModal.email = '';
  teacherModal.phone = '';
  teacherModal.password = `Dondza#${generateAccessCode(6)}`;
  teacherModal.courseIds = orderedCourses.value.slice(0, 1).map((c) => c.id);
  teacherModal.saving = false;
  teacherModal.error = '';
  teacherModal.createdSummary = null;
  teacherModal.open = true;
}

async function createTeacherAccount() {
  teacherModal.error = '';
  if (teacherModal.name.trim().length < 2) {
    teacherModal.error = 'Introduza o nome completo do docente.';
    return;
  }
  if (teacherModal.password.length < 6) {
    teacherModal.error = 'A palavra-passe inicial deve ter pelo menos 6 caracteres.';
    return;
  }

  teacherModal.saving = true;
  try {
    const { db } = await getFirebaseServices();
    if (catalogStore.usingFallbackSeed) {
      await publishSeedCatalogToFirestore(db);
    }

    const newUid = await provisionTeacherAuthAccount({
      name: teacherModal.name,
      email: teacherModal.email,
      password: teacherModal.password
    });

    const batch = writeBatch(db);
    batch.set(doc(db, 'users', newUid), {
      uid: newUid,
      name: teacherModal.name.trim().slice(0, 150),
      email: teacherModal.email.trim().toLowerCase(),
      phone: teacherModal.phone.trim().slice(0, 40),
      role: 'teacher',
      status: 'active',
      studentNumber: null,
      assignedCourseIds: [...teacherModal.courseIds],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    for (const c of catalogStore.courses) {
      if (teacherModal.courseIds.includes(c.id)) {
        const current = new Set(c.teacherIds || []);
        current.add(newUid);
        batch.update(doc(db, 'courses', c.id), {
          teacherIds: Array.from(current),
          updatedAt: serverTimestamp()
        });
      }
    }

    await batch.commit();
    await Promise.all([loadAllAdminData(), catalogStore.loadCatalog(true)]);

    teacherModal.createdSummary = {
      name: teacherModal.name.trim(),
      email: teacherModal.email.trim().toLowerCase(),
      password: teacherModal.password,
      loginUrl: `${window.location.origin}/entrar`
    };
    learningStore.showToast('Conta de docente criada com sucesso.');
  } catch (err) {
    teacherModal.error = err instanceof Error ? err.message : 'Erro ao criar conta de docente.';
  } finally {
    teacherModal.saving = false;
  }
}

async function copyTeacherCredentials() {
  if (!teacherModal.createdSummary) return;
  const s = teacherModal.createdSummary;
  const msg = `Credenciais de Docente - Dondza Educacional\nNome: ${s.name}\nE-mail: ${s.email}\nPalavra-passe: ${s.password}\nAcesso: ${s.loginUrl}`;
  try {
    await navigator.clipboard.writeText(msg);
    learningStore.showToast('Credenciais copiadas para a área de transferência.');
  } catch {
    learningStore.showToast(`E-mail: ${s.email} | Passe: ${s.password}`);
  }
}

async function generateUniqueCode(): Promise<string> {
  const { db } = await getFirebaseServices();
  for (let i = 0; i < 6; i++) {
    const candidate = generateAccessCode(8);
    const snap = await getDoc(doc(db, 'accessCodes', candidate));
    if (!snap.exists()) return candidate;
  }
  return generateAccessCode(8);
}

const confirmModal = reactive<{
  open: boolean;
  enrollment: Enrollment | null;
  accessDurationMinutes: number | null;
  saving: boolean;
}>({
  open: false,
  enrollment: null,
  accessDurationMinutes: null,
  saving: false
});

function openConfirmModal(enr: Enrollment) {
  const course = catalogStore.courses.find((c) => c.id === enr.courseId);
  confirmModal.enrollment = enr;
  confirmModal.accessDurationMinutes =
    enr.accessDurationMinutes ?? course?.accessDurationMinutes ?? null;
  confirmModal.saving = false;
  confirmModal.open = true;
}

async function confirmEnrollment() {
  const enr = confirmModal.enrollment;
  if (!enr) return;
  confirmModal.saving = true;
  try {
    const { db } = await getFirebaseServices();
    const code = await generateUniqueCode();
    const durationMins =
      confirmModal.accessDurationMinutes && confirmModal.accessDurationMinutes > 0
        ? Math.round(confirmModal.accessDurationMinutes)
        : null;

    const batch = writeBatch(db);
    batch.set(doc(db, 'accessCodes', code), {
      code,
      studentUid: enr.studentUid,
      studentNumber: enr.studentNumber,
      studentName: enr.studentName,
      courseId: enr.courseId,
      enrollmentId: enr.id,
      status: 'issued',
      isManual: false,
      accessDurationMinutes: durationMins,
      expiresAt: null,
      activatedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    batch.update(doc(db, 'enrollments', enr.id), {
      status: 'confirmed',
      accessCode: code,
      activated: false,
      accessDurationMinutes: durationMins,
      expiresAt: null,
      updatedAt: serverTimestamp()
    });
    await batch.commit();
    confirmModal.open = false;
    learningStore.showToast(`Inscrição confirmada (${formatAccessDuration(durationMins)}). Código: ${code}`);
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `enrollments/${enr.id}`);
  } finally {
    confirmModal.saving = false;
  }
}

async function rejectEnrollment(enr: Enrollment) {
  try {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'enrollments', enr.id), {
      status: 'rejected',
      updatedAt: serverTimestamp()
    });
    learningStore.showToast('Inscrição recusada.');
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `enrollments/${enr.id}`);
  }
}

const manualCodeForm = reactive<{
  studentUid: string;
  courseId: string;
  accessDurationMinutes: number | null;
}>({
  studentUid: '',
  courseId: '',
  accessDurationMinutes: null
});

function onManualCourseChange() {
  const course = catalogStore.courses.find((c) => c.id === manualCodeForm.courseId);
  manualCodeForm.accessDurationMinutes = course?.accessDurationMinutes ?? null;
}

async function createManualCode() {
  const student = users.value.find((u) => u.uid === manualCodeForm.studentUid);
  const course = catalogStore.courses.find((c) => c.id === manualCodeForm.courseId);
  if (!student || !student.studentNumber || !course) return;

  try {
    const { db } = await getFirebaseServices();
    const code = await generateUniqueCode();
    const enrollmentId = `${student.uid}_${course.id}`;
    const enrSnap = await getDoc(doc(db, 'enrollments', enrollmentId));
    const durationMins =
      manualCodeForm.accessDurationMinutes && manualCodeForm.accessDurationMinutes > 0
        ? Math.round(manualCodeForm.accessDurationMinutes)
        : null;
    const batch = writeBatch(db);

    batch.set(doc(db, 'accessCodes', code), {
      code,
      studentUid: student.uid,
      studentNumber: student.studentNumber,
      studentName: student.name,
      courseId: course.id,
      enrollmentId,
      status: 'issued',
      isManual: true,
      accessDurationMinutes: durationMins,
      expiresAt: null,
      activatedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    if (enrSnap.exists()) {
      batch.update(doc(db, 'enrollments', enrollmentId), {
        status: 'confirmed',
        accessCode: code,
        activated: false,
        accessDurationMinutes: durationMins,
        expiresAt: null,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(doc(db, 'enrollments', enrollmentId), {
        id: enrollmentId,
        studentUid: student.uid,
        studentName: student.name,
        studentEmail: student.email,
        studentNumber: student.studentNumber,
        courseId: course.id,
        courseTitle: course.title,
        paymentMethod: 'Manual (Administração)',
        paymentRef: `MANUAL-${code}`,
        notes: 'Código emitido manualmente pelo administrador.',
        status: 'confirmed',
        accessCode: code,
        activated: false,
        accessDurationMinutes: durationMins,
        expiresAt: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }

    await batch.commit();
    manualCodeForm.studentUid = '';
    manualCodeForm.courseId = '';
    manualCodeForm.accessDurationMinutes = null;
    learningStore.showToast(`Código manual criado (${formatAccessDuration(durationMins)}): ${code}`);
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'accessCodes');
  }
}

async function revokeAccessCode(ac: AccessCodeRecord) {
  try {
    const { db } = await getFirebaseServices();
    const batch = writeBatch(db);
    batch.update(doc(db, 'accessCodes', ac.code), {
      status: 'revoked',
      updatedAt: serverTimestamp()
    });
    if (ac.enrollmentId) {
      const enrRef = doc(db, 'enrollments', ac.enrollmentId);
      const enrSnap = await getDoc(enrRef);
      if (enrSnap.exists()) {
        batch.update(enrRef, {
          activated: false,
          updatedAt: serverTimestamp()
        });
      }
    }
    await batch.commit();
    learningStore.showToast(`Código ${ac.code} revogado.`);
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `accessCodes/${ac.code}`);
  }
}

async function copyCode(code: string) {
  try {
    await navigator.clipboard.writeText(code);
    learningStore.showToast(`Código ${code} copiado.`);
  } catch {
    learningStore.showToast(`Código: ${code}`);
  }
}

// CURSO MODAL COMPLETO
const imagePresets = [
  { label: 'HST', url: 'https://i.ibb.co/8LTKhXnP/HST.webp' },
  { label: 'RH', url: 'https://i.ibb.co/NggYCTGS/GRH.webp' },
  { label: 'ISO Qualidade', url: 'https://i.ibb.co/vvcPqbJx/close-up-hand-holding-safety-helmet.webp' },
  { label: 'ISO Ambiente', url: 'https://i.ibb.co/qLJ5Py3Y/front-view-protective-glasses-with-hard-hat-headphones.webp' }
];

const courseImageError = ref('');
const courseModalError = ref('');
const savingCourseModal = ref(false);

const courseModal = reactive<{
  open: boolean;
  isEdit: boolean;
  id: string;
  category: CourseCategory;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  priceMzn: number;
  durationHours: number;
  passingScore: number;
  maxAttempts: number;
  order: number;
  imageUrl: string;
  previewYoutubeInput: string;
  accessDurationMinutes: number | null;
  studyGuideUrl: string;
  studyGuideTitle: string;
  finalAssessmentType: AssessmentType;
  finalAssignmentTitle: string;
  finalAssignmentInstructions: string;
  outcomesText: string;
  requirements: string;
  audienceText: string;
  topicsText: string;
  published: boolean;
}>({
  open: false,
  isEdit: false,
  id: '',
  category: 'operacoes',
  badge: 'Novo',
  title: '',
  subtitle: '',
  description: '',
  priceMzn: 1200,
  durationHours: 12,
  passingScore: 70,
  maxAttempts: 3,
  order: 1,
  imageUrl: '',
  previewYoutubeInput: '',
  accessDurationMinutes: null,
  studyGuideUrl: '',
  studyGuideTitle: '',
  finalAssessmentType: 'assignment',
  finalAssignmentTitle: '',
  finalAssignmentInstructions: '',
  outcomesText: '',
  requirements: '',
  audienceText: '',
  topicsText: '',
  published: true
});

const extractedModalPreviewId = computed(() => extractYoutubeId(courseModal.previewYoutubeInput));
const normalizedCourseGuide = computed(() => normalizeDownloadUrl(courseModal.studyGuideUrl));

function onCourseTitleInput() {
  if (!courseModal.isEdit) {
    courseModal.id = slugifyCourseId(courseModal.title);
  }
}

async function handleCourseImageFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  courseImageError.value = '';
  try {
    courseModal.imageUrl = await compressImageFileToDataUrl(file);
  } catch (err) {
    courseImageError.value = err instanceof Error ? err.message : 'Erro ao processar imagem.';
  } finally {
    input.value = '';
  }
}

function openCourseModal(course?: Course) {
  courseImageError.value = '';
  courseModalError.value = '';
  if (course) {
    courseModal.isEdit = true;
    courseModal.id = course.id;
    courseModal.category = course.category;
    courseModal.badge = course.badge || '';
    courseModal.title = course.title;
    courseModal.subtitle = course.subtitle;
    courseModal.description = course.description;
    courseModal.priceMzn = course.priceMzn;
    courseModal.durationHours = course.durationHours;
    courseModal.passingScore = course.passingScore;
    courseModal.maxAttempts = course.maxAttempts;
    courseModal.order = course.order;
    courseModal.imageUrl = course.imageUrl;
    courseModal.previewYoutubeInput = course.previewYoutubeId || '';
    courseModal.accessDurationMinutes = course.accessDurationMinutes ?? null;
    courseModal.studyGuideUrl = course.studyGuideUrl || '';
    courseModal.studyGuideTitle = course.studyGuideTitle || '';
    courseModal.finalAssessmentType = course.finalAssessmentType || 'quiz';
    courseModal.finalAssignmentTitle = course.finalAssignmentTitle || '';
    courseModal.finalAssignmentInstructions = course.finalAssignmentInstructions || '';
    courseModal.outcomesText = (course.outcomes || []).join('\n');
    courseModal.requirements = course.requirements || '';
    courseModal.audienceText = (course.audience || []).join('\n');
    courseModal.topicsText = (course.topics || []).join(', ');
    courseModal.published = course.published;
  } else {
    courseModal.isEdit = false;
    courseModal.id = '';
    courseModal.category = 'operacoes';
    courseModal.badge = 'Novo';
    courseModal.title = '';
    courseModal.subtitle = '';
    courseModal.description = '';
    courseModal.priceMzn = 1200;
    courseModal.durationHours = 12;
    courseModal.passingScore = 70;
    courseModal.maxAttempts = 3;
    courseModal.order = catalogStore.courses.length + 1;
    courseModal.imageUrl = 'https://i.ibb.co/8LTKhXnP/HST.webp';
    courseModal.previewYoutubeInput = '';
    courseModal.accessDurationMinutes = null;
    courseModal.studyGuideUrl = '';
    courseModal.studyGuideTitle = '';
    courseModal.finalAssessmentType = 'assignment';
    courseModal.finalAssignmentTitle = 'Trabalho final de investigação aplicada';
    courseModal.finalAssignmentInstructions = 'Elabore um trabalho de investigação aprofundado integrando os conceitos do curso e a sua aplicação prática.';
    courseModal.outcomesText = 'Aplicar os conhecimentos práticos do curso';
    courseModal.requirements = 'Sem pré-requisitos. Basta um telemóvel ou computador com internet.';
    courseModal.audienceText = 'Profissionais e estudantes interessados na área';
    courseModal.topicsText = 'Formação Profissional';
    courseModal.published = true;
  }
  courseModal.open = true;
}

async function saveCourseModal() {
  courseModalError.value = '';
  const cleanId = courseModal.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (!cleanId || cleanId.length < 2) {
    courseModalError.value = 'O identificador do curso deve ter pelo menos 2 caracteres.';
    return;
  }
  const rawPreview = courseModal.previewYoutubeInput.trim();
  const previewYtId = rawPreview ? extractYoutubeId(rawPreview) : null;
  if (rawPreview && !previewYtId) {
    courseModalError.value = 'A ligação ou ID do YouTube para pré-visualização é inválida.';
    return;
  }
  const rawGuideUrl = courseModal.studyGuideUrl.trim().slice(0, 600);
  if (rawGuideUrl && !isSafeHttpUrl(rawGuideUrl)) {
    courseModalError.value = 'A ligação do guia de estudo deve iniciar por https:// ou http://.';
    return;
  }
  const cleanImageUrl = courseModal.imageUrl.trim();
  if (
    cleanImageUrl &&
    !/^(https?:\/\/|\/|data:image\/(webp|jpeg|png);base64,)/i.test(cleanImageUrl)
  ) {
    courseModalError.value = 'A imagem de capa deve usar endereço https:// ou ficheiro carregado.';
    return;
  }

  const outcomes = courseModal.outcomesText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20);
  const audience = courseModal.audienceText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20);
  const topics = courseModal.topicsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 15);
  const accessDurationMins =
    courseModal.accessDurationMinutes && courseModal.accessDurationMinutes > 0
      ? Math.round(courseModal.accessDurationMinutes)
      : null;

  savingCourseModal.value = true;
  try {
    const { db } = await getFirebaseServices();
    if (catalogStore.usingFallbackSeed) {
      await publishSeedCatalogToFirestore(db);
    }
    const priceMzn = Math.max(0, Math.round(Number(courseModal.priceMzn) || 0));
    const durationHours = Math.max(1, Math.min(1000, Math.round(Number(courseModal.durationHours) || 1)));
    const passingScore = Math.max(1, Math.min(100, Math.round(Number(courseModal.passingScore) || 70)));
    const maxAttempts = Math.max(1, Math.min(20, Math.round(Number(courseModal.maxAttempts) || 3)));
    const order = Math.max(0, Math.min(1000, Math.round(Number(courseModal.order) || 1)));
    const existing = catalogStore.courses.find((c) => c.id === cleanId);
    const guideTitle = courseModal.studyGuideTitle.trim().slice(0, 150) || null;
    const finalWorkTitle = courseModal.finalAssignmentTitle.trim().slice(0, 200) || null;
    const finalWorkInstructions = courseModal.finalAssignmentInstructions.trim().slice(0, 4000) || null;

    if (courseModal.isEdit && existing) {
      await updateDoc(doc(db, 'courses', cleanId), {
        category: courseModal.category,
        badge: courseModal.badge.trim().slice(0, 40),
        title: courseModal.title.trim().slice(0, 200),
        subtitle: courseModal.subtitle.trim().slice(0, 400),
        description: courseModal.description.trim().slice(0, 4000),
        priceMzn,
        durationHours,
        passingScore,
        maxAttempts,
        order,
        imageUrl: cleanImageUrl.slice(0, 80000),
        previewYoutubeId: previewYtId,
        accessDurationMinutes: accessDurationMins,
        studyGuideUrl: rawGuideUrl || null,
        studyGuideTitle: guideTitle,
        finalAssessmentType: courseModal.finalAssessmentType,
        finalAssignmentTitle: finalWorkTitle,
        finalAssignmentInstructions: finalWorkInstructions,
        outcomes: outcomes.length ? outcomes : ['Aplicar os conhecimentos práticos do curso'],
        requirements: courseModal.requirements.trim().slice(0, 600),
        audience: audience.length ? audience : ['Profissionais e estudantes interessados na área'],
        topics: topics.length ? topics : [courseModal.title.trim().slice(0, 40)],
        published: courseModal.published,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(doc(db, 'courses', cleanId), {
        id: cleanId,
        slug: cleanId,
        title: courseModal.title.trim().slice(0, 200),
        subtitle: courseModal.subtitle.trim().slice(0, 400),
        description: courseModal.description.trim().slice(0, 4000),
        category: courseModal.category,
        badge: courseModal.badge.trim().slice(0, 40) || 'Novo',
        priceMzn,
        rating: 5.0,
        reviewsCount: 0,
        studentsCount: 0,
        durationHours,
        imageUrl: cleanImageUrl.slice(0, 80000),
        previewYoutubeId: previewYtId,
        accessDurationMinutes: accessDurationMins,
        studyGuideUrl: rawGuideUrl || null,
        studyGuideTitle: guideTitle,
        finalAssessmentType: courseModal.finalAssessmentType,
        finalAssignmentTitle: finalWorkTitle,
        finalAssignmentInstructions: finalWorkInstructions,
        outcomes: outcomes.length ? outcomes : ['Aplicar os conhecimentos práticos do curso'],
        requirements: courseModal.requirements.trim().slice(0, 600) || 'Sem pré-requisitos.',
        audience: audience.length ? audience : ['Profissionais e estudantes interessados na área'],
        topics: topics.length ? topics : [courseModal.title.trim().slice(0, 40)],
        passingScore,
        maxAttempts,
        teacherIds: [],
        published: courseModal.published,
        order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    courseModal.open = false;
    await catalogStore.loadCatalog(true);
    learningStore.showToast('Curso guardado com sucesso.');
  } catch (err) {
    courseModalError.value = err instanceof Error ? err.message : 'Erro ao guardar curso.';
  } finally {
    savingCourseModal.value = false;
  }
}

async function toggleCoursePublished(course: Course) {
  try {
    const { db } = await getFirebaseServices();
    if (catalogStore.usingFallbackSeed) {
      await publishSeedCatalogToFirestore(db);
    }
    await updateDoc(doc(db, 'courses', course.id), {
      published: !course.published,
      updatedAt: serverTimestamp()
    });
    await catalogStore.loadCatalog(true);
    learningStore.showToast(course.published ? 'Curso ocultado do catálogo.' : 'Curso publicado no catálogo.');
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `courses/${course.id}`);
  }
}

async function deleteCourseRecord(course: Course) {
  try {
    const { db } = await getFirebaseServices();
    if (catalogStore.usingFallbackSeed) {
      await publishSeedCatalogToFirestore(db);
    }

    const courseMods = catalogStore.getModulesForCourse(course.id);
    const courseLessons = catalogStore.getLessonsForCourse(course.id);
    const deleteRefs = [
      doc(db, 'courses', course.id),
      doc(db, 'quizzes', `${course.id}_final`),
      ...courseMods.map((m) => doc(db, 'modules', m.id)),
      ...courseMods.filter((m) => m.quizId).map((m) => doc(db, 'quizzes', m.quizId as string)),
      ...courseLessons.map((l) => doc(db, 'lessons', l.id)),
      ...courseLessons.map((l) => doc(db, 'lessonVideos', l.id))
    ];

    const chunkSize = 400;
    for (let i = 0; i < deleteRefs.length; i += chunkSize) {
      const batch = writeBatch(db);
      deleteRefs.slice(i, i + chunkSize).forEach((refDoc) => batch.delete(refDoc));
      await batch.commit();
    }

    confirmDeleteCourseId.value = '';
    await catalogStore.loadCatalog(true);
    learningStore.showToast(`Curso "${course.title}" removido.`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `courses/${course.id}`);
  }
}

async function toggleCertificateStatus(cert: CertificateRecord) {
  try {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'certificates', cert.code), {
      status: cert.status === 'valid' ? 'revoked' : 'valid',
      updatedAt: serverTimestamp()
    });
    learningStore.showToast('Estado do certificado actualizado.');
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `certificates/${cert.code}`);
  }
}

async function saveHelpRequest(req: HelpRequest, nextStatus: 'open' | 'resolved') {
  try {
    const { db } = await getFirebaseServices();
    await updateDoc(doc(db, 'helpRequests', req.id), {
      status: nextStatus,
      adminNote: (req.adminNote || '').trim().slice(0, 1000),
      updatedAt: serverTimestamp()
    });
    learningStore.showToast('Pedido de ajuda actualizado.');
    await loadAllAdminData();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `helpRequests/${req.id}`);
  }
}

async function savePlatformSettings() {
  savingSettings.value = true;
  try {
    const { db } = await getFirebaseServices();
    await setDoc(doc(db, 'settings', 'platform'), {
      paymentInstructions: settingsForm.paymentInstructions.trim(),
      whatsappNumber: settingsForm.whatsappNumber.trim(),
      supportEmail: settingsForm.supportEmail.trim(),
      supportPhone: settingsForm.supportPhone.trim(),
      officeAddress: settingsForm.officeAddress.trim(),
      officeHours: settingsForm.officeHours.trim(),
      updatedAt: serverTimestamp()
    });
    await catalogStore.loadCatalog(true);
    learningStore.showToast('Definições guardadas com sucesso.');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/platform');
  } finally {
    savingSettings.value = false;
  }
}

onMounted(() => {
  loadAllAdminData();
});
</script>
