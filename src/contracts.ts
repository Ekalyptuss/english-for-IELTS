import { z } from 'zod';

export const skillSchema = z.enum(['reading', 'listening', 'vocabulary']);
export const questionSchema = z.object({
  prompt: z.string().min(1).max(600),
  options: z.array(z.string().min(1).max(300)).length(4),
  answer: z.number().int().min(0).max(3),
  explanation: z.string().min(1).max(1200),
});
export const exerciseSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().min(1).max(120),
  skill: skillSchema,
  level: z.enum(['A2-B1', 'B1-B2', 'B2-C1']),
  passage: z.string().min(1).max(6000),
  questions: z.array(questionSchema).min(3).max(10),
});
export type Exercise = z.infer<typeof exerciseSchema>;
export type PracticeSkill = z.infer<typeof skillSchema>;
export const modeSchema = z.enum(['conversation', 'part1', 'part2', 'part3', 'writing']);
export type CoachMode = z.infer<typeof modeSchema>;
export const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(6000),
});
export type Message = z.infer<typeof messageSchema>;
export const coachRequestSchema = z.object({
  mode: modeSchema,
  topic: z.string().trim().min(1).max(200),
  task: z.string().max(4000).default(''),
  targetBand: z.number().min(4).max(9).multipleOf(0.5),
  messages: z.array(messageSchema).min(1).max(16),
}).refine((value) => value.messages.at(-1)?.role === 'user', {
  message: 'Pesan terakhir harus jawaban pengguna.',
});
export const feedbackSchema = z.object({
  reply: z.string().min(1).max(4000),
  correction: z.string().max(2500),
  explanation: z.string().min(1).max(3500),
  nextStep: z.string().min(1).max(1500),
});
export type Feedback = z.infer<typeof feedbackSchema>;
export const generateSchema = z.object({
  skill: skillSchema,
  topic: z.string().trim().min(2).max(150),
});
export const activitySchema = z.object({
  id: z.string(),
  at: z.string().datetime(),
  skill: z.enum(['speaking', 'writing', 'reading', 'listening', 'vocabulary']),
  title: z.string(),
  seconds: z.number().nonnegative(),
  correct: z.number().int().nonnegative().optional(),
  total: z.number().int().positive().optional(),
});
export type Activity = z.infer<typeof activitySchema>;
export const progressSchema = z.object({
  version: z.literal(1),
  targetBand: z.number().min(4).max(9).multipleOf(0.5),
  activities: z.array(activitySchema).max(1000),
});
export type Progress = z.infer<typeof progressSchema>;
