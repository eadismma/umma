<template>
  <div class="max-w-[520px] mx-auto px-4 py-10">
    <div v-if="authStore.isSignedIn" class="bg-white border border-[#d1d7dc] rounded-lg p-6 space-y-4">
      <h1 class="text-xl font-extrabold text-[#1c1d1f]">Sessão iniciada como {{ authStore.displayName }}</h1>
      <p v-if="authStore.isPending" class="p-3.5 rounded-md bg-[#fef7e0] border border-[#b4690e] text-xs text-[#734206] leading-relaxed">
        A sua conta está pendente de aprovação pelo administrador. Enquanto aguarda aprovação, pode assistir livremente às duas primeiras aulas gratuitas de cada curso.
      </p>
      <p v-else-if="authStore.isRejected" class="p-3.5 rounded-md bg-[#fdf2f0] border border-[#b32d0f] text-xs text-[#b32d0f]">
        O registo desta conta foi recusado pela administração. Utilize o botão de ajuda abaixo para esclarecimentos.
      </p>
      <p v-else-if="authStore.isSuspended" class="p-3.5 rounded-md bg-[#fdf2f0] border border-[#b32d0f] text-xs text-[#b32d0f]">
        Esta conta encontra-se temporariamente suspensa.
      </p>
      <div v-if="authStore.needsAdminEmailVerification" class="p-3.5 rounded-md bg-[#fef7e0] border border-[#b4690e] text-xs text-[#734206] space-y-2">
        <p class="font-bold">Confirme o e-mail ou utilize Entrar com conta Google para activar o acesso de administrador.</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="px-3 py-1.5 font-bold bg-[#1c1d1f] text-white rounded cursor-pointer" @click="sendVerification">
            Enviar e-mail de verificação
          </button>
          <button type="button" class="px-3 py-1.5 font-bold border border-[#1c1d1f] bg-white text-[#1c1d1f] rounded cursor-pointer" @click="handleGoogle">
            Continuar com Google
          </button>
        </div>
      </div>
      <div class="flex flex-wrap gap-3">
        <RouterLink v-if="authStore.isAdmin" to="/admin?aba=cursos" class="px-4 py-2.5 text-sm font-bold bg-[#a435f0] text-white rounded-md">
          Criar ou editar cursos
        </RouterLink>
        <RouterLink v-if="authStore.isAdmin" to="/admin?aba=accounts" class="px-4 py-2.5 text-sm font-bold border border-[#1c1d1f] text-[#1c1d1f] rounded-md">
          Painel do administrador
        </RouterLink>
        <RouterLink v-if="authStore.isTeacher && !authStore.isAdmin" to="/professor" class="px-4 py-2.5 text-sm font-bold bg-[#007981] text-white rounded-md">
          Painel do docente
        </RouterLink>
        <RouterLink to="/painel" class="px-4 py-2.5 text-sm font-bold bg-[#1c1d1f] text-white rounded-md">
          Os meus cursos
        </RouterLink>
        <button
          type="button"
          class="px-4 py-2.5 text-sm font-bold border border-[#d1d7dc] rounded-md cursor-pointer"
          @click="helpOpen = true"
        >
          Pedir ajuda à equipa
        </button>
      </div>
    </div>

    <div v-else class="bg-white border border-[#d1d7dc] rounded-lg p-6 sm:p-8 shadow-xs">
      <h1 class="text-2xl font-extrabold text-[#1c1d1f]">
        {{ mode === 'register' ? 'Criar conta de estudante' : mode === 'reset' ? 'Recuperar palavra-passe' : 'Entrar na plataforma' }}
      </h1>
      <p class="mt-1 text-xs text-[#6a6f73] leading-relaxed">
        {{
          mode === 'register'
            ? 'As contas novas iniciam no estado pendente até validação pela equipa Dondza.'
            : 'Aceda aos seus cursos, progresso e certificados.'
        }}
      </p>

      <div v-if="mode !== 'reset'" class="mt-5 flex border-b border-[#d1d7dc] text-sm font-bold">
        <button
          type="button"
          class="pb-2.5 px-3 border-b-2 cursor-pointer"
          :class="mode === 'login' ? 'border-[#1c1d1f] text-[#1c1d1f]' : 'border-transparent text-[#6a6f73]'"
          @click="switchMode('login')"
        >
          Entrar
        </button>
        <button
          type="button"
          class="pb-2.5 px-3 border-b-2 cursor-pointer"
          :class="mode === 'register' ? 'border-[#1c1d1f] text-[#1c1d1f]' : 'border-transparent text-[#6a6f73]'"
          @click="switchMode('register')"
        >
          Criar conta
        </button>
      </div>

      <div v-if="mode !== 'reset'" class="mt-5">
        <button
          type="button"
          :disabled="authStore.authLoading"
          class="w-full px-4 py-2.5 border border-[#1c1d1f] rounded-md text-sm font-bold text-[#1c1d1f] hover:bg-[#f7f9fa] flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          @click="handleGoogle"
        >
          <span>Continuar com conta Google</span>
        </button>

        <div class="my-4 flex items-center gap-3 text-xs text-[#6a6f73]">
          <span class="flex-1 h-px bg-[#d1d7dc]" />
          <span>ou com e-mail</span>
          <span class="flex-1 h-px bg-[#d1d7dc]" />
        </div>
      </div>

      <!-- FORMULÁRIO ENTRAR -->
      <form v-if="mode === 'login'" class="space-y-3" @submit.prevent="handleLogin">
        <div>
          <label for="login-email" class="block text-xs font-bold text-[#1c1d1f] mb-1">Endereço de e-mail</label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            required
            autocomplete="email"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label for="login-password" class="block text-xs font-bold text-[#1c1d1f] mb-1">Palavra-passe</label>
          <input
            id="login-password"
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
          />
        </div>

        <p v-if="localError || authStore.authError" class="text-xs font-semibold text-[#b32d0f]">
          {{ localError || authStore.authError }}
        </p>

        <button
          type="submit"
          :disabled="authStore.authLoading"
          class="w-full px-4 py-2.5 text-sm font-bold bg-[#a435f0] text-white rounded-md hover:bg-[#8710d8] cursor-pointer disabled:opacity-60"
        >
          {{ authStore.authLoading ? 'A entrar' : 'Entrar' }}
        </button>

        <div class="flex items-center justify-between pt-2 text-xs">
          <button type="button" class="text-[#007981] font-semibold hover:underline cursor-pointer" @click="switchMode('reset')">
            Esqueci a palavra-passe
          </button>
          <button type="button" class="text-[#1c1d1f] font-semibold hover:underline cursor-pointer" @click="helpOpen = true">
            Pedir ajuda à equipa
          </button>
        </div>
      </form>

      <!-- FORMULÁRIO REGISTAR -->
      <form v-else-if="mode === 'register'" class="space-y-3" @submit.prevent="handleRegister">
        <div>
          <label for="reg-name" class="block text-xs font-bold text-[#1c1d1f] mb-1">Nome completo *</label>
          <input
            id="reg-name"
            v-model="name"
            type="text"
            required
            maxlength="150"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label for="reg-phone" class="block text-xs font-bold text-[#1c1d1f] mb-1">Telefone ou WhatsApp</label>
          <input
            id="reg-phone"
            v-model="phone"
            type="tel"
            maxlength="40"
            placeholder="+258 84 000 0000"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label for="reg-email" class="block text-xs font-bold text-[#1c1d1f] mb-1">Endereço de e-mail *</label>
          <input
            id="reg-email"
            v-model="email"
            type="email"
            required
            autocomplete="email"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label for="reg-password" class="block text-xs font-bold text-[#1c1d1f] mb-1">Palavra-passe (mínimo 6 caracteres) *</label>
          <input
            id="reg-password"
            v-model="password"
            type="password"
            required
            minlength="6"
            autocomplete="new-password"
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
          />
        </div>

        <p v-if="localError || authStore.authError" class="text-xs font-semibold text-[#b32d0f]">
          {{ localError || authStore.authError }}
        </p>

        <button
          type="submit"
          :disabled="authStore.authLoading"
          class="w-full px-4 py-2.5 text-sm font-bold bg-[#1c1d1f] text-white rounded-md hover:bg-black cursor-pointer disabled:opacity-60"
        >
          {{ authStore.authLoading ? 'A criar conta' : 'Criar conta de estudante' }}
        </button>

        <div class="pt-2 text-center text-xs">
          <button type="button" class="text-[#1c1d1f] font-semibold hover:underline cursor-pointer" @click="helpOpen = true">
            Precisa de ajuda com o registo? Pedir ajuda à equipa
          </button>
        </div>
      </form>

      <!-- FORMULÁRIO RECUPERAÇÃO -->
      <form v-else class="mt-4 space-y-3" @submit.prevent="handleReset">
        <div>
          <label for="reset-email" class="block text-xs font-bold text-[#1c1d1f] mb-1">E-mail da sua conta *</label>
          <input
            id="reset-email"
            v-model="email"
            type="email"
            required
            class="w-full border border-[#d1d7dc] rounded-md px-3 py-2 text-sm"
          />
        </div>
        <p v-if="resetFeedback" class="text-xs font-semibold text-[#1e6055]">{{ resetFeedback }}</p>
        <p v-if="localError || authStore.authError" class="text-xs font-semibold text-[#b32d0f]">
          {{ localError || authStore.authError }}
        </p>
        <button
          type="submit"
          :disabled="authStore.authLoading"
          class="w-full px-4 py-2.5 text-sm font-bold bg-[#007981] text-white rounded-md cursor-pointer"
        >
          Enviar ligação de recuperação por e-mail
        </button>

        <div class="flex items-center justify-between pt-2 text-xs">
          <button type="button" class="text-[#1c1d1f] font-semibold hover:underline cursor-pointer" @click="switchMode('login')">
            Voltar a entrar
          </button>
          <button type="button" class="text-[#007981] font-semibold hover:underline cursor-pointer" @click="helpOpen = true">
            Pedir ajuda à equipa
          </button>
        </div>
      </form>
    </div>

    <HelpModal
      :open="helpOpen"
      source="login"
      default-subject="Apoio de acesso à conta Dondza"
      @close="helpOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import HelpModal from '../components/HelpModal.vue';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const mode = ref<'login' | 'register' | 'reset'>(route.query.modo === 'registar' ? 'register' : 'login');
const name = ref('');
const phone = ref('');
const email = ref('');
const password = ref('');
const localError = ref('');
const resetFeedback = ref('');
const helpOpen = ref(false);

watch(
  () => route.query.modo,
  (val) => {
    if (val === 'registar') mode.value = 'register';
  }
);

function switchMode(next: 'login' | 'register' | 'reset') {
  mode.value = next;
  localError.value = '';
  resetFeedback.value = '';
}

function redirectAfterAuth() {
  if (typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')) {
    router.push(route.query.redirect);
    return;
  }
  if (authStore.isAdmin) {
    router.push('/admin?aba=cursos');
    return;
  }
  if (authStore.isTeacher) {
    router.push('/professor');
    return;
  }
  router.push('/painel');
}

async function sendVerification() {
  localError.value = '';
  try {
    await authStore.resendVerificationEmail();
    resetFeedback.value = 'E-mail de verificação enviado. Confirme a mensagem recebida e recarregue a página.';
  } catch {
    localError.value = 'Não foi possível enviar o e-mail de verificação.';
  }
}

async function handleGoogle() {
  localError.value = '';
  try {
    await authStore.signInWithGoogle();
    redirectAfterAuth();
  } catch {
    // Error handled in store
  }
}

async function handleLogin() {
  localError.value = '';
  try {
    await authStore.loginWithEmail(email.value, password.value);
    redirectAfterAuth();
  } catch {
    // Error handled in store
  }
}

async function handleRegister() {
  localError.value = '';
  if (name.value.trim().length < 2) {
    localError.value = 'Introduza o seu nome completo.';
    return;
  }
  try {
    await authStore.registerWithEmail({
      name: name.value,
      phone: phone.value,
      email: email.value,
      password: password.value
    });
    redirectAfterAuth();
  } catch {
    // Error handled in store
  }
}

async function handleReset() {
  localError.value = '';
  resetFeedback.value = '';
  try {
    await authStore.sendPasswordReset(email.value);
    resetFeedback.value = 'Foi enviado um e-mail com a ligação para definir uma nova palavra-passe.';
  } catch {
    // Error handled in store
  }
}
</script>
