import { progressSchema, type Activity, type Progress } from './contracts.ts';

export function wordCount(text: string): number {
  return text.trim().match(/\b[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*\b/gu)?.length ?? 0;
}

export function gradeAnswers(answers: number[], correct: number[]): number {
  if (answers.length !== correct.length || answers.some((answer) => !Number.isInteger(answer) || answer < 0 || answer > 3)) {
    throw new Error('Jawab semua pertanyaan sebelum memeriksa hasil.');
  }
  return answers.filter((answer, index) => answer === correct[index]).length;
}

export function localDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function learningStats(activities: Activity[], now = new Date()) {
  const days = new Set(activities.map((activity) => localDay(new Date(activity.at))));
  const cursor = new Date(now);
  const today = localDay(now);
  if (!days.has(today)) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(localDay(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return {
    streak,
    today: activities.filter((activity) => localDay(new Date(activity.at)) === today).length,
    minutes: Math.round(activities.reduce((sum, activity) => sum + activity.seconds, 0) / 60),
    sessions: activities.length,
  };
}

export function emptyProgress(): Progress {
  return { version: 1, targetBand: 7, activities: [] };
}

export function parseProgress(raw: string | null): Progress {
  if (raw === null) return emptyProgress();
  return progressSchema.parse(JSON.parse(raw));
}

export function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}
