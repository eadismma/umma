import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractYoutubeId,
  formatStudentNumber,
  generateAccessCode,
  isValidAccessCodeFormat,
  computeWatchProgressTick,
  isLessonUnlocked,
  isModuleUnlocked,
  isModuleQuizUnlocked,
  isFinalExamUnlocked,
  gradeQuiz,
  buildCertificateCode,
  computeCourseCompletionPercent,
  durationToMinutes,
  minutesToDurationUnit,
  formatAccessDuration,
  isEnrollmentExpired,
  isEnrollmentActiveAt,
  resolveCoursePreviewYoutubeId,
  slugifyCourseId,
  getModuleAssignmentId,
  isModuleAssignmentMode,
  isModuleAssignmentUnlocked,
  normalizeDownloadUrl,
  isSafeHttpUrl
} from './lmsLogic';
import type { CourseLesson, CourseModule, Quiz } from '../types/lms';

test('extractYoutubeId handles standard watch, short, embed, nocookie and raw IDs', () => {
  assert.equal(extractYoutubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYoutubeId('https://youtu.be/dQw4w9WgXcQ?t=12'), 'dQw4w9WgXcQ');
  assert.equal(extractYoutubeId('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYoutubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYoutubeId('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYoutubeId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYoutubeId('https://vimeo.com/123456'), null);
  assert.equal(extractYoutubeId('not-a-url'), null);
});

test('formatStudentNumber generates sequential DONDZA0001 codes', () => {
  assert.equal(formatStudentNumber(1), 'DONDZA0001');
  assert.equal(formatStudentNumber(42), 'DONDZA0042');
  assert.equal(formatStudentNumber(1234), 'DONDZA1234');
  assert.throws(() => formatStudentNumber(0));
});

test('generateAccessCode creates 8-character uppercase alphanumeric codes', () => {
  const code = generateAccessCode();
  assert.equal(code.length, 8);
  assert.equal(isValidAccessCodeFormat(code), true);
  assert.equal(isValidAccessCodeFormat('abc'), false);
});

test('computeWatchProgressTick blocks seeking ahead (playing or paused) and prevents replay double-counting', () => {
  const normal = computeWatchProgressTick({
    watchedSeconds: 88,
    watchedRanges: [[0, 88]],
    lastPosition: 88,
    currentPosition: 91,
    durationSeconds: 100,
    elapsedWallSeconds: 3,
    isPlaying: true,
    alreadyCompleted: false
  });
  assert.equal(normal.seekSkipped, false);
  assert.equal(normal.clampSeekTarget, null);
  assert.equal(normal.watchedSeconds, 91);
  assert.equal(normal.percent, 91);
  assert.equal(normal.completed, true);

  const jumpAttempt = computeWatchProgressTick({
    watchedSeconds: 5,
    watchedRanges: [[0, 5]],
    lastPosition: 5,
    currentPosition: 95,
    durationSeconds: 100,
    elapsedWallSeconds: 2,
    isPlaying: true,
    alreadyCompleted: false
  });
  assert.equal(jumpAttempt.seekSkipped, true);
  assert.equal(jumpAttempt.clampSeekTarget, 5);
  assert.equal(jumpAttempt.watchedSeconds, 5);
  assert.equal(jumpAttempt.lastPosition, 5);
  assert.equal(jumpAttempt.percent, 5);
  assert.equal(jumpAttempt.completed, false);

  const pausedJumpAttempt = computeWatchProgressTick({
    watchedSeconds: 10,
    watchedRanges: [[0, 10]],
    lastPosition: 10,
    currentPosition: 90,
    durationSeconds: 100,
    elapsedWallSeconds: 60,
    isPlaying: false,
    alreadyCompleted: false
  });
  assert.equal(pausedJumpAttempt.seekSkipped, true);
  assert.equal(pausedJumpAttempt.clampSeekTarget, 10);
  assert.equal(pausedJumpAttempt.lastPosition, 10);

  // Rewatching already-watched 0..20s segment must not increase watchedSeconds beyond 20s
  const replay = computeWatchProgressTick({
    watchedSeconds: 20,
    watchedRanges: [[0, 20]],
    lastPosition: 5,
    currentPosition: 8,
    durationSeconds: 100,
    elapsedWallSeconds: 3,
    isPlaying: true,
    alreadyCompleted: false
  });
  assert.equal(replay.seekSkipped, false);
  assert.equal(replay.watchedSeconds, 20);
  assert.equal(replay.percent, 20);
});

test('sequential lesson and module locking enforces visitor sequence, 90% completion, and module quiz gates', () => {
  const l1: CourseLesson = {
    id: 'l1', courseId: 'hst', moduleId: 'm1', title: 'L1', summary: '',
    durationSeconds: 300, globalOrder: 1, moduleOrder: 1, isFreePreview: true,
    freeYoutubeId: 'dQw4w9WgXcQ', prevLessonId: null, prevModuleQuizId: null
  };
  const l2: CourseLesson = {
    id: 'l2', courseId: 'hst', moduleId: 'm1', title: 'L2', summary: '',
    durationSeconds: 300, globalOrder: 2, moduleOrder: 2, isFreePreview: true,
    freeYoutubeId: 'dQw4w9WgXcQ', prevLessonId: 'l1', prevModuleQuizId: null
  };
  const l3: CourseLesson = {
    id: 'l3', courseId: 'hst', moduleId: 'm2', title: 'L3', summary: '',
    durationSeconds: 300, globalOrder: 3, moduleOrder: 1, isFreePreview: false,
    freeYoutubeId: null, prevLessonId: 'l2', prevModuleQuizId: 'q1'
  };
  const m1: CourseModule = { id: 'm1', courseId: 'hst', title: 'M1', description: '', order: 1, quizId: 'q1' };
  const m2: CourseModule = { id: 'm2', courseId: 'hst', title: 'M2', description: '', order: 2, quizId: 'q2' };
  const lessonsByMod = { m1: [l1, l2], m2: [l3] };

  // Visitor: L1 unlocked, L2 locked until L1 >= 90%, L3 locked by enrollment
  assert.equal(isLessonUnlocked(l1, { hasCourseAccess: false, isStaff: false, progressByLessonId: {}, passedQuizIds: {} }).unlocked, true);
  assert.equal(isLessonUnlocked(l2, { hasCourseAccess: false, isStaff: false, progressByLessonId: {}, passedQuizIds: {} }).reason, 'locked_sequence');
  assert.equal(isLessonUnlocked(l3, { hasCourseAccess: false, isStaff: false, progressByLessonId: {}, passedQuizIds: {} }).reason, 'locked_enrollment');
  assert.equal(isModuleUnlocked(0, [m1, m2], lessonsByMod, { hasCourseAccess: false, isStaff: false, progressByLessonId: {}, passedQuizIds: {} }), true);
  assert.equal(isModuleUnlocked(1, [m1, m2], lessonsByMod, { hasCourseAccess: false, isStaff: false, progressByLessonId: {}, passedQuizIds: {} }), false);

  // Enrolled student without l1 completed cannot open l2 or module 2
  assert.equal(isLessonUnlocked(l2, { hasCourseAccess: true, isStaff: false, progressByLessonId: {}, passedQuizIds: {} }).reason, 'locked_sequence');
  assert.equal(isModuleUnlocked(1, [m1, m2], lessonsByMod, { hasCourseAccess: true, isStaff: false, progressByLessonId: {}, passedQuizIds: {} }), false);

  // Enrolled student with l1 and l2 completed unlocks m1 quiz, still cannot open module 2 section or l3 until q1 is passed
  const prog = {
    l1: { id: 'u_l1', uid: 'u', studentName: 'Ana', studentNumber: 'DONDZA0001', courseId: 'hst', moduleId: 'm1', lessonId: 'l1', lessonOrder: 1, watchedSeconds: 290, durationSeconds: 300, percent: 97, completed: true },
    l2: { id: 'u_l2', uid: 'u', studentName: 'Ana', studentNumber: 'DONDZA0001', courseId: 'hst', moduleId: 'm1', lessonId: 'l2', lessonOrder: 2, watchedSeconds: 280, durationSeconds: 300, percent: 93, completed: true }
  };
  assert.equal(isModuleQuizUnlocked(m1, [l1, l2], { hasCourseAccess: true, isStaff: false, progressByLessonId: prog, passedQuizIds: {} }), true);
  assert.equal(isLessonUnlocked(l3, { hasCourseAccess: true, isStaff: false, progressByLessonId: prog, passedQuizIds: {} }).reason, 'locked_quiz');
  assert.equal(isModuleUnlocked(1, [m1, m2], lessonsByMod, { hasCourseAccess: true, isStaff: false, progressByLessonId: prog, passedQuizIds: {} }), false);

  // Passing q1 unlocks module 2 section and l3
  assert.equal(isModuleUnlocked(1, [m1, m2], lessonsByMod, { hasCourseAccess: true, isStaff: false, progressByLessonId: prog, passedQuizIds: { q1: true } }), true);
  assert.equal(isLessonUnlocked(l3, { hasCourseAccess: true, isStaff: false, progressByLessonId: prog, passedQuizIds: { q1: true } }).unlocked, true);

  // Final exam requires all lessons and module quizzes
  const q1: Quiz = { id: 'q1', courseId: 'hst', moduleId: 'm1', type: 'module', title: 'Quiz 1', passingScore: 70, maxAttempts: 3, questions: [] };
  assert.equal(isFinalExamUnlocked([l1, l2], [q1], { hasCourseAccess: true, isStaff: false, progressByLessonId: prog, passedQuizIds: { q1: true } }), true);
  assert.equal(computeCourseCompletionPercent([l1, l2, l3], prog), 67);
});

test('gradeQuiz computes score and passing status accurately', () => {
  const resPass = gradeQuiz(
    {
      passingScore: 70,
      questions: [
        { id: '1', type: 'mcq', prompt: 'Q1', options: ['A', 'B'], correctIndex: 0 },
        { id: '2', type: 'tf', prompt: 'Q2', options: ['Verdadeiro', 'Falso'], correctIndex: 0 },
        { id: '3', type: 'mcq', prompt: 'Q3', options: ['A', 'B'], correctIndex: 1 }
      ]
    },
    [0, 0, 0]
  );
  assert.equal(resPass.correctCount, 2);
  assert.equal(resPass.score, 67);
  assert.equal(resPass.passed, false);

  const resFull = gradeQuiz(
    {
      passingScore: 70,
      questions: [
        { id: '1', type: 'mcq', prompt: 'Q1', options: ['A', 'B'], correctIndex: 0 },
        { id: '2', type: 'tf', prompt: 'Q2', options: ['Verdadeiro', 'Falso'], correctIndex: 1 }
      ]
    },
    [0, 1]
  );
  assert.equal(resFull.score, 100);
  assert.equal(resFull.passed, true);
});

test('buildCertificateCode produces URL-safe certificate code', () => {
  assert.equal(buildCertificateCode('DONDZA0007', 'iso9001', 2026), 'DONDZA0007-ISO9001-2026');
});

test('duration conversion and formatting supports minutes, hours, days and unlimited access', () => {
  assert.equal(durationToMinutes(5, 'minutes'), 5);
  assert.equal(durationToMinutes(1, 'hours'), 60);
  assert.equal(durationToMinutes(1, 'days'), 1440);
  assert.equal(durationToMinutes(0, 'days'), null);

  assert.equal(formatAccessDuration(null), 'Acesso ilimitado');
  assert.equal(formatAccessDuration(5), '5 minutos');
  assert.equal(formatAccessDuration(60), '1 hora');
  assert.equal(formatAccessDuration(1440), '1 dia');
  assert.equal(formatAccessDuration(4320), '3 dias');

  assert.deepEqual(minutesToDurationUnit(5), { value: 5, unit: 'minutes' });
  assert.deepEqual(minutesToDurationUnit(60), { value: 1, unit: 'hours' });
  assert.deepEqual(minutesToDurationUnit(1440), { value: 1, unit: 'days' });
});

test('isEnrollmentActiveAt enforces expiry timestamp accurately', () => {
  const now = 1_700_000_000_000;
  assert.equal(isEnrollmentActiveAt({ status: 'confirmed', activated: true, expiresAt: null }, now), true);
  assert.equal(isEnrollmentActiveAt({ status: 'confirmed', activated: true, expiresAt: now + 60_000 }, now), true);
  assert.equal(isEnrollmentActiveAt({ status: 'confirmed', activated: true, expiresAt: now - 1000 }, now), false);
  assert.equal(isEnrollmentExpired({ activated: true, expiresAt: { seconds: Math.floor((now - 5000) / 1000) } }, now), true);
  assert.equal(isEnrollmentActiveAt({ status: 'pending', activated: false, expiresAt: null }, now), false);
});

test('resolveCoursePreviewYoutubeId prioritizes course preview video and falls back to first lesson preview', () => {
  assert.equal(
    resolveCoursePreviewYoutubeId({ previewYoutubeId: 'dQw4w9WgXcQ' }, { freeYoutubeId: 'M7lc1UVf-VE' }),
    'dQw4w9WgXcQ'
  );
  assert.equal(
    resolveCoursePreviewYoutubeId({ previewYoutubeId: null }, { freeYoutubeId: 'M7lc1UVf-VE' }),
    'M7lc1UVf-VE'
  );
  assert.equal(resolveCoursePreviewYoutubeId({ previewYoutubeId: null }, { freeYoutubeId: null }), null);
  assert.equal(slugifyCourseId('Gestão de Operações & Logística'), 'gestao-de-operacoes-logistica');
});

test('normalizeDownloadUrl converts Google Drive and Docs links to direct downloads and blocks unsafe schemes', () => {
  const fileShare = normalizeDownloadUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing');
  assert.equal(fileShare.valid, true);
  assert.equal(fileShare.isGoogleDrive, true);
  assert.equal(fileShare.downloadUrl, 'https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOpQrStUvWxYz');

  const openShare = normalizeDownloadUrl('https://drive.google.com/open?id=98765_abc');
  assert.equal(openShare.valid, true);
  assert.equal(openShare.downloadUrl, 'https://drive.google.com/uc?export=download&id=98765_abc');

  const docShare = normalizeDownloadUrl('https://docs.google.com/document/d/doc123XYZ/edit');
  assert.equal(docShare.valid, true);
  assert.equal(docShare.downloadUrl, 'https://docs.google.com/document/d/doc123XYZ/export?format=pdf');

  const directPdf = normalizeDownloadUrl('https://dondza.co.mz/plano.pdf');
  assert.equal(directPdf.valid, true);
  assert.equal(directPdf.isGoogleDrive, false);
  assert.equal(directPdf.downloadUrl, 'https://dondza.co.mz/plano.pdf');

  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(normalizeDownloadUrl('javascript:alert(1)').valid, false);
  assert.equal(normalizeDownloadUrl('data:text/html,<script>').valid, false);
});

test('module research assignment locks next module and lesson until approved by teacher', () => {
  const m1: CourseModule = {
    id: 'm1',
    courseId: 'hst',
    title: 'Módulo 1',
    description: '',
    order: 1,
    quizId: null,
    assessmentType: 'assignment'
  };
  const m2: CourseModule = {
    id: 'm2',
    courseId: 'hst',
    title: 'Módulo 2',
    description: '',
    order: 2,
    quizId: null,
    assessmentType: 'assignment'
  };
  const l1: CourseLesson = {
    id: 'l1', courseId: 'hst', moduleId: 'm1', title: 'L1', summary: '',
    durationSeconds: 300, globalOrder: 1, moduleOrder: 1, isFreePreview: true,
    freeYoutubeId: 'M7lc1UVf-VE', prevLessonId: null, prevModuleQuizId: null, prevModuleAssignmentId: null
  };
  const l2: CourseLesson = {
    id: 'l2', courseId: 'hst', moduleId: 'm2', title: 'L2', summary: '',
    durationSeconds: 300, globalOrder: 2, moduleOrder: 1, isFreePreview: false,
    freeYoutubeId: null, prevLessonId: 'l1', prevModuleQuizId: null, prevModuleAssignmentId: getModuleAssignmentId('m1')
  };

  assert.equal(isModuleAssignmentMode(m1), true);
  const doneL1 = {
    l1: {
      id: 'u_l1', uid: 'u', studentName: 'Ana', studentNumber: 'DONDZA0001', courseId: 'hst', moduleId: 'm1',
      lessonId: 'l1', lessonOrder: 1, watchedSeconds: 290, durationSeconds: 300, percent: 97, completed: true
    }
  };
  const lessonsMap = { m1: [l1], m2: [l2] };

  assert.equal(isModuleAssignmentUnlocked(m1, [l1], { hasCourseAccess: true, isStaff: false, progressByLessonId: doneL1, passedQuizIds: {} }), true);
  assert.equal(isModuleUnlocked(1, [m1, m2], lessonsMap, { hasCourseAccess: true, isStaff: false, progressByLessonId: doneL1, passedQuizIds: {}, approvedAssignmentIds: {} }), false);
  assert.equal(isLessonUnlocked(l2, { hasCourseAccess: true, isStaff: false, progressByLessonId: doneL1, passedQuizIds: {}, approvedAssignmentIds: {} }).reason, 'locked_assignment');

  const approved = { [getModuleAssignmentId('m1')]: true };
  assert.equal(isModuleUnlocked(1, [m1, m2], lessonsMap, { hasCourseAccess: true, isStaff: false, progressByLessonId: doneL1, passedQuizIds: {}, approvedAssignmentIds: approved }), true);
  assert.equal(isLessonUnlocked(l2, { hasCourseAccess: true, isStaff: false, progressByLessonId: doneL1, passedQuizIds: {}, approvedAssignmentIds: approved }).unlocked, true);
  assert.equal(isFinalExamUnlocked([l1, l2], [], { hasCourseAccess: true, isStaff: false, progressByLessonId: { ...doneL1, l2: { ...doneL1.l1, lessonId: 'l2', completed: true } }, passedQuizIds: {}, approvedAssignmentIds: approved }, [getModuleAssignmentId('m1')]), true);
});
