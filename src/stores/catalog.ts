import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query
} from 'firebase/firestore';
import { getFirebaseServices } from '../services/firebase';
import {
  DEFAULT_PLATFORM_SETTINGS,
  SEED_COURSES,
  buildSeedCurriculum
} from '../data/seedCatalog';
import type {
  Course,
  CourseLesson,
  CourseModule,
  PlatformSettings
} from '../types/lms';

export interface CatalogSnapshot {
  courses: Course[];
  modules: CourseModule[];
  lessons: CourseLesson[];
  settings?: PlatformSettings;
}

export const useCatalogStore = defineStore('catalog', () => {
  const seedCurriculum = buildSeedCurriculum();

  const courses = ref<Course[]>([...SEED_COURSES]);
  const modules = ref<CourseModule[]>([...seedCurriculum.modules]);
  const lessons = ref<CourseLesson[]>([...seedCurriculum.lessons]);
  const settings = ref<PlatformSettings>({ ...DEFAULT_PLATFORM_SETTINGS });
  const loadedFromFirestore = ref(false);
  const usingFallbackSeed = ref(true);
  const loading = ref(false);

  const publishedCourses = computed(() =>
    courses.value.filter((c) => c.published).sort((a, b) => a.order - b.order)
  );

  function getCourseBySlug(slugOrId: string): Course | undefined {
    const key = slugOrId.trim().toLowerCase();
    return courses.value.find((c) => c.id.toLowerCase() === key || c.slug.toLowerCase() === key);
  }

  function getModulesForCourse(courseId: string): CourseModule[] {
    return modules.value
      .filter((m) => m.courseId === courseId)
      .sort((a, b) => a.order - b.order);
  }

  function getLessonsForCourse(courseId: string): CourseLesson[] {
    return lessons.value
      .filter((l) => l.courseId === courseId)
      .sort((a, b) => a.globalOrder - b.globalOrder);
  }

  function getLessonsForModule(moduleId: string): CourseLesson[] {
    return lessons.value
      .filter((l) => l.moduleId === moduleId)
      .sort((a, b) => a.moduleOrder - b.moduleOrder);
  }

  // Catálogo usado para gerar o HTML, para o primeiro ecrã do navegador ser igual.
  function applySnapshot(snapshot: CatalogSnapshot): void {
    courses.value = snapshot.courses;
    modules.value = snapshot.modules;
    lessons.value = snapshot.lessons;
    if (snapshot.settings) settings.value = snapshot.settings;
  }

  async function loadCatalog(force = false): Promise<void> {
    if (loadedFromFirestore.value && !force) return;
    loading.value = true;
    try {
      const { db } = await getFirebaseServices();
      const [coursesSnap, modulesSnap, lessonsSnap, settingsSnap] = await Promise.all([
        getDocs(query(collection(db, 'courses'), orderBy('order', 'asc'))),
        getDocs(query(collection(db, 'modules'), orderBy('order', 'asc'))),
        getDocs(query(collection(db, 'lessons'), orderBy('globalOrder', 'asc'))),
        getDoc(doc(db, 'settings', 'platform'))
      ]);

      if (!coursesSnap.empty) {
        courses.value = coursesSnap.docs.map((d) => d.data() as Course);
        modules.value = modulesSnap.docs.map((d) => d.data() as CourseModule);
        lessons.value = lessonsSnap.docs.map((d) => d.data() as CourseLesson);
        usingFallbackSeed.value = false;
      } else {
        courses.value = [...SEED_COURSES];
        modules.value = [...seedCurriculum.modules];
        lessons.value = [...seedCurriculum.lessons];
        usingFallbackSeed.value = true;
      }

      if (settingsSnap.exists()) {
        settings.value = settingsSnap.data() as PlatformSettings;
      }
      loadedFromFirestore.value = true;
    } catch (error) {
      console.warn('A usar catálogo local inicial devido a leitura do Firestore:', error);
      usingFallbackSeed.value = true;
    } finally {
      loading.value = false;
    }
  }

  return {
    courses,
    modules,
    lessons,
    settings,
    loadedFromFirestore,
    usingFallbackSeed,
    loading,
    publishedCourses,
    getCourseBySlug,
    getModulesForCourse,
    getLessonsForCourse,
    getLessonsForModule,
    loadCatalog,
    applySnapshot
  };
});
