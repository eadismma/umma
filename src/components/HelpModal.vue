<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="help-modal-title"
    @click.self="$emit('close')"
  >
    <div class="bg-white rounded-lg border border-[#d1d7dc] shadow-xl max-w-lg w-full p-6">
      <div class="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 id="help-modal-title" class="text-lg font-bold text-[#1c1d1f]">Pedir ajuda à equipa</h2>
          <p class="text-xs text-[#6a6f73] mt-0.5">
            O seu pedido fica registado no painel da equipa e pode abrir o WhatsApp com a mensagem pronta.
          </p>
        </div>
        <button
          type="button"
          aria-label="Fechar janela de ajuda"
          class="p-1.5 text-[#6a6f73] hover:text-[#1c1d1f] cursor-pointer"
          @click="$emit('close')"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <form class="space-y-3" @submit.prevent="submitHelp">
        <div>
          <label for="help-name" class="block text-xs font-semibold text-[#1c1d1f] mb-1">Nome completo *</label>
          <input
            id="help-name"
            v-model="name"
            type="text"
            required
            maxlength="150"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1c1d1f]"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="help-email" class="block text-xs font-semibold text-[#1c1d1f] mb-1">E-mail *</label>
            <input
              id="help-email"
              v-model="email"
              type="email"
              required
              maxlength="254"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1c1d1f]"
            />
          </div>
          <div>
            <label for="help-phone" class="block text-xs font-semibold text-[#1c1d1f] mb-1">Telefone ou WhatsApp</label>
            <input
              id="help-phone"
              v-model="phone"
              type="tel"
              maxlength="40"
              placeholder="+258 84 000 0000"
              class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1c1d1f]"
            />
          </div>
        </div>

        <div>
          <label for="help-subject" class="block text-xs font-semibold text-[#1c1d1f] mb-1">Assunto *</label>
          <input
            id="help-subject"
            v-model="subject"
            type="text"
            required
            maxlength="200"
            placeholder="Recuperação de acesso ou dúvida sobre inscrição"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1c1d1f]"
          />
        </div>

        <div>
          <label for="help-message" class="block text-xs font-semibold text-[#1c1d1f] mb-1">Mensagem *</label>
          <textarea
            id="help-message"
            v-model="message"
            rows="3"
            required
            maxlength="2000"
            placeholder="Descreva o problema que está a enfrentar"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1c1d1f]"
          />
        </div>

        <p v-if="errorMsg" class="text-xs font-semibold text-[#b32d0f]">{{ errorMsg }}</p>
        <p v-if="successMsg" class="text-xs font-semibold text-[#1e6055]">{{ successMsg }}</p>

        <div class="flex flex-col sm:flex-row gap-2 pt-2">
          <button
            type="submit"
            :disabled="submitting"
            class="flex-1 px-4 py-2.5 text-sm font-bold bg-[#1c1d1f] text-white rounded-md hover:bg-black disabled:opacity-60 cursor-pointer"
          >
            {{ submitting ? 'A enviar pedido' : 'Registar e abrir WhatsApp' }}
          </button>
          <a
            :href="whatsappHref"
            target="_blank"
            rel="noopener noreferrer"
            class="px-4 py-2.5 text-sm font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md hover:bg-[#f7f9fa] text-center"
          >
            Abrir WhatsApp
          </a>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { X } from 'lucide-vue-next';
import { getFirebaseServices, handleFirestoreError, OperationType } from '../services/firebase';
import { useAuthStore } from '../stores/auth';
import { useCatalogStore } from '../stores/catalog';

const props = defineProps<{
  open: boolean;
  source: 'login' | 'student' | 'public';
  defaultSubject?: string;
}>();

defineEmits<{
  close: [];
}>();

const authStore = useAuthStore();
const catalogStore = useCatalogStore();

const name = ref('');
const email = ref('');
const phone = ref('');
const subject = ref(props.defaultSubject || 'Pedido de apoio de acesso');
const message = ref('');
const submitting = ref(false);
const errorMsg = ref('');
const successMsg = ref('');

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      errorMsg.value = '';
      successMsg.value = '';
      if (authStore.profile) {
        name.value = authStore.profile.name || '';
        email.value = authStore.profile.email || '';
        phone.value = authStore.profile.phone || '';
      }
      if (props.defaultSubject) {
        subject.value = props.defaultSubject;
      }
    }
  }
);

const whatsappHref = computed(() => {
  const num = String(catalogStore.settings.whatsappNumber || '258852745358').replace(/\D/g, '');
  const text = [
    'Olá equipa Dondza Educacional, preciso de ajuda.',
    `Nome: ${name.value || 'Não indicado'}`,
    `E-mail: ${email.value || 'Não indicado'}`,
    authStore.profile?.studentNumber ? `Número de estudante: ${authStore.profile.studentNumber}` : '',
    `Assunto: ${subject.value}`,
    `Mensagem: ${message.value}`
  ]
    .filter(Boolean)
    .join('\n');
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
});

async function submitHelp() {
  errorMsg.value = '';
  successMsg.value = '';

  const n = name.value.trim();
  const em = email.value.trim();
  const subj = subject.value.trim();
  const msg = message.value.trim();

  if (n.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) || subj.length < 2 || msg.length < 5) {
    errorMsg.value = 'Preencha correctamente o nome, o e-mail, o assunto e a mensagem.';
    return;
  }

  submitting.value = true;
  const reqId = `help_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    const { db } = await getFirebaseServices();
    try {
      await setDoc(doc(db, 'helpRequests', reqId), {
        id: reqId,
        uid: authStore.firebaseUser?.uid || null,
        name: n.slice(0, 150),
        email: em.slice(0, 254),
        phone: phone.value.trim().slice(0, 40),
        studentNumber: authStore.profile?.studentNumber || null,
        subject: subj.slice(0, 200),
        message: msg.slice(0, 2000),
        source: props.source,
        status: 'open',
        adminNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `helpRequests/${reqId}`);
    }
    successMsg.value = 'Pedido registado. Clique em Abrir WhatsApp para enviar a mensagem à equipa.';
  } catch {
    errorMsg.value = 'Não foi possível enviar o pedido agora. Utilize a ligação directa do WhatsApp.';
  } finally {
    submitting.value = false;
  }
}
</script>
