import type { Course, QuizQuestion, UAVCategory, UAVCountry, UAVProfile, UserProgress } from '../types/uav';

export function filterUAVProfiles(
  profiles: UAVProfile[],
  search: string,
  country: UAVCountry | 'Ählisi',
  category: UAVCategory | 'Ählisi'
): UAVProfile[] {
  const q = search.trim().toLowerCase();
  return profiles.filter((uav) => {
    if (country !== 'Ählisi' && uav.country !== country) return false;
    if (category !== 'Ählisi' && uav.category !== category) return false;
    if (!q) return true;
    return (
      uav.name.toLowerCase().includes(q) ||
      uav.manufacturer.toLowerCase().includes(q) ||
      uav.country.toLowerCase().includes(q) ||
      uav.category.toLowerCase().includes(q) ||
      uav.summary.toLowerCase().includes(q)
    );
  });
}

export function gradeQuiz(
  questions: QuizQuestion[],
  answers: Record<string, number>
): { correct: number; total: number; percentage: number } {
  const total = questions.length;
  if (total === 0) return { correct: 0, total: 0, percentage: 0 };
  let correct = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctIndex) {
      correct += 1;
    }
  }
  const percentage = Math.round((correct / total) * 100);
  return { correct, total, percentage };
}

export function calculateCourseProgress(course: Course, progress: UserProgress): number {
  const totalLessons = course.lessons.length;
  if (totalLessons === 0) return 0;
  const completed = progress.completedLessons[course.id] ?? [];
  const lessonRatio = Math.min(1, completed.length / totalLessons);
  const quizScore = progress.quizScores[course.id];
  const quizWeight = quizScore !== undefined && quizScore >= 60 ? 0.25 : 0;
  return Math.round(lessonRatio * 75 + quizWeight * 100);
}

export function formatFlightTimer(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
