export type UserRole = 'student' | 'teacher' | 'admin';
export type AccountStatus = 'pending' | 'active' | 'rejected' | 'suspended';
export type CourseCategory = 'operacoes' | 'negocios' | 'iso';
export type EnrollmentStatus = 'pending' | 'confirmed' | 'rejected';
export type AccessCodeStatus = 'issued' | 'activated' | 'revoked';
export type QuizType = 'module' | 'final';
export type QuestionType = 'mcq' | 'tf';
export type AssessmentType = 'quiz' | 'assignment';
export type AssignmentSubmissionStatus = 'submitted' | 'approved' | 'revision';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: AccountStatus;
  studentNumber: string | null;
  assignedCourseIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: CourseCategory;
  badge: string;
  priceMzn: number;
  rating: number;
  reviewsCount: number;
  studentsCount: number;
  durationHours: number;
  imageUrl: string;
  outcomes: string[];
  requirements: string;
  audience: string[];
  topics: string[];
  passingScore: number;
  maxAttempts: number;
  previewYoutubeId?: string | null;
  accessDurationMinutes?: number | null;
  studyGuideUrl?: string | null;
  studyGuideTitle?: string | null;
  finalAssessmentType?: AssessmentType;
  finalAssignmentTitle?: string | null;
  finalAssignmentInstructions?: string | null;
  teacherIds: string[];
  published: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  quizId: string | null;
  assessmentType?: AssessmentType;
  assignmentTitle?: string | null;
  assignmentInstructions?: string | null;
  assignmentPassingScore?: number | null;
  studyGuideUrl?: string | null;
  studyGuideTitle?: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CourseLesson {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  summary: string;
  durationSeconds: number;
  globalOrder: number;
  moduleOrder: number;
  isFreePreview: boolean;
  freeYoutubeId: string | null;
  prevLessonId: string | null;
  prevModuleQuizId: string | null;
  prevModuleAssignmentId?: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonVideo {
  lessonId: string;
  courseId: string;
  youtubeId: string;
  updatedAt?: unknown;
}

export interface AssignmentSubmission {
  id: string;
  uid: string;
  studentName: string;
  studentNumber: string | null;
  courseId: string;
  moduleId: string | null;
  assignmentId: string;
  scope: 'module' | 'final';
  title: string;
  summary: string;
  fileUrl: string | null;
  status: AssignmentSubmissionStatus;
  score: number | null;
  feedback: string | null;
  reviewedBy: string | null;
  submittedAt?: unknown;
  reviewedAt?: unknown;
  updatedAt?: unknown;
}

export interface Enrollment {
  id: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  studentNumber: string;
  courseId: string;
  courseTitle: string;
  paymentMethod: string;
  paymentRef: string;
  notes?: string;
  status: EnrollmentStatus;
  accessCode: string | null;
  activated: boolean;
  accessDurationMinutes?: number | null;
  expiresAt?: unknown;
  activatedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AccessCodeRecord {
  code: string;
  studentUid: string;
  studentNumber: string;
  studentName: string;
  courseId: string;
  enrollmentId: string | null;
  status: AccessCodeStatus;
  isManual: boolean;
  accessDurationMinutes?: number | null;
  expiresAt?: unknown;
  activatedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonProgress {
  id: string;
  uid: string;
  studentName: string;
  studentNumber: string | null;
  courseId: string;
  moduleId: string;
  lessonId: string;
  lessonOrder: number;
  watchedSeconds: number;
  durationSeconds: number;
  percent: number;
  completed: boolean;
  completedAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  moduleId: string | null;
  type: QuizType;
  title: string;
  passingScore: number;
  maxAttempts: number;
  questions: QuizQuestion[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizAttempt {
  id: string;
  uid: string;
  studentName: string;
  studentNumber: string | null;
  courseId: string;
  moduleId: string | null;
  quizId: string;
  attemptNumber: number;
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  isSummary?: boolean;
  answers: number[];
  createdAt?: unknown;
}

export interface CertificateRecord {
  code: string;
  uid: string;
  studentName: string;
  studentNumber: string;
  courseId: string;
  courseTitle: string;
  durationHours: number;
  finalScore: number;
  status: 'valid' | 'revoked';
  issuedAt?: unknown;
  updatedAt?: unknown;
}

export interface HelpRequest {
  id: string;
  uid: string | null;
  name: string;
  email: string;
  phone: string;
  studentNumber: string | null;
  subject: string;
  message: string;
  source: 'login' | 'student' | 'public';
  status: 'open' | 'resolved';
  adminNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PlatformSettings {
  paymentInstructions: string;
  whatsappNumber: string;
  supportEmail: string;
  supportPhone: string;
  officeAddress: string;
  officeHours: string;
  updatedAt?: unknown;
}
