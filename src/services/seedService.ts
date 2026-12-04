import {
  doc,
  serverTimestamp,
  writeBatch,
  type Firestore
} from 'firebase/firestore';
import {
  DEFAULT_PLATFORM_SETTINGS,
  SEED_COURSES,
  buildSeedCurriculum
} from '../data/seedCatalog';
import { handleFirestoreError, OperationType } from './firebase';

export async function publishSeedCatalogToFirestore(db: Firestore): Promise<void> {
  const { modules, lessons, privateVideos, quizzes } = buildSeedCurriculum();
  const operations: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

  operations.push((batch) => {
    batch.set(doc(db, 'settings', 'platform'), {
      ...DEFAULT_PLATFORM_SETTINGS,
      updatedAt: serverTimestamp()
    });
  });

  for (const course of SEED_COURSES) {
    operations.push((batch) => {
      batch.set(doc(db, 'courses', course.id), {
        ...course,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    });
  }

  for (const mod of modules) {
    operations.push((batch) => {
      batch.set(doc(db, 'modules', mod.id), {
        ...mod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    });
  }

  for (const lesson of lessons) {
    operations.push((batch) => {
      batch.set(doc(db, 'lessons', lesson.id), {
        ...lesson,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    });

    const ytId = privateVideos[lesson.id];
    if (ytId) {
      operations.push((batch) => {
        batch.set(doc(db, 'lessonVideos', lesson.id), {
          lessonId: lesson.id,
          courseId: lesson.courseId,
          youtubeId: ytId,
          updatedAt: serverTimestamp()
        });
      });
    }
  }

  for (const quiz of quizzes) {
    operations.push((batch) => {
      batch.set(doc(db, 'quizzes', quiz.id), {
        ...quiz,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    });
  }

  const chunkSize = 400;
  try {
    for (let i = 0; i < operations.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = operations.slice(i, i + chunkSize);
      chunk.forEach((op) => op(batch));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_catalog');
  }
}
