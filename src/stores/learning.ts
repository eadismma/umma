import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe
} from 'firebase/firestore';
import { getFirebaseServices, handleFirestoreError, OperationType } from '../services/firebase';
import { buildSeedCurriculum } from '../data/seedCatalog';
import {
  buildCertificateCode,
  gradeQuiz,
  isEnrollmentActiveAt,
  isEnrollmentExpired,
  isSafeHttpUrl,
  timestampToMillis
} from '../utils/lmsLogic';
import type {
  AccessCodeRecord,
  AssignmentSubmission,
  CertificateRecord,
  Course,
  Enrollment,
  LessonProgress,
  LessonVideo,
  Quiz,
  QuizAttempt
} from '../types/lms';
import { useAuthStore } from './auth';

export const useLearningStore = defineStore('learning', () => {
  const enrollments = ref<Record<string, Enrollment>>({});
  const progressByLesson = ref<Record<string, LessonProgress>>({});
  const attemptsByQuiz = ref<Record<string, QuizAttempt[]>>({});
  const passedQuizIds = ref<Record<string, boolean>>({});
  const submissionsByAssignmentId = ref<Record<string, AssignmentSubmission>>({});
  const approvedAssignmentIds = ref<Record<string, boolean>>({});
  const certificatesByCourse = ref<Record<string, CertificateRecord>>({});
  const toastMessage = ref('');
  const nowMs = ref(Date.now());

  if (typeof window !== 'undefined') {
    setInterval(() => {
      nowMs.value = Date.now();
    }, 10000);
  }

  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let unsubEnrollments: Unsubscribe | null = null;
  let unsubProgress: Unsubscribe | null = null;
  let unsubAttempts: Unsubscribe | null = null;
  let unsubSubmissions: Unsubscribe | null = null;
  let unsubCertificates: Unsubscribe | null = null;

  const enrollmentList = computed(() => Object.values(enrollments.value));
  const certificateList = computed(() => Object.values(certificatesByCourse.value));

  function showToast(msg: string) {
    toastMessage.value = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage.value = '';
    }, 3200);
  }

  function hasActiveAccess(courseId: string): boolean {
    return isEnrollmentActiveAt(enrollments.value[courseId], nowMs.value);
  }

  function isEnrollmentAccessExpired(courseId: string): boolean {
    return isEnrollmentExpired(enrollments.value[courseId], nowMs.value);
  }

  function getEnrollmentExpiresAtMs(courseId: string): number | null {
    return timestampToMillis(enrollments.value[courseId]?.expiresAt);
  }

  const GUEST_PROGRESS_KEY = 'dondza_guest_progress_v1';

  function loadGuestProgress(): Record<string, LessonProgress> {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(GUEST_PROGRESS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, LessonProgress>) : {};
    } catch {
      return {};
    }
  }

  function saveGuestProgressMap(map: Record<string, LessonProgress>) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota errors
    }
  }

  progressByLesson.value = loadGuestProgress();

  function detachStudentListeners() {
    if (unsubEnrollments) { unsubEnrollments(); unsubEnrollments = null; }
    if (unsubProgress) { unsubProgress(); unsubProgress = null; }
    if (unsubAttempts) { unsubAttempts(); unsubAttempts = null; }
    if (unsubSubmissions) { unsubSubmissions(); unsubSubmissions = null; }
    if (unsubCertificates) { unsubCertificates(); unsubCertificates = null; }
    enrollments.value = {};
    progressByLesson.value = loadGuestProgress();
    attemptsByQuiz.value = {};
    passedQuizIds.value = {};
    submissionsByAssignmentId.value = {};
    approvedAssignmentIds.value = {};
    certificatesByCourse.value = {};
  }

  async function bindStudentListeners(uid: string) {
    detachStudentListeners();
    const { db } = await getFirebaseServices();

    unsubEnrollments = onSnapshot(
      query(collection(db, 'enrollments'), where('studentUid', '==', uid)),
      (snap) => {
        const next: Record<string, Enrollment> = {};
        snap.forEach((d) => {
          const item = d.data() as Enrollment;
          next[item.courseId] = item;
        });
        enrollments.value = next;
      },
      (err) => {
        console.warn('Aviso ao sincronizar inscrições:', err);
      }
    );

    unsubProgress = onSnapshot(
      query(collection(db, 'progress'), where('uid', '==', uid)),
      (snap) => {
        const next: Record<string, LessonProgress> = {};
        snap.forEach((d) => {
          const item = d.data() as LessonProgress;
          next[item.lessonId] = item;
        });
        progressByLesson.value = next;
      },
      (err) => {
        console.warn('Aviso ao sincronizar progresso:', err);
      }
    );

    unsubAttempts = onSnapshot(
      query(collection(db, 'attempts'), where('uid', '==', uid)),
      (snap) => {
        const grouped: Record<string, QuizAttempt[]> = {};
        const passedMap: Record<string, boolean> = {};
        snap.forEach((d) => {
          const item = d.data() as QuizAttempt;
          if (!item.isSummary) {
            if (!grouped[item.quizId]) grouped[item.quizId] = [];
            grouped[item.quizId].push(item);
          }
          if (item.passed) {
            passedMap[item.quizId] = true;
          }
        });
        Object.keys(grouped).forEach((qid) => {
          grouped[qid].sort((a, b) => a.attemptNumber - b.attemptNumber);
        });
        attemptsByQuiz.value = grouped;
        passedQuizIds.value = passedMap;
      },
      (err) => {
        console.warn('Aviso ao sincronizar tentativas:', err);
      }
    );

    unsubSubmissions = onSnapshot(
      query(collection(db, 'assignmentSubmissions'), where('uid', '==', uid)),
      (snap) => {
        const subMap: Record<string, AssignmentSubmission> = {};
        const appMap: Record<string, boolean> = {};
        snap.forEach((d) => {
          const item = d.data() as AssignmentSubmission;
          subMap[item.assignmentId] = item;
          if (item.status === 'approved') {
            appMap[item.assignmentId] = true;
          }
        });
        submissionsByAssignmentId.value = subMap;
        approvedAssignmentIds.value = appMap;
      },
      (err) => {
        console.warn('Aviso ao sincronizar trabalhos de investigação:', err);
      }
    );

    unsubCertificates = onSnapshot(
      query(collection(db, 'certificates'), where('uid', '==', uid)),
      (snap) => {
        const next: Record<string, CertificateRecord> = {};
        snap.forEach((d) => {
          const item = d.data() as CertificateRecord;
          next[item.courseId] = item;
        });
        certificatesByCourse.value = next;
      },
      (err) => {
        console.warn('Aviso ao sincronizar certificados:', err);
      }
    );
  }

  async function submitEnrollment(payload: {
    course: Course;
    paymentMethod: string;
    paymentRef: string;
    notes: string;
  }) {
    const authStore = useAuthStore();
    const user = authStore.firebaseUser;
    const profile = authStore.profile;
    if (!user || !profile || !authStore.isActiveStudent || !profile.studentNumber) {
      throw new Error('Apenas contas de estudante aprovadas podem solicitar inscrição.');
    }

    const { db } = await getFirebaseServices();
    const enrollmentId = `${user.uid}_${payload.course.id}`;
    const existing = enrollments.value[payload.course.id];

    try {
      if (existing && (existing.status === 'rejected' || isEnrollmentExpired(existing, nowMs.value))) {
        const batch = writeBatch(db);
        batch.update(doc(db, 'enrollments', enrollmentId), {
          paymentMethod: payload.paymentMethod.trim().slice(0, 60),
          paymentRef: payload.paymentRef.trim().slice(0, 120),
          notes: payload.notes.trim().slice(0, 1000),
          status: 'pending',
          activated: false,
          accessCode: null,
          expiresAt: null,
          updatedAt: serverTimestamp()
        });
        await batch.commit();
      } else {
        await setDoc(doc(db, 'enrollments', enrollmentId), {
          id: enrollmentId,
          studentUid: user.uid,
          studentName: profile.name,
          studentEmail: profile.email,
          studentNumber: profile.studentNumber,
          courseId: payload.course.id,
          courseTitle: payload.course.title,
          paymentMethod: payload.paymentMethod.trim().slice(0, 60),
          paymentRef: payload.paymentRef.trim().slice(0, 120),
          notes: payload.notes.trim().slice(0, 1000),
          status: 'pending',
          accessCode: null,
          activated: false,
          accessDurationMinutes: payload.course.accessDurationMinutes ?? null,
          expiresAt: null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      showToast('Pedido de inscrição enviado com sucesso.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `enrollments/${enrollmentId}`);
    }
  }

  async function activateAccessCode(courseId: string, rawCode: string): Promise<void> {
    const authStore = useAuthStore();
    const user = authStore.firebaseUser;
    if (!user || !authStore.isActiveStudent) {
      throw new Error('Inicie sessão com uma conta aprovada para activar o código.');
    }

    const code = rawCode.trim().toUpperCase();
    const { db } = await getFirebaseServices();
    const codeRef = doc(db, 'accessCodes', code);
    const codeSnap = await getDoc(codeRef);

    if (!codeSnap.exists()) {
      throw new Error('Código de acesso não encontrado.');
    }

    const codeData = codeSnap.data() as AccessCodeRecord;
    if (codeData.studentUid !== user.uid || codeData.courseId !== courseId) {
      throw new Error('Este código não pertence à sua conta ou a este curso.');
    }
    if (codeData.status === 'revoked') {
      throw new Error('Este código foi revogado pelo administrador.');
    }
    if (codeData.status === 'activated') {
      throw new Error('Este código já foi activado.');
    }

    const durationMins =
      typeof codeData.accessDurationMinutes === 'number' && codeData.accessDurationMinutes > 0
        ? codeData.accessDurationMinutes
        : null;
    const expiresAt = durationMins
      ? Timestamp.fromMillis(Date.now() + durationMins * 60 * 1000)
      : null;

    const enrollmentId = `${user.uid}_${courseId}`;
    const enrRef = doc(db, 'enrollments', enrollmentId);

    try {
      const batch = writeBatch(db);
      batch.update(codeRef, {
        status: 'activated',
        expiresAt,
        activatedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      batch.update(enrRef, {
        accessCode: code,
        activated: true,
        expiresAt,
        activatedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      await batch.commit();
      nowMs.value = Date.now();
      showToast('Acesso ao curso activado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `accessCodes/${code}`);
    }
  }

  async function fetchPrivateVideoId(lessonId: string): Promise<string | null> {
    const { db } = await getFirebaseServices();
    try {
      const snap = await getDoc(doc(db, 'lessonVideos', lessonId));
      if (snap.exists()) {
        return (snap.data() as LessonVideo).youtubeId;
      }
    } catch (err) {
      console.warn('Não foi possível obter o vídeo privado no Firestore:', err);
    }
    const seed = buildSeedCurriculum();
    return seed.privateVideos[lessonId] || null;
  }

  async function saveLessonProgress(payload: {
    courseId: string;
    moduleId: string;
    lessonId: string;
    lessonOrder: number;
    watchedSeconds: number;
    durationSeconds: number;
    percent: number;
    completed: boolean;
  }) {
    const authStore = useAuthStore();
    const user = authStore.firebaseUser;
    const uidKey = user?.uid || 'guest';
    const progressId = `${uidKey}_${payload.lessonId}`;
    const prev = progressByLesson.value[payload.lessonId];
    const finalCompleted = Boolean(prev?.completed || payload.completed);
    const finalWatched = Math.max(prev?.watchedSeconds || 0, payload.watchedSeconds);
    const finalPercent = Math.max(prev?.percent || 0, payload.percent);

    if (!user) {
      const nextMap: Record<string, LessonProgress> = {
        ...progressByLesson.value,
        [payload.lessonId]: {
          id: progressId,
          uid: 'guest',
          studentName: 'Visitante',
          studentNumber: null,
          courseId: payload.courseId,
          moduleId: payload.moduleId,
          lessonId: payload.lessonId,
          lessonOrder: payload.lessonOrder,
          watchedSeconds: Number(finalWatched.toFixed(1)),
          durationSeconds: Math.max(1, Math.round(payload.durationSeconds)),
          percent: Math.min(100, Math.round(finalPercent)),
          completed: finalCompleted
        }
      };
      progressByLesson.value = nextMap;
      saveGuestProgressMap(nextMap);
      return;
    }

    const { db } = await getFirebaseServices();
    try {
      await setDoc(
        doc(db, 'progress', progressId),
        {
          id: progressId,
          uid: user.uid,
          studentName: authStore.displayName.slice(0, 150),
          studentNumber: authStore.profile?.studentNumber || null,
          courseId: payload.courseId,
          moduleId: payload.moduleId,
          lessonId: payload.lessonId,
          lessonOrder: payload.lessonOrder,
          watchedSeconds: Number(finalWatched.toFixed(1)),
          durationSeconds: Math.max(1, Math.round(payload.durationSeconds)),
          percent: Math.min(100, Math.round(finalPercent)),
          completed: finalCompleted,
          completedAt: finalCompleted ? prev?.completedAt || serverTimestamp() : null,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Falha ao guardar progresso:', err);
    }
  }

  async function fetchQuiz(quizId: string): Promise<Quiz | null> {
    const { db } = await getFirebaseServices();
    try {
      const snap = await getDoc(doc(db, 'quizzes', quizId));
      if (snap.exists()) {
        return snap.data() as Quiz;
      }
    } catch {
      // Fallback to seed if unseeded
    }
    const seed = buildSeedCurriculum();
    return seed.quizzes.find((q) => q.id === quizId) || null;
  }

  async function fetchCourseQuizzes(courseId: string): Promise<Quiz[]> {
    const { db } = await getFirebaseServices();
    try {
      const snap = await getDocs(query(collection(db, 'quizzes'), where('courseId', '==', courseId)));
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as Quiz);
      }
    } catch {
      // Fallback
    }
    const seed = buildSeedCurriculum();
    return seed.quizzes.filter((q) => q.courseId === courseId);
  }

  async function submitQuizAttempt(quiz: Quiz, answers: number[]): Promise<QuizAttempt> {
    const authStore = useAuthStore();
    const user = authStore.firebaseUser;
    if (!user || !authStore.isActiveStudent) {
      throw new Error('É necessário ter conta aprovada para submeter o questionário.');
    }

    const existingAttempts = attemptsByQuiz.value[quiz.id] || [];
    if (existingAttempts.length >= quiz.maxAttempts) {
      throw new Error('Atingiu o número máximo de tentativas para este questionário.');
    }

    const attemptNumber = existingAttempts.length + 1;
    const result = gradeQuiz(quiz, answers);
    const attemptId = `${user.uid}_${quiz.id}_${attemptNumber}`;

    const attemptPayload: QuizAttempt = {
      id: attemptId,
      uid: user.uid,
      studentName: authStore.displayName.slice(0, 150),
      studentNumber: authStore.profile?.studentNumber || null,
      courseId: quiz.courseId,
      moduleId: quiz.moduleId,
      quizId: quiz.id,
      attemptNumber,
      score: result.score,
      correctCount: result.correctCount,
      totalQuestions: result.totalQuestions,
      passed: result.passed,
      answers,
      createdAt: serverTimestamp()
    };

    const { db } = await getFirebaseServices();
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'attempts', attemptId), attemptPayload);
      if (result.passed) {
        const summaryId = `${user.uid}_${quiz.id}_passed`;
        batch.set(doc(db, 'attempts', summaryId), {
          ...attemptPayload,
          id: summaryId,
          isSummary: true
        });
      }
      await batch.commit();
      return attemptPayload;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `attempts/${attemptId}`);
    }
  }

  async function issueCourseCertificate(course: Course, finalScore: number): Promise<CertificateRecord> {
    const authStore = useAuthStore();
    const user = authStore.firebaseUser;
    const profile = authStore.profile;
    if (!user || !profile || !profile.studentNumber) {
      throw new Error('Apenas estudantes aprovados com número de estudante podem emitir certificado.');
    }

    const existing = certificatesByCourse.value[course.id];
    if (existing) return existing;

    const code = buildCertificateCode(profile.studentNumber, course.id);
    const { db } = await getFirebaseServices();
    const certRef = doc(db, 'certificates', code);
    const snap = await getDoc(certRef);
    if (snap.exists()) {
      return snap.data() as CertificateRecord;
    }

    const record: CertificateRecord = {
      code,
      uid: user.uid,
      studentName: profile.name,
      studentNumber: profile.studentNumber,
      courseId: course.id,
      courseTitle: course.title,
      durationHours: course.durationHours,
      finalScore,
      status: 'valid',
      issuedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      await setDoc(certRef, record);
      showToast('Certificado emitido com sucesso.');
      return record;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `certificates/${code}`);
    }
  }

  async function submitAssignmentWork(payload: {
    courseId: string;
    moduleId: string | null;
    assignmentId: string;
    scope: 'module' | 'final';
    title: string;
    summary: string;
    fileUrl: string | null;
  }): Promise<AssignmentSubmission> {
    const authStore = useAuthStore();
    const user = authStore.firebaseUser;
    if (!user || !authStore.isActiveStudent) {
      throw new Error('É necessário ter conta de estudante aprovada para submeter o trabalho.');
    }

    const cleanTitle = payload.title.trim().slice(0, 200);
    const cleanSummary = payload.summary.trim().slice(0, 4000);
    const rawFileUrl = (payload.fileUrl || '').trim().slice(0, 600);

    if (cleanTitle.length < 2) {
      throw new Error('Introduza o título do trabalho de investigação.');
    }
    if (cleanSummary.length < 10) {
      throw new Error('Descreva o desenvolvimento ou conclusões da investigação (mínimo 10 caracteres).');
    }
    if (rawFileUrl && !isSafeHttpUrl(rawFileUrl)) {
      throw new Error('A ligação do ficheiro deve começar por https:// ou http://.');
    }

    const existing = submissionsByAssignmentId.value[payload.assignmentId];
    if (existing?.status === 'approved') {
      throw new Error('Este trabalho já foi avaliado e aprovado.');
    }

    const submissionId = `${user.uid}_${payload.assignmentId}`;
    const { db } = await getFirebaseServices();
    const subRef = doc(db, 'assignmentSubmissions', submissionId);

    try {
      if (existing) {
        await updateDoc(subRef, {
          title: cleanTitle,
          summary: cleanSummary,
          fileUrl: rawFileUrl || null,
          status: 'submitted',
          submittedAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        showToast('Trabalho actualizado e reenviado para avaliação.');
        return {
          ...existing,
          title: cleanTitle,
          summary: cleanSummary,
          fileUrl: rawFileUrl || null,
          status: 'submitted'
        };
      } else {
        const record: AssignmentSubmission = {
          id: submissionId,
          uid: user.uid,
          studentName: authStore.displayName.slice(0, 150),
          studentNumber: authStore.profile?.studentNumber || null,
          courseId: payload.courseId,
          moduleId: payload.moduleId,
          assignmentId: payload.assignmentId,
          scope: payload.scope,
          title: cleanTitle,
          summary: cleanSummary,
          fileUrl: rawFileUrl || null,
          status: 'submitted',
          score: null,
          feedback: null,
          reviewedBy: null,
          submittedAt: serverTimestamp(),
          reviewedAt: null,
          updatedAt: serverTimestamp()
        };
        await setDoc(subRef, record);
        showToast('Trabalho de investigação submetido para avaliação.');
        return record;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `assignmentSubmissions/${submissionId}`);
    }
  }

  return {
    enrollments,
    enrollmentList,
    progressByLesson,
    attemptsByQuiz,
    passedQuizIds,
    submissionsByAssignmentId,
    approvedAssignmentIds,
    certificatesByCourse,
    certificateList,
    toastMessage,
    nowMs,
    showToast,
    hasActiveAccess,
    isEnrollmentAccessExpired,
    getEnrollmentExpiresAtMs,
    bindStudentListeners,
    detachStudentListeners,
    submitEnrollment,
    activateAccessCode,
    fetchPrivateVideoId,
    saveLessonProgress,
    fetchQuiz,
    fetchCourseQuizzes,
    submitQuizAttempt,
    submitAssignmentWork,
    issueCourseCertificate
  };
});
