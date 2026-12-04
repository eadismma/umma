<template>
  <div class="max-w-[1260px] mx-auto px-4 sm:px-6 py-8 space-y-8">
    <!-- CABEÇALHO DO ESTUDANTE -->
    <section class="bg-white border border-[#d1d7dc] rounded-lg p-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-[#007981]">Área do estudante</span>
        <h1 class="text-2xl font-extrabold text-[#1c1d1f] mt-1">{{ authStore.displayName }}</h1>
        <p class="text-xs text-[#6a6f73] mt-1">
          {{ authStore.profile?.email || authStore.firebaseUser?.email }}
          <span v-if="authStore.profile?.studentNumber" class="ml-2 font-mono font-bold text-[#1c1d1f] tabular-nums">
            · Número de estudante: {{ authStore.profile.studentNumber }}
          </span>
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="px-4 py-2 text-xs font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-[#f7f9fa] cursor-pointer"
          @click="editProfileOpen = !editProfileOpen"
        >
          Editar perfil
        </button>
        <button
          type="button"
          class="px-4 py-2 text-xs font-bold bg-[#007981] text-white rounded-md hover:bg-[#006168] cursor-pointer"
          @click="helpOpen = true"
        >
          Pedir ajuda à equipa
        </button>
      </div>
    </section>

    <!-- ATALHO DOCENTE / ADMINISTRADOR -->
    <div v-if="authStore.isTeacher || authStore.isAdmin" class="p-4 rounded-lg bg-[#e8f6f3] border border-[#0097a1] flex flex-wrap items-center justify-between gap-3">
      <div class="text-xs sm:text-sm text-[#1e6055]">
        <strong>{{ authStore.isAdmin ? 'Perfil de administrador activo.' : 'Perfil de docente activo.' }}</strong>
        <span class="ml-1">
          {{ authStore.isAdmin ? 'Crie cursos, altere preços, carregue imagens e crie contas de docente.' : 'Gira módulos, aulas, pré-visualizações e tempo de inscrição.' }}
        </span>
      </div>
      <div class="flex flex-wrap gap-2">
        <RouterLink v-if="authStore.isAdmin" to="/admin?aba=cursos" class="px-3.5 py-2 text-xs font-bold bg-[#a435f0] text-white rounded-md">
          Criar ou editar cursos
        </RouterLink>
        <RouterLink v-if="authStore.isAdmin" to="/admin?aba=accounts" class="px-3.5 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md">
          Painel do administrador
        </RouterLink>
        <RouterLink v-if="authStore.isTeacher || authStore.isAdmin" to="/professor" class="px-3.5 py-2 text-xs font-bold bg-[#007981] text-white rounded-md">
          Abrir painel do docente
        </RouterLink>
      </div>
    </div>

    <!-- VERIFICAÇÃO DO E-MAIL DE ADMINISTRADOR -->
    <div v-else-if="authStore.needsAdminEmailVerification" class="p-4 rounded-lg bg-[#fef7e0] border border-[#b4690e] text-xs sm:text-sm text-[#734206] space-y-2">
      <strong class="block">Confirme o e-mail para desbloquear o painel de administração</strong>
      <p>
        Iniciou sessão com o e-mail de administrador sem verificação confirmada. Entre com o botão Google ou confirme a ligação enviada para a sua caixa de correio.
      </p>
      <div class="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          class="px-3.5 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer"
          @click="sendAdminVerification"
        >
          Enviar e-mail de verificação
        </button>
        <button
          type="button"
          class="px-3.5 py-2 text-xs font-bold border border-[#1c1d1f] bg-white text-[#1c1d1f] rounded-md cursor-pointer"
          @click="switchToGoogleForAdmin"
        >
          Entrar com conta Google
        </button>
      </div>
    </div>

    <!-- AVISO DE ESTADO DA CONTA -->
    <div v-if="authStore.isPending" class="p-4 rounded-lg bg-[#fef7e0] border border-[#b4690e] text-sm text-[#734206]">
      <strong class="block">Conta pendente de aprovação</strong>
      <p class="mt-1 text-xs">
        A administração irá aprovar o seu registo e atribuir o seu número de estudante DONDZA. Enquanto aguarda, tem acesso às duas primeiras aulas gratuitas de cada curso.
      </p>
    </div>
    <div v-else-if="authStore.isRejected" class="p-4 rounded-lg bg-[#fdf2f0] border border-[#b32d0f] text-sm text-[#b32d0f]">
      <strong>Conta recusada.</strong> Contacte a equipa através do botão Pedir ajuda à equipa.
    </div>
    <div v-else-if="authStore.isSuspended" class="p-4 rounded-lg bg-[#fdf2f0] border border-[#b32d0f] text-sm text-[#b32d0f]">
      <strong>Conta suspensa.</strong> O acesso aos cursos pagos está temporariamente bloqueado.
    </div>

    <!-- EDITAR PERFIL -->
    <form
      v-if="editProfileOpen"
      class="bg-white border border-[#d1d7dc] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
      @submit.prevent="saveProfile"
    >
      <div>
        <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Nome completo</label>
        <input v-model="editName" type="text" required maxlength="150" class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-bold text-[#1c1d1f] mb-1">Telefone</label>
        <input v-model="editPhone" type="tel" maxlength="40" class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm" />
      </div>
      <div class="flex gap-2">
        <button type="submit" class="px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md cursor-pointer">
          Guardar dados
        </button>
        <button type="button" class="px-4 py-2 text-xs font-bold border border-[#d1d7dc] rounded-md cursor-pointer" @click="editProfileOpen = false">
          Fechar
        </button>
      </div>
    </form>

    <!-- OS MEUS CURSOS E INSCRIÇÕES -->
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-extrabold text-[#1c1d1f]">Os meus cursos e inscrições</h2>
        <RouterLink to="/catalogo" class="text-xs sm:text-sm font-bold text-[#a435f0] hover:underline">
          Ver mais cursos
        </RouterLink>
      </div>

      <div v-if="learningStore.enrollmentList.length === 0" class="bg-white border border-[#d1d7dc] rounded-lg p-8 text-center space-y-3">
        <p class="text-sm text-[#6a6f73]">Ainda não solicitou inscrição em nenhum curso.</p>
        <RouterLink to="/catalogo" class="inline-block px-5 py-2.5 text-xs sm:text-sm font-bold bg-[#1c1d1f] text-white rounded-md">
          Ver catálogo de cursos
        </RouterLink>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <article
          v-for="enr in learningStore.enrollmentList"
          :key="enr.id"
          class="bg-white border border-[#d1d7dc] rounded-lg p-5 flex flex-col justify-between gap-4"
        >
          <div>
            <div class="flex items-start justify-between gap-3">
              <h3 class="text-base font-bold text-[#1c1d1f]">{{ enr.courseTitle }}</h3>
              <span
                class="text-[11px] font-bold px-2 py-0.5 rounded shrink-0"
                :class="
                  learningStore.hasActiveAccess(enr.courseId)
                    ? 'bg-[#e8f6f3] text-[#1e6055]'
                    : learningStore.isEnrollmentAccessExpired(enr.courseId)
                      ? 'bg-[#fdf2f0] text-[#b32d0f]'
                      : enr.status === 'confirmed'
                        ? 'bg-[#ede5f9] text-[#a435f0]'
                        : enr.status === 'rejected'
                          ? 'bg-[#fdf2f0] text-[#b32d0f]'
                          : 'bg-[#fef7e0] text-[#b4690e]'
                "
              >
                {{
                  learningStore.hasActiveAccess(enr.courseId)
                    ? 'Activo'
                    : learningStore.isEnrollmentAccessExpired(enr.courseId)
                      ? 'Expirado'
                      : enr.status === 'confirmed'
                        ? 'Aguardar activação'
                        : enr.status === 'rejected'
                          ? 'Recusado'
                          : 'Pagamento pendente'
                }}
              </span>
            </div>

            <p class="mt-1 text-xs text-[#6a6f73]">
              Método: {{ enr.paymentMethod }} · Referência: <span class="font-mono">{{ enr.paymentRef }}</span>
            </p>
            <p v-if="enrollmentValidityText(enr.courseId)" class="mt-1 text-xs font-semibold" :class="learningStore.isEnrollmentAccessExpired(enr.courseId) ? 'text-[#b32d0f]' : 'text-[#007981]'">
              {{ enrollmentValidityText(enr.courseId) }}
            </p>

            <!-- BARRA DE PROGRESSO QUANDO ACTIVO -->
            <div v-if="learningStore.hasActiveAccess(enr.courseId)" class="mt-4">
              <div class="flex justify-between text-xs font-semibold text-[#1c1d1f] mb-1 tabular-nums">
                <span>Progresso do curso</span>
                <span>{{ courseProgress(enr.courseId) }}%</span>
              </div>
              <div class="w-full h-2 bg-[#d1d7dc] rounded-full overflow-hidden">
                <div class="h-full bg-[#0097a1]" :style="{ width: `${courseProgress(enr.courseId)}%` }" />
              </div>
            </div>

            <!-- ACTIVAR CÓDIGO QUANDO CONFIRMADO -->
            <div v-else-if="enr.status === 'confirmed' && !enr.activated" class="mt-4 p-3 rounded-md bg-[#f7f9fa] border border-[#d1d7dc] space-y-2">
              <p class="text-xs font-semibold text-[#1c1d1f]">Introduza o código de acesso de 8 caracteres para desbloquear as aulas:</p>
              <form class="flex gap-2" @submit.prevent="activateCode(enr.courseId)">
                <input
                  v-model="codeInputs[enr.courseId]"
                  type="text"
                  maxlength="8"
                  required
                  placeholder="EX: A1B2C3D4"
                  class="flex-1 min-w-0 border border-[#d1d7dc] rounded px-3 py-1.5 text-xs font-mono uppercase bg-white"
                />
                <button type="submit" class="px-3.5 py-1.5 text-xs font-bold bg-[#a435f0] text-white rounded cursor-pointer">
                  Activar
                </button>
              </form>
              <p v-if="codeErrors[enr.courseId]" class="text-xs font-semibold text-[#b32d0f]">
                {{ codeErrors[enr.courseId] }}
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 pt-2 border-t border-[#d1d7dc]">
            <RouterLink
              v-if="learningStore.hasActiveAccess(enr.courseId)"
              :to="`/curso/${enr.courseId}/aula/${nextLessonId(enr.courseId)}`"
              class="px-4 py-2 text-xs font-bold bg-[#1c1d1f] text-white rounded-md hover:bg-black"
            >
              Continuar onde parei
            </RouterLink>
            <RouterLink
              :to="`/curso/${enr.courseId}`"
              class="px-4 py-2 text-xs font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-[#f7f9fa]"
            >
              {{ learningStore.isEnrollmentAccessExpired(enr.courseId) ? 'Renovar inscrição' : 'Página do curso' }}
            </RouterLink>
          </div>
        </article>
      </div>
    </section>

    <!-- CERTIFICADOS EMITIDOS -->
    <section class="space-y-4">
      <h2 class="text-xl font-extrabold text-[#1c1d1f]">Certificados emitidos</h2>
      <div v-if="learningStore.certificateList.length === 0" class="bg-white border border-[#d1d7dc] rounded-lg p-6 text-sm text-[#6a6f73]">
        Os certificados são emitidos após concluir todas as aulas, questionários de módulo e a avaliação final de cada curso.
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="cert in learningStore.certificateList"
          :key="cert.code"
          class="bg-white border border-[#d1d7dc] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <div class="text-sm font-bold text-[#1c1d1f]">{{ cert.courseTitle }}</div>
            <div class="text-xs text-[#6a6f73] mt-1 font-mono tabular-nums">
              Código: {{ cert.code }} · Nota final: {{ cert.finalScore }}%
            </div>
            <span
              class="inline-block mt-1 text-[11px] font-bold"
              :class="cert.status === 'valid' ? 'text-[#1e6055]' : 'text-[#b32d0f]'"
            >
              {{ cert.status === 'valid' ? 'Válido para verificação pública' : 'Revogado' }}
            </span>
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              class="px-3.5 py-2 text-xs font-bold bg-[#007981] text-white rounded-md cursor-pointer"
              @click="downloadPdf(cert)"
            >
              Descarregar PDF
            </button>
            <RouterLink
              :to="`/verificar/${cert.code}`"
              class="px-3.5 py-2 text-xs font-bold border border-[#d1d7dc] text-[#1c1d1f] rounded-md"
            >
              Verificar
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- PEDIDOS DE AJUDA DO ESTUDANTE -->
    <section v-if="myHelpRequests.length > 0" class="space-y-3">
      <h2 class="text-lg font-extrabold text-[#1c1d1f]">Os meus pedidos de apoio</h2>
      <div class="bg-white border border-[#d1d7dc] rounded-lg divide-y divide-[#d1d7dc]">
        <div v-for="req in myHelpRequests" :key="req.id" class="p-4 text-xs space-y-1">
          <div class="flex items-center justify-between">
            <strong class="text-sm text-[#1c1d1f]">{{ req.subject }}</strong>
            <span class="font-bold" :class="req.status === 'resolved' ? 'text-[#1e6055]' : 'text-[#b4690e]'">
              {{ req.status === 'resolved' ? 'Resolvido' : 'Em análise' }}
            </span>
          </div>
          <p class="text-[#6a6f73]">{{ req.message }}</p>
          <p v-if="req.adminNote" class="text-[#007981] font-semibold">Resposta da equipa: {{ req.adminNote }}</p>
        </div>
      </div>
    </section>

    <HelpModal :open="helpOpen" source="student" @close="onHelpClosed" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { collection, getDocs, query, where } from 'firebase/firestore';
import HelpModal from '../components/HelpModal.vue';
import { getFirebaseServices } from '../services/firebase';
import { useAuthStore } from '../stores/auth';
import { useCatalogStore } from '../stores/catalog';
import { useLearningStore } from '../stores/learning';
import type { CertificateRecord, HelpRequest } from '../types/lms';
import { downloadCertificatePdf } from '../utils/certificatePdf';
import { computeCourseCompletionPercent } from '../utils/lmsLogic';

const authStore = useAuthStore();
const catalogStore = useCatalogStore();
const learningStore = useLearningStore();

const editProfileOpen = ref(false);
const editName = ref(authStore.profile?.name || '');
const editPhone = ref(authStore.profile?.phone || '');
const helpOpen = ref(false);
const myHelpRequests = ref<HelpRequest[]>([]);

const codeInputs = reactive<Record<string, string>>({});
const codeErrors = reactive<Record<string, string>>({});

function courseProgress(courseId: string): number {
  return computeCourseCompletionPercent(
    catalogStore.getLessonsForCourse(courseId),
    learningStore.progressByLesson
  );
}

function enrollmentValidityText(courseId: string): string {
  const enr = learningStore.enrollments[courseId];
  if (!enr) return '';
  const expMs = learningStore.getEnrollmentExpiresAtMs(courseId);
  if (learningStore.isEnrollmentAccessExpired(courseId)) {
    return expMs ? `Expirou em ${new Date(expMs).toLocaleString('pt-PT')}` : 'Inscrição expirada';
  }
  if (expMs) {
    return `Acesso válido até ${new Date(expMs).toLocaleString('pt-PT')}`;
  }
  return '';
}

function nextLessonId(courseId: string): string {
  const lessons = catalogStore.getLessonsForCourse(courseId);
  const next = lessons.find((l) => !learningStore.progressByLesson[l.id]?.completed);
  return next?.id || lessons[0]?.id || '';
}

async function saveProfile() {
  await authStore.updateOwnProfile(editName.value, editPhone.value);
  learningStore.showToast('Perfil actualizado.');
  editProfileOpen.value = false;
}

async function sendAdminVerification() {
  try {
    await authStore.resendVerificationEmail();
    learningStore.showToast('E-mail de verificação enviado. Confirme na sua caixa de entrada e recarregue a página.');
  } catch {
    learningStore.showToast('Não foi possível enviar agora. Tente entrar com a conta Google.');
  }
}

async function switchToGoogleForAdmin() {
  try {
    await authStore.signInWithGoogle();
  } catch {
    learningStore.showToast('Não foi possível autenticar com Google.');
  }
}

async function activateCode(courseId: string) {
  codeErrors[courseId] = '';
  try {
    await learningStore.activateAccessCode(courseId, codeInputs[courseId] || '');
    codeInputs[courseId] = '';
  } catch (err) {
    codeErrors[courseId] = err instanceof Error ? err.message : 'Código inválido.';
  }
}

async function downloadPdf(cert: CertificateRecord) {
  await downloadCertificatePdf(cert, window.location.origin);
}

async function loadMyHelpRequests() {
  if (!authStore.firebaseUser) return;
  try {
    const { db } = await getFirebaseServices();
    const snap = await getDocs(
      query(collection(db, 'helpRequests'), where('uid', '==', authStore.firebaseUser.uid))
    );
    myHelpRequests.value = snap.docs.map((d) => d.data() as HelpRequest);
  } catch {
    // Ignore if none
  }
}

function onHelpClosed() {
  helpOpen.value = false;
  loadMyHelpRequests();
}

onMounted(() => {
  editName.value = authStore.profile?.name || '';
  editPhone.value = authStore.profile?.phone || '';
  loadMyHelpRequests();
});
</script>
