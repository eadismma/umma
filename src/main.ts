import { createApp, watch } from 'vue';
import { createPinia } from 'pinia';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import App from './App.vue';
import router from './router';
import { getFirebaseServices } from './services/firebase';
import { publishSeedCatalogToFirestore } from './services/seedService';
import { useAuthStore } from './stores/auth';
import { useCatalogStore, type CatalogSnapshot } from './stores/catalog';
import { useLearningStore } from './stores/learning';
import { timestampToMillis } from './utils/lmsLogic';
import { registerSW } from 'virtual:pwa-register';
import './style.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);

const snapshot = (window as unknown as { __CATALOG__?: CatalogSnapshot }).__CATALOG__;
if (snapshot) useCatalogStore(pinia).applySnapshot(snapshot);

app.use(router);

const authStore = useAuthStore(pinia);
const catalogStore = useCatalogStore(pinia);
const learningStore = useLearningStore(pinia);

let autoSeedAttempted = false;
let grhPriceSyncAttempted = false;

watch(
  () => authStore.firebaseUser?.uid,
  (uid) => {
    if (uid) {
      learningStore.bindStudentListeners(uid);
    } else {
      learningStore.detachStudentListeners();
    }
  },
  { immediate: true }
);

watch(
  [() => authStore.isAdmin, () => catalogStore.loadedFromFirestore, () => catalogStore.usingFallbackSeed],
  async ([isAdmin, loaded, usingFallback]) => {
    if (isAdmin && loaded && usingFallback && !autoSeedAttempted) {
      autoSeedAttempted = true;
      try {
        const { db } = await getFirebaseServices();
        await publishSeedCatalogToFirestore(db);
        await catalogStore.loadCatalog(true);
      } catch (err) {
        console.warn('Erro ao publicar catálogo inicial automaticamente:', err);
      }
      return;
    }

    if (isAdmin && loaded && !usingFallback && !grhPriceSyncAttempted) {
      grhPriceSyncAttempted = true;
      const grh = catalogStore.courses.find((c) => c.id === 'grh');
      const syncFlagKey = 'dondza_grh_699_synced_v1';
      let alreadySynced = false;
      try {
        alreadySynced = typeof window !== 'undefined' && window.localStorage.getItem(syncFlagKey) === '1';
      } catch {
        alreadySynced = false;
      }

      if (grh && grh.priceMzn === 1200 && !alreadySynced) {
        const createdMs = timestampToMillis(grh.createdAt);
        const updatedMs = timestampToMillis(grh.updatedAt);
        const isUntouchedSeed =
          createdMs !== null &&
          updatedMs !== null &&
          Math.abs(updatedMs - createdMs) < 2000;

        if (isUntouchedSeed) {
          try {
            const { db } = await getFirebaseServices();
            await updateDoc(doc(db, 'courses', 'grh'), {
              priceMzn: 699,
              updatedAt: serverTimestamp()
            });
            try {
              window.localStorage.setItem(syncFlagKey, '1');
            } catch {
              // Ignore localStorage restrictions
            }
            await catalogStore.loadCatalog(true);
          } catch (err) {
            console.warn('Erro ao sincronizar preço de GRH para 699 MZN:', err);
          }
        } else {
          try {
            window.localStorage.setItem(syncFlagKey, '1');
          } catch {
            // Ignore localStorage restrictions
          }
        }
      }
    }
  },
  { immediate: true }
);

catalogStore.loadCatalog();
authStore.initAuth();
// Monta só quando a vista está carregada, para o HTML já visível não piscar.
router.isReady().then(() => {
  app.mount('#app');
});

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisterError(err) {
      console.warn('Registo do Service Worker adiado:', err);
    }
  });
}
