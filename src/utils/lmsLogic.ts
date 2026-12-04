import type {
  Course,
  CourseLesson,
  CourseModule,
  Enrollment,
  LessonProgress,
  Quiz
} from '../types/lms';

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const ACCESS_CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export function extractYoutubeId(input: string): string | null {
  const raw = String(input || '').trim();
  if (!raw) return null;

  if (YOUTUBE_ID_REGEX.test(raw)) {
    return raw;
  }

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const validHosts = new Set([
      'youtube.com',
      'm.youtube.com',
      'youtu.be',
      'youtube-nocookie.com'
    ]);
    if (!validHosts.has(host)) {
      return null;
    }

    let id = '';
    if (host === 'youtu.be') {
      id = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (parsed.pathname.startsWith('/embed/') || parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/live/')) {
      id = parsed.pathname.split('/').filter(Boolean)[1] || '';
    } else {
      id = parsed.searchParams.get('v') || '';
    }

    return YOUTUBE_ID_REGEX.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function formatStudentNumber(seq: number): string {
  if (!Number.isInteger(seq) || seq < 1 || seq > 9999) {
    throw new Error('Número sequencial inválido para estudante');
  }
  return `DONDZA${String(seq).padStart(4, '0')}`;
}

export function generateAccessCode(length = 8): string {
  let out = '';
  const bytes = new Uint8Array(length);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  for (let i = 0; i < length; i++) {
    out += ACCESS_CODE_CHARS[bytes[i] % ACCESS_CODE_CHARS.length];
  }
  return out;
}

export function isValidAccessCodeFormat(code: string): boolean {
  return /^[A-Z0-9]{8}$/.test(String(code || '').trim().toUpperCase());
}

export type WatchRange = [number, number];

export function mergeWatchRanges(ranges: WatchRange[]): WatchRange[] {
  if (ranges.length === 0) return [];
  const sorted = ranges
    .filter(([s, e]) => Number.isFinite(s) && Number.isFinite(e) && e > s)
    .map(([s, e]): WatchRange => [Math.max(0, s), Math.max(0, e)])
    .sort((a, b) => a[0] - b[0]);

  if (sorted.length === 0) return [];
  const merged: WatchRange[] = [[sorted[0][0], sorted[0][1]]];
  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1] + 0.5) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

export function sumWatchRanges(ranges: WatchRange[]): number {
  return ranges.reduce((acc, [s, e]) => acc + Math.max(0, e - s), 0);
}

export interface WatchTickInput {
  watchedSeconds: number;
  watchedRanges?: WatchRange[];
  lastPosition: number;
  currentPosition: number;
  durationSeconds: number;
  elapsedWallSeconds: number;
  isPlaying: boolean;
  alreadyCompleted: boolean;
}

export interface WatchTickResult {
  watchedSeconds: number;
  watchedRanges: WatchRange[];
  maxWatchedPosition: number;
  lastPosition: number;
  percent: number;
  completed: boolean;
  seekSkipped: boolean;
  clampSeekTarget: number | null;
}

export function computeWatchProgressTick(input: WatchTickInput): WatchTickResult {
  const duration = Math.max(1, Math.floor(input.durationSeconds || 0));
  const currentPos = Math.max(0, Math.min(duration, input.currentPosition || 0));
  const lastPos = Math.max(0, Math.min(duration, input.lastPosition || 0));
  const elapsedWall = input.isPlaying ? Math.min(15, Math.max(0, input.elapsedWallSeconds || 0)) : 0;

  const seedRanges: WatchRange[] =
    input.watchedRanges && input.watchedRanges.length > 0
      ? input.watchedRanges
      : input.watchedSeconds > 0
        ? [[0, Math.min(duration, input.watchedSeconds)]]
        : [];
  let ranges = mergeWatchRanges(seedRanges);
  let maxWatchedPosition = ranges.reduce((max, [, end]) => Math.max(max, end), 0);
  if (input.watchedSeconds > maxWatchedPosition) {
    maxWatchedPosition = Math.min(duration, input.watchedSeconds);
  }

  const maxAllowedJump = Math.max(2.5, elapsedWall * 2.2 + 1.0);
  const allowedReach = Math.max(maxWatchedPosition, lastPos) + maxAllowedJump;
  let seekSkipped = false;
  let clampSeekTarget: number | null = null;
  let nextLastPos = currentPos;

  if (!input.alreadyCompleted && currentPos > allowedReach) {
    seekSkipped = true;
    clampSeekTarget = Number(maxWatchedPosition.toFixed(1));
    nextLastPos = maxWatchedPosition;
  } else if (input.isPlaying) {
    const deltaPos = currentPos - lastPos;
    if (deltaPos > 0 && deltaPos <= maxAllowedJump) {
      ranges = mergeWatchRanges([...ranges, [lastPos, currentPos]]);
      maxWatchedPosition = ranges.reduce((max, [, end]) => Math.max(max, end), maxWatchedPosition);
    } else if (deltaPos > maxAllowedJump) {
      seekSkipped = true;
      if (!input.alreadyCompleted) {
        clampSeekTarget = Number(maxWatchedPosition.toFixed(1));
        nextLastPos = maxWatchedPosition;
      }
    }
  }

  const watchedFromRanges = sumWatchRanges(ranges);
  const watched = Math.min(duration, Math.max(0, ranges.length > 0 ? watchedFromRanges : input.watchedSeconds || 0));
  const percent = Math.min(100, Math.round((watched / duration) * 100));
  const completed = Boolean(input.alreadyCompleted || percent >= 90);

  return {
    watchedSeconds: Number(watched.toFixed(1)),
    watchedRanges: ranges,
    maxWatchedPosition: Number(maxWatchedPosition.toFixed(1)),
    lastPosition: Number(nextLastPos.toFixed(1)),
    percent,
    completed,
    seekSkipped,
    clampSeekTarget
  };
}

export interface LessonAccessContext {
  hasCourseAccess: boolean;
  isStaff: boolean;
  progressByLessonId: Record<string, LessonProgress | undefined>;
  passedQuizIds: Record<string, boolean | undefined>;
  approvedAssignmentIds?: Record<string, boolean | undefined>;
}

export function getModuleAssignmentId(moduleId: string): string {
  return `${moduleId}_work`;
}

export function getCourseFinalAssignmentId(courseId: string): string {
  return `${courseId}_final_work`;
}

export function isModuleAssignmentMode(mod: Pick<CourseModule, 'assessmentType' | 'quizId'>): boolean {
  if (mod.assessmentType === 'assignment') return true;
  if (mod.assessmentType === 'quiz') return false;
  return !mod.quizId;
}

export function isCourseFinalAssignmentMode(course: Pick<Course, 'finalAssessmentType'> | null | undefined): boolean {
  return course?.finalAssessmentType === 'assignment';
}

export function isLessonUnlocked(
  lesson: CourseLesson,
  ctx: LessonAccessContext
): {
  unlocked: boolean;
  reason: 'free' | 'enrolled' | 'locked_enrollment' | 'locked_sequence' | 'locked_quiz' | 'locked_assignment';
} {
  if (ctx.isStaff) {
    return { unlocked: true, reason: 'enrolled' };
  }

  if (!ctx.hasCourseAccess && !lesson.isFreePreview) {
    return { unlocked: false, reason: 'locked_enrollment' };
  }

  if (lesson.prevModuleAssignmentId && !ctx.approvedAssignmentIds?.[lesson.prevModuleAssignmentId]) {
    return { unlocked: false, reason: 'locked_assignment' };
  }

  if (lesson.prevModuleQuizId && !ctx.passedQuizIds[lesson.prevModuleQuizId]) {
    return { unlocked: false, reason: 'locked_quiz' };
  }

  if (lesson.prevLessonId && !ctx.progressByLessonId[lesson.prevLessonId]?.completed) {
    return { unlocked: false, reason: 'locked_sequence' };
  }

  return { unlocked: true, reason: ctx.hasCourseAccess ? 'enrolled' : 'free' };
}

export function isModuleUnlocked(
  moduleIndex: number,
  modules: CourseModule[],
  lessonsByModuleId: Record<string, CourseLesson[] | undefined>,
  ctx: LessonAccessContext
): boolean {
  if (ctx.isStaff) return true;
  if (moduleIndex <= 0) return true;
  if (!ctx.hasCourseAccess) return false;

  for (let i = 0; i < moduleIndex; i++) {
    const prevMod = modules[i];
    if (!prevMod) continue;
    const prevLessons = lessonsByModuleId[prevMod.id] || [];
    if (!prevLessons.every((l) => Boolean(ctx.progressByLessonId[l.id]?.completed))) {
      return false;
    }
    if (isModuleAssignmentMode(prevMod)) {
      if (!ctx.approvedAssignmentIds?.[getModuleAssignmentId(prevMod.id)]) {
        return false;
      }
    } else if (prevMod.quizId && !ctx.passedQuizIds[prevMod.quizId]) {
      return false;
    }
  }
  return true;
}

export function isModuleQuizUnlocked(
  _module: CourseModule,
  moduleLessons: CourseLesson[],
  ctx: LessonAccessContext
): boolean {
  if (ctx.isStaff) return true;
  if (!ctx.hasCourseAccess) return false;
  if (moduleLessons.length === 0) return false;
  return moduleLessons.every((l) => Boolean(ctx.progressByLessonId[l.id]?.completed));
}

export function isModuleAssignmentUnlocked(
  _module: CourseModule,
  moduleLessons: CourseLesson[],
  ctx: LessonAccessContext
): boolean {
  if (ctx.isStaff) return true;
  if (!ctx.hasCourseAccess) return false;
  if (moduleLessons.length === 0) return false;
  return moduleLessons.every((l) => Boolean(ctx.progressByLessonId[l.id]?.completed));
}

export function isFinalExamUnlocked(
  allLessons: CourseLesson[],
  moduleQuizzes: Array<Pick<Quiz, 'id'>>,
  ctx: LessonAccessContext,
  requiredModuleAssignmentIds: string[] = []
): boolean {
  if (ctx.isStaff) return true;
  if (!ctx.hasCourseAccess) return false;
  if (allLessons.length === 0) return false;
  const allLessonsDone = allLessons.every((l) => Boolean(ctx.progressByLessonId[l.id]?.completed));
  if (!allLessonsDone) return false;
  const quizzesDone = moduleQuizzes.every((q) => Boolean(ctx.passedQuizIds[q.id]));
  if (!quizzesDone) return false;
  return requiredModuleAssignmentIds.every((aid) => Boolean(ctx.approvedAssignmentIds?.[aid]));
}

export function gradeQuiz(
  quiz: Pick<Quiz, 'passingScore' | 'questions'>,
  answers: number[]
): { correctCount: number; totalQuestions: number; score: number; passed: boolean } {
  const totalQuestions = quiz.questions.length;
  if (totalQuestions === 0) {
    return { correctCount: 0, totalQuestions: 0, score: 0, passed: false };
  }

  let correctCount = 0;
  for (let i = 0; i < totalQuestions; i++) {
    if (answers[i] === quiz.questions[i].correctIndex) {
      correctCount += 1;
    }
  }

  const score = Math.round((correctCount / totalQuestions) * 100);
  const passed = score >= quiz.passingScore;
  return { correctCount, totalQuestions, score, passed };
}

export function buildCertificateCode(studentNumber: string, courseId: string, year = new Date().getFullYear()): string {
  const cleanNum = String(studentNumber || 'DONDZA0000').replace(/[^A-Z0-9]/gi, '').toUpperCase();
  const cleanCourse = String(courseId || 'CURSO').replace(/[^A-Z0-9]/gi, '').toUpperCase();
  return `${cleanNum}-${cleanCourse}-${year}`;
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${String(remMins).padStart(2, '0')}m`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function computeCourseCompletionPercent(
  lessons: CourseLesson[],
  progressByLessonId: Record<string, LessonProgress | undefined>
): number {
  if (lessons.length === 0) return 0;
  const completedCount = lessons.filter((l) => Boolean(progressByLessonId[l.id]?.completed)).length;
  return Math.round((completedCount / lessons.length) * 100);
}

export type DurationUnit = 'minutes' | 'hours' | 'days';

export function durationToMinutes(value: number, unit: DurationUnit): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  const multiplier = unit === 'days' ? 1440 : unit === 'hours' ? 60 : 1;
  const mins = Math.round(value * multiplier);
  return Math.min(5256000, Math.max(1, mins));
}

export function minutesToDurationUnit(minutes: number | null | undefined): { value: number; unit: DurationUnit } {
  if (!minutes || !Number.isFinite(minutes) || minutes <= 0) {
    return { value: 0, unit: 'days' };
  }
  const clean = Math.round(minutes);
  if (clean % 1440 === 0) {
    return { value: clean / 1440, unit: 'days' };
  }
  if (clean % 60 === 0) {
    return { value: clean / 60, unit: 'hours' };
  }
  return { value: clean, unit: 'minutes' };
}

export function formatAccessDuration(minutes: number | null | undefined): string {
  if (!minutes || !Number.isFinite(minutes) || minutes <= 0) {
    return 'Acesso ilimitado';
  }
  const clean = Math.round(minutes);
  if (clean % 1440 === 0) {
    const days = clean / 1440;
    return days === 1 ? '1 dia' : `${days} dias`;
  }
  if (clean % 60 === 0) {
    const hours = clean / 60;
    return hours === 1 ? '1 hora' : `${hours} horas`;
  }
  return clean === 1 ? '1 minuto' : `${clean} minutos`;
}

export function timestampToMillis(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === 'object') {
    const rec = value as { toMillis?: () => number; seconds?: number };
    if (typeof rec.toMillis === 'function') {
      const ms = rec.toMillis();
      return Number.isFinite(ms) ? ms : null;
    }
    if (typeof rec.seconds === 'number' && Number.isFinite(rec.seconds)) {
      return rec.seconds * 1000;
    }
  }
  return null;
}

export function isEnrollmentExpired(
  enrollment: Pick<Enrollment, 'activated' | 'expiresAt'> | null | undefined,
  nowMs = Date.now()
): boolean {
  if (!enrollment || !enrollment.activated) return false;
  const expMs = timestampToMillis(enrollment.expiresAt);
  if (expMs === null) return false;
  return expMs <= nowMs;
}

export function isEnrollmentActiveAt(
  enrollment: Pick<Enrollment, 'status' | 'activated' | 'expiresAt'> | null | undefined,
  nowMs = Date.now()
): boolean {
  if (!enrollment) return false;
  if (enrollment.status !== 'confirmed' || !enrollment.activated) return false;
  return !isEnrollmentExpired(enrollment, nowMs);
}

export function resolveCoursePreviewYoutubeId(
  course: Pick<Course, 'previewYoutubeId'> | null | undefined,
  firstLesson?: Pick<CourseLesson, 'freeYoutubeId'> | null
): string | null {
  const courseYt = course?.previewYoutubeId ? extractYoutubeId(course.previewYoutubeId) : null;
  if (courseYt) return courseYt;
  const lessonYt = firstLesson?.freeYoutubeId ? extractYoutubeId(firstLesson.freeYoutubeId) : null;
  return lessonYt || null;
}

export function slugifyCourseId(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function isSafeHttpUrl(raw: string | null | undefined): boolean {
  const val = String(raw || '').trim();
  if (!val) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface NormalizedDownloadLink {
  valid: boolean;
  originalUrl: string;
  downloadUrl: string;
  isGoogleDrive: boolean;
}

export function normalizeDownloadUrl(raw: string | null | undefined): NormalizedDownloadLink {
  const trimmed = String(raw || '').trim();
  if (!trimmed || !isSafeHttpUrl(trimmed)) {
    return { valid: false, originalUrl: trimmed, downloadUrl: '', isGoogleDrive: false };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (host === 'drive.google.com') {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const idParam = parsed.searchParams.get('id');
      const fileId = fileMatch?.[1] || (idParam && /^[a-zA-Z0-9_-]+$/.test(idParam) ? idParam : null);
      if (fileId) {
        return {
          valid: true,
          originalUrl: trimmed,
          downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
          isGoogleDrive: true
        };
      }
      return {
        valid: true,
        originalUrl: trimmed,
        downloadUrl: trimmed,
        isGoogleDrive: true
      };
    }

    if (host === 'docs.google.com') {
      const docMatch = parsed.pathname.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
      if (docMatch?.[1]) {
        return {
          valid: true,
          originalUrl: trimmed,
          downloadUrl: `https://docs.google.com/document/d/${docMatch[1]}/export?format=pdf`,
          isGoogleDrive: true
        };
      }
      const sheetMatch = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
      if (sheetMatch?.[1]) {
        return {
          valid: true,
          originalUrl: trimmed,
          downloadUrl: `https://docs.google.com/spreadsheets/d/${sheetMatch[1]}/export?format=pdf`,
          isGoogleDrive: true
        };
      }
      const slideMatch = parsed.pathname.match(/\/presentation\/d\/([a-zA-Z0-9_-]+)/);
      if (slideMatch?.[1]) {
        return {
          valid: true,
          originalUrl: trimmed,
          downloadUrl: `https://docs.google.com/presentation/d/${slideMatch[1]}/export/pdf`,
          isGoogleDrive: true
        };
      }
    }

    return {
      valid: true,
      originalUrl: trimmed,
      downloadUrl: trimmed,
      isGoogleDrive: false
    };
  } catch {
    return { valid: false, originalUrl: trimmed, downloadUrl: '', isGoogleDrive: false };
  }
}
