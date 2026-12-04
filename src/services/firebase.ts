import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  inMemoryPersistence,
  initializeAuth,
  signOut,
  updateProfile,
  type Auth
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  type Firestore
} from 'firebase/firestore';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | null;
    email: string | null;
    emailVerified: boolean | null;
    isAnonymous: boolean | null;
    tenantId: string | null;
    providerInfo: { providerId: string | null; email: string | null }[];
  };
}

export interface FirebaseConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  config: FirebaseConfig;
}

let cachedServices: FirebaseServices | null = null;
let cachedPromise: Promise<FirebaseServices> | null = null;

async function loadFirebaseConfig(): Promise<FirebaseConfig> {
  const envKey = import.meta.env.VITE_FIREBASE_API_KEY;
  try {
    const res = await fetch('/firebase-applet-config.json');
    if (res.ok) {
      const json = (await res.json()) as FirebaseConfig;
      return {
        ...json,
        apiKey: envKey || json.apiKey
      };
    }
  } catch {
    // Fallback to env variables below
  }

  if (envKey && import.meta.env.VITE_FIREBASE_PROJECT_ID) {
    return {
      apiKey: envKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
      firestoreDatabaseId: import.meta.env.VITE_FIRESTORE_DATABASE_ID || ''
    };
  }

  throw new Error('Configuração pública do Firebase indisponível');
}

export async function getFirebaseServices(): Promise<FirebaseServices> {
  if (cachedServices) return cachedServices;
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    const config = await loadFirebaseConfig();
    const app = initializeApp(config);
    const auth = getAuth(app);
    const db = config.firestoreDatabaseId
      ? getFirestore(app, config.firestoreDatabaseId)
      : getFirestore(app);

    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error('Verifique a configuração do Firebase.', error);
      }
    }

    cachedServices = { app, auth, db, config };
    return cachedServices;
  })();

  return cachedPromise;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = cachedServices?.auth?.currentUser ?? null;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function provisionTeacherAuthAccount(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<string> {
  const { config } = await getFirebaseServices();
  const secondaryAppName = `dondza-teacher-provisioner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const secondaryApp = initializeApp(config, secondaryAppName);
  const secondaryAuth = initializeAuth(secondaryApp, { persistence: inMemoryPersistence });

  try {
    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      payload.email.trim(),
      payload.password
    );
    await updateProfile(cred.user, {
      displayName: payload.name.trim().slice(0, 150)
    });
    return cred.user.uid;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/email-already-in-use')) {
      throw new Error('Este endereço de e-mail já possui conta registada. Procure-o na lista abaixo e altere o perfil para Professor.');
    }
    if (msg.includes('auth/weak-password')) {
      throw new Error('A palavra-passe inicial do docente deve ter pelo menos 6 caracteres.');
    }
    if (msg.includes('auth/invalid-email')) {
      throw new Error('Introduza um endereço de e-mail válido para o docente.');
    }
    if (msg.includes('auth/operation-not-allowed')) {
      throw new Error('O início de sessão com e-mail e palavra-passe precisa de estar activo no Firebase Authentication.');
    }
    throw new Error('Não foi possível criar as credenciais do docente. Verifique os dados e tente novamente.');
  } finally {
    await signOut(secondaryAuth).catch(() => {});
    await deleteApp(secondaryApp).catch(() => {});
  }
}
