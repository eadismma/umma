import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe
} from 'firebase/firestore';
import { getFirebaseServices, handleFirestoreError, OperationType } from '../services/firebase';
import type { UserProfile } from '../types/lms';

const BOOTSTRAPPED_ADMIN_EMAIL = 'dondzaeducacional@gmail.com';

export const useAuthStore = defineStore('auth', () => {
  const firebaseUser = ref<User | null>(null);
  const profile = ref<UserProfile | null>(null);
  const ready = ref(false);
  const authLoading = ref(false);
  const authError = ref('');

  let unsubProfile: Unsubscribe | null = null;
  let initialized = false;
  let pendingRegistrationProfile: { name: string; phone: string } | null = null;
  const inFlightEnsureByUid = new Map<string, Promise<void>>();

  const isSignedIn = computed(() => Boolean(firebaseUser.value));
  const isBootstrappedAdmin = computed(
    () =>
      Boolean(
        firebaseUser.value?.emailVerified &&
          firebaseUser.value?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
      )
  );

  const needsAdminEmailVerification = computed(
    () =>
      Boolean(
        firebaseUser.value &&
          !firebaseUser.value.emailVerified &&
          firebaseUser.value.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
      )
  );

  const isAdmin = computed(
    () =>
      isBootstrappedAdmin.value ||
      (profile.value?.role === 'admin' && profile.value?.status === 'active')
  );

  const isTeacher = computed(
    () => profile.value?.role === 'teacher' && profile.value?.status === 'active'
  );

  const isActiveStudent = computed(
    () =>
      isAdmin.value ||
      isTeacher.value ||
      (profile.value?.role === 'student' && profile.value?.status === 'active')
  );

  const isPending = computed(
    () => !isBootstrappedAdmin.value && isSignedIn.value && profile.value?.status === 'pending'
  );

  const isRejected = computed(
    () => !isBootstrappedAdmin.value && isSignedIn.value && profile.value?.status === 'rejected'
  );

  const isSuspended = computed(
    () => !isBootstrappedAdmin.value && isSignedIn.value && profile.value?.status === 'suspended'
  );

  const displayName = computed(
    () => profile.value?.name || firebaseUser.value?.displayName || firebaseUser.value?.email || 'Utilizador'
  );

  async function ensureUserProfileDoc(user: User, fallbackName?: string, phone?: string): Promise<void> {
    const existingFlight = inFlightEnsureByUid.get(user.uid);
    if (existingFlight) {
      await existingFlight;
      if (!fallbackName) return;
    }

    const work = (async () => {
      const { db } = await getFirebaseServices();
      const refDoc = doc(db, 'users', user.uid);
      const snap = await getDoc(refDoc);
      const isBootstrap = Boolean(user.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL);

      const chosenName = (fallbackName || pendingRegistrationProfile?.name || user.displayName || user.email?.split('@')[0] || 'Estudante')
        .trim()
        .slice(0, 150);
      const chosenPhone = (phone ?? pendingRegistrationProfile?.phone ?? '').trim().slice(0, 40);

      if (!snap.exists()) {
        try {
          await setDoc(refDoc, {
            uid: user.uid,
            name: chosenName,
            email: (user.email || '').trim().toLowerCase(),
            phone: chosenPhone,
            role: 'student',
            status: 'pending',
            studentNumber: null,
            assignedCourseIds: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`);
        }
      } else if (fallbackName) {
        const existingData = snap.data() as UserProfile;
        if (existingData.name !== chosenName || existingData.phone !== chosenPhone) {
          try {
            await updateDoc(refDoc, {
              name: chosenName,
              phone: chosenPhone,
              updatedAt: serverTimestamp()
            });
          } catch (err) {
            console.warn('Não foi possível sincronizar nome e telefone iniciais:', err);
          }
        }
      }

      if (isBootstrap) {
        const latestSnap = snap.exists() ? snap : await getDoc(refDoc);
        const data = latestSnap.exists() ? (latestSnap.data() as UserProfile) : null;
        if (!data || data.role !== 'admin' || data.status !== 'active') {
          try {
            await updateDoc(refDoc, {
              role: 'admin',
              status: 'active',
              updatedAt: serverTimestamp()
            });
          } catch (err) {
            console.warn('Não foi possível promover automaticamente o perfil de administrador:', err);
          }
        }
      }
    })();

    inFlightEnsureByUid.set(user.uid, work);
    try {
      await work;
    } finally {
      if (inFlightEnsureByUid.get(user.uid) === work) {
        inFlightEnsureByUid.delete(user.uid);
      }
    }
  }

  function attachProfileListener(uid: string) {
    if (unsubProfile) {
      unsubProfile();
      unsubProfile = null;
    }
    getFirebaseServices().then(({ db }) => {
      unsubProfile = onSnapshot(
        doc(db, 'users', uid),
        (snap) => {
          if (snap.exists()) {
            profile.value = snap.data() as UserProfile;
          } else {
            profile.value = null;
          }
          ready.value = true;
        },
        (error) => {
          console.error('Erro ao ler perfil:', error);
          ready.value = true;
        }
      );
    });
  }

  async function initAuth(): Promise<void> {
    if (initialized) return;
    initialized = true;
    try {
      const { auth } = await getFirebaseServices();
      await new Promise<void>((resolve) => {
        let firstCall = true;
        onAuthStateChanged(auth, async (user) => {
          firebaseUser.value = user;
          if (user) {
            try {
              await ensureUserProfileDoc(user);
            } catch {
              // Handled in listener
            }
            attachProfileListener(user.uid);
          } else {
            if (unsubProfile) {
              unsubProfile();
              unsubProfile = null;
            }
            profile.value = null;
            ready.value = true;
          }
          if (firstCall) {
            firstCall = false;
            resolve();
          }
        });
      });
    } catch (error) {
      console.error('Erro na inicialização da autenticação:', error);
      ready.value = true;
    }
  }

  async function signInWithGoogle() {
    authError.value = '';
    authLoading.value = true;
    try {
      const { auth } = await getFirebaseServices();
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      await ensureUserProfileDoc(cred.user);
    } catch (err) {
      authError.value = mapAuthError(err);
      throw err;
    } finally {
      authLoading.value = false;
    }
  }

  async function registerWithEmail(payload: { name: string; email: string; phone: string; password: string }) {
    authError.value = '';
    authLoading.value = true;
    pendingRegistrationProfile = { name: payload.name, phone: payload.phone };
    try {
      const { auth } = await getFirebaseServices();
      const cred = await createUserWithEmailAndPassword(auth, payload.email.trim(), payload.password);
      await updateProfile(cred.user, { displayName: payload.name.trim() });
      await ensureUserProfileDoc(cred.user, payload.name, payload.phone);
    } catch (err) {
      authError.value = mapAuthError(err);
      throw err;
    } finally {
      pendingRegistrationProfile = null;
      authLoading.value = false;
    }
  }

  async function loginWithEmail(email: string, password: string) {
    authError.value = '';
    authLoading.value = true;
    try {
      const { auth } = await getFirebaseServices();
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureUserProfileDoc(cred.user);
    } catch (err) {
      authError.value = mapAuthError(err);
      throw err;
    } finally {
      authLoading.value = false;
    }
  }

  async function sendPasswordReset(email: string) {
    authError.value = '';
    authLoading.value = true;
    try {
      const { auth } = await getFirebaseServices();
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      authError.value = mapAuthError(err);
      throw err;
    } finally {
      authLoading.value = false;
    }
  }

  async function resendVerificationEmail() {
    if (!firebaseUser.value) {
      throw new Error('Nenhuma sessão iniciada.');
    }
    await sendEmailVerification(firebaseUser.value);
  }

  async function updateOwnProfile(name: string, phone: string) {
    if (!firebaseUser.value) return;
    const { db } = await getFirebaseServices();
    const path = `users/${firebaseUser.value.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.value.uid), {
        name: name.trim().slice(0, 150),
        phone: phone.trim().slice(0, 40),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  async function logout() {
    const { auth } = await getFirebaseServices();
    if (unsubProfile) {
      unsubProfile();
      unsubProfile = null;
    }
    await signOut(auth);
    profile.value = null;
  }

  return {
    firebaseUser,
    profile,
    ready,
    authLoading,
    authError,
    isSignedIn,
    isBootstrappedAdmin,
    needsAdminEmailVerification,
    isAdmin,
    isTeacher,
    isActiveStudent,
    isPending,
    isRejected,
    isSuspended,
    displayName,
    initAuth,
    signInWithGoogle,
    registerWithEmail,
    loginWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    updateOwnProfile,
    logout
  };
});

function mapAuthError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password') || msg.includes('auth/user-not-found')) {
    return 'Endereço de e-mail ou palavra-passe incorrectos.';
  }
  if (msg.includes('auth/email-already-in-use')) {
    return 'Este endereço de e-mail já está registado.';
  }
  if (msg.includes('auth/weak-password')) {
    return 'A palavra-passe deve ter pelo menos 6 caracteres.';
  }
  if (msg.includes('auth/popup-closed-by-user')) {
    return 'A janela de autenticação Google foi fechada antes de concluir.';
  }
  if (msg.includes('auth/operation-not-allowed')) {
    return 'O registo por e-mail e palavra-passe ainda não foi activado no Firebase Console deste projecto. Utilize Continuar com conta Google ou active Email/Password em Authentication.';
  }
  if (msg.includes('auth/invalid-email')) {
    return 'Introduza um endereço de e-mail válido.';
  }
  return 'Não foi possível concluir a autenticação. Tente novamente.';
}
