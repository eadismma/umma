<template>
  <div>
    <!-- HERO -->
    <section class="max-w-[1340px] mx-auto px-4 sm:px-6 pt-5 pb-8">
      <div class="grid grid-cols-1 lg:grid-cols-12 bg-[#f7f9fa] border border-[#d1d7dc] rounded-lg overflow-hidden">
        <div class="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <h1 class="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#1c1d1f] leading-tight tracking-tight">
            Educação profissional ao seu ritmo
          </h1>
          <p class="mt-4 text-base text-[#3e4143] leading-relaxed max-w-xl">
            Cursos online com aplicação prática em Moçambique, progresso acompanhado por módulos, avaliação contínua e certificado verificável incluído.
          </p>
          <div class="mt-6 flex flex-wrap gap-3">
            <RouterLink
              to="/catalogo"
              class="px-5 py-3 text-sm font-bold bg-[#1c1d1f] text-white rounded-md hover:bg-black transition-colors"
            >
              Ver catálogo de cursos
            </RouterLink>
            <RouterLink
              to="/entrar"
              class="px-5 py-3 text-sm font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-white transition-colors"
            >
              Criar conta de estudante
            </RouterLink>
          </div>
          <p class="mt-4 text-xs text-[#6a6f73] tabular-nums">
            HST e Gestão de Recursos Humanos por 699 MZN · Restantes cursos por 1.200 MZN
          </p>
        </div>

        <div class="lg:col-span-6 min-h-[240px] lg:min-h-[380px] bg-[#1c1d1f]">
          <img
            :src="DONDZA_HERO_IMAGE_URL"
            alt="Profissionais moçambicanos em formação"
            fetchpriority="high"
            width="1200"
            height="800"
            referrerpolicy="no-referrer"
            class="w-full h-full object-cover lg:max-h-[460px]"
          />
        </div>
      </div>
    </section>

    <!-- FAIXA DE CONFIANÇA REGIONAL -->
    <section class="bg-[#f7f9fa] border-y border-[#d1d7dc] py-5 px-4">
      <div class="max-w-[1340px] mx-auto text-center">
        <p class="text-xs sm:text-sm text-[#6a6f73]">
          Mais de 12.000 profissionais formados em todo o território moçambicano
        </p>
        <div class="mt-3 flex flex-wrap justify-center items-center gap-6 sm:gap-10 text-xs sm:text-sm font-extrabold tracking-widest text-[#6a6f73]">
          <span>MAPUTO</span>
          <span>MATOLA</span>
          <span>BEIRA</span>
          <span>NAMPULA</span>
          <span>TETE</span>
          <span>PEMBA</span>
        </div>
      </div>
    </section>

    <!-- CURSOS COM SEPARADORES DE CATEGORIA -->
    <section class="max-w-[1340px] mx-auto px-4 sm:px-6 py-12">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-[#1c1d1f]">
            Competências que o mercado exige
          </h2>
          <p class="mt-1 text-sm text-[#6a6f73]">
            As duas primeiras aulas de cada curso são gratuitas para demonstração imediata.
          </p>
        </div>
        <RouterLink to="/catalogo" class="text-sm font-bold text-[#a435f0] hover:underline">
          Ver catálogo completo
        </RouterLink>
      </div>

      <div class="mt-6 flex items-center gap-5 border-b border-[#d1d7dc] overflow-x-auto no-scrollbar">
        <button
          v-for="tab in categoryTabs"
          :key="tab.value"
          type="button"
          class="pb-3 text-sm font-bold whitespace-nowrap border-b-2 transition-colors cursor-pointer"
          :class="activeCategory === tab.value ? 'border-[#1c1d1f] text-[#1c1d1f]' : 'border-transparent text-[#6a6f73] hover:text-[#1c1d1f]'"
          @click="activeCategory = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <CourseCard
          v-for="course in filteredCourses"
          :key="course.id"
          :course="course"
          :progress-percent="getCourseProgressPercent(course.id)"
        />
      </div>
    </section>

    <!-- DESTAQUE DA PROPOSTA FORMATIVA -->
    <section class="bg-[#f7f9fa] border-y border-[#d1d7dc] py-12 px-4 sm:px-6">
      <div class="max-w-[1340px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white border border-[#d1d7dc] rounded-lg p-6">
          <h3 class="text-base font-bold text-[#1c1d1f]">Progresso sequencial por módulos</h3>
          <p class="mt-2 text-sm text-[#6a6f73] leading-relaxed">
            Cada aula exige visualização efectiva para desbloquear a seguinte, garantindo domínio real do conteúdo e retomada exacta em qualquer dispositivo.
          </p>
        </div>
        <div class="bg-white border border-[#d1d7dc] rounded-lg p-6">
          <h3 class="text-base font-bold text-[#1c1d1f]">Avaliações e exame final</h3>
          <p class="mt-2 text-sm text-[#6a6f73] leading-relaxed">
            Questionários no final de cada módulo e avaliação final automática para consolidar os conhecimentos antes da emissão do certificado.
          </p>
        </div>
        <div class="bg-white border border-[#d1d7dc] rounded-lg p-6">
          <h3 class="text-base font-bold text-[#1c1d1f]">Certificado verificável com QR</h3>
          <p class="mt-2 text-sm text-[#6a6f73] leading-relaxed">
            Documento em PDF gerado com número único de estudante DONDZA e código QR para validação pública imediata por empregadores.
          </p>
        </div>
      </div>
    </section>

    <!-- SECÇÃO DE CONTACTO DIRECTO -->
    <section class="max-w-[1340px] mx-auto px-4 sm:px-6 py-12">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-5">
          <h2 class="text-2xl font-extrabold text-[#1c1d1f]">Fale com a equipa Dondza</h2>
          <p class="mt-2 text-sm text-[#6a6f73] leading-relaxed">
            Esclareça dúvidas sobre inscrições individuais, formação corporativa ou verificação de certificados.
          </p>
          <dl class="mt-5 space-y-3 text-sm text-[#1c1d1f]">
            <div>
              <dt class="text-xs font-bold uppercase text-[#6a6f73]">WhatsApp e telefone</dt>
              <dd class="font-semibold tabular-nums">{{ catalogStore.settings.supportPhone }}</dd>
            </div>
            <div>
              <dt class="text-xs font-bold uppercase text-[#6a6f73]">E-mail institucional</dt>
              <dd class="font-semibold">{{ catalogStore.settings.supportEmail }}</dd>
            </div>
            <div>
              <dt class="text-xs font-bold uppercase text-[#6a6f73]">Localização</dt>
              <dd>{{ catalogStore.settings.officeAddress }}</dd>
            </div>
            <div>
              <dt class="text-xs font-bold uppercase text-[#6a6f73]">Horário de atendimento</dt>
              <dd>{{ catalogStore.settings.officeHours }}</dd>
            </div>
          </dl>
        </div>

        <div class="lg:col-span-7 bg-white border border-[#d1d7dc] rounded-lg p-6">
          <h3 class="text-base font-bold text-[#1c1d1f] mb-4">Enviar pedido de contacto</h3>
          <form class="space-y-3" @submit.prevent="submitContact">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="home-contact-name" class="block text-xs font-bold text-[#1c1d1f] mb-1">Nome *</label>
                <input
                  id="home-contact-name"
                  v-model="contact.name"
                  type="text"
                  required
                  maxlength="150"
                  class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label for="home-contact-email" class="block text-xs font-bold text-[#1c1d1f] mb-1">E-mail *</label>
                <input
                  id="home-contact-email"
                  v-model="contact.email"
                  type="email"
                  required
                  maxlength="254"
                  class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label for="home-contact-phone" class="block text-xs font-bold text-[#1c1d1f] mb-1">Telefone</label>
              <input
                id="home-contact-phone"
                v-model="contact.phone"
                type="tel"
                maxlength="40"
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label for="home-contact-msg" class="block text-xs font-bold text-[#1c1d1f] mb-1">Mensagem *</label>
              <textarea
                id="home-contact-msg"
                v-model="contact.message"
                rows="3"
                required
                maxlength="2000"
                class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
              />
            </div>
            <p v-if="contactFeedback" class="text-xs font-semibold text-[#1e6055]">{{ contactFeedback }}</p>
            <button
              type="submit"
              :disabled="sendingContact"
              class="px-5 py-2.5 text-sm font-bold bg-[#1c1d1f] text-white rounded-md hover:bg-black cursor-pointer disabled:opacity-60"
            >
              {{ sendingContact ? 'A enviar' : 'Enviar mensagem' }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import CourseCard from '../components/CourseCard.vue';
import { DONDZA_HERO_IMAGE_URL } from '../data/seedCatalog';
import { getFirebaseServices } from '../services/firebase';
import { useCatalogStore } from '../stores/catalog';
import { useLearningStore } from '../stores/learning';
import { computeCourseCompletionPercent } from '../utils/lmsLogic';

const catalogStore = useCatalogStore();
const learningStore = useLearningStore();

const activeCategory = ref<'all' | 'negocios' | 'operacoes' | 'iso'>('all');

const categoryTabs = [
  { value: 'all' as const, label: 'Todos os cursos' },
  { value: 'operacoes' as const, label: 'Operações e Segurança' },
  { value: 'negocios' as const, label: 'Negócios e Pessoas' },
  { value: 'iso' as const, label: 'Normas ISO e Qualidade' }
];

const filteredCourses = computed(() => {
  if (activeCategory.value === 'all') return catalogStore.publishedCourses;
  return catalogStore.publishedCourses.filter((c) => c.category === activeCategory.value);
});

function getCourseProgressPercent(courseId: string): number | undefined {
  if (!learningStore.hasActiveAccess(courseId)) return undefined;
  const lessons = catalogStore.getLessonsForCourse(courseId);
  return computeCourseCompletionPercent(lessons, learningStore.progressByLesson);
}

const contact = reactive({
  name: '',
  email: '',
  phone: '',
  message: ''
});
const sendingContact = ref(false);
const contactFeedback = ref('');

async function submitContact() {
  sendingContact.value = true;
  contactFeedback.value = '';
  try {
    const { db } = await getFirebaseServices();
    const id = `pub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    await setDoc(doc(db, 'helpRequests', id), {
      id,
      uid: null,
      name: contact.name.trim().slice(0, 150),
      email: contact.email.trim().slice(0, 254),
      phone: contact.phone.trim().slice(0, 40),
      studentNumber: null,
      subject: 'Contacto pela página inicial',
      message: contact.message.trim().slice(0, 2000),
      source: 'public',
      status: 'open',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    contactFeedback.value = 'Mensagem registada com sucesso. A equipa entrará em contacto brevemente.';
    contact.name = '';
    contact.email = '';
    contact.phone = '';
    contact.message = '';
  } catch {
    contactFeedback.value = 'Não foi possível registar agora. Utilize a ligação directa de WhatsApp.';
  } finally {
    sendingContact.value = false;
  }
}
</script>
