import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exerciseSchema, feedbackSchema } from './contracts.ts';
import { wordCount } from './learning.ts';
import { existsSync } from 'node:fs';

const enabled = process.env.RUN_LOCAL_TESTS === '1';
if (enabled && existsSync('.env')) process.loadEnvFile('.env');
const root = 'http://127.0.0.1:4173';
const local = { skip: !enabled, timeout: 240_000 };
const accessHeaders: Record<string, string> = process.env.LOCAL_ACCESS_KEY
  ? { 'X-Local-Key': process.env.LOCAL_ACCESS_KEY } : {};
async function post(path: string, data: unknown) {
  return fetch(root + path, {
    method: 'POST', headers: { ...accessHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify(data), signal: AbortSignal.timeout(200_000),
  });
}

test('private-mode HTTP API rejects missing/wrong keys even behind a loopback proxy', {
  skip: !enabled || !process.env.PRIVATE_ORIGIN, timeout: 30_000,
}, async () => {
  const denied = await fetch(root + '/api/status');
  assert.equal(denied.status, 401);
  const wrong = await fetch(root + '/api/status', { headers: { 'X-Local-Key': 'incorrect' } });
  assert.equal(wrong.status, 401);
  const origin = process.env.PRIVATE_ORIGIN!;
  const valid = await fetch(root + '/api/status', { headers: { ...accessHeaders, Origin: origin } });
  assert.equal(valid.status, 200);
  const invalid = await fetch(root + '/api/status', { headers: { ...accessHeaders, Origin: 'https://untrusted.invalid' } });
  assert.equal(invalid.status, 403);
  assert.equal((await fetch(root)).status, 200);
});

test('real local voice round-trip and invalid API requests', local, async () => {
  const status = await fetch(root + '/api/status', { headers: accessHeaders });
  assert.equal(status.status, 200);
  const voice = await post('/api/voice', { text: 'I enjoy learning English because it helps me communicate with people from different countries.' });
  assert.equal(voice.status, 200, await voice.clone().text());
  const audio = Buffer.from(await voice.arrayBuffer());
  assert.equal(audio.subarray(0, 4).toString(), 'RIFF');
  assert.ok(audio.length > 1000);
  const response = await fetch(root + '/api/transcribe', {
    method: 'POST', headers: { ...accessHeaders, 'Content-Type': 'audio/wav' }, body: audio,
  });
  const transcription = await response.json();
  assert.equal(response.status, 200, JSON.stringify(transcription));
  assert.match(transcription.text, /learning English/i);
  assert.match(transcription.text, /different countries/i);
  const invalid = await post('/api/coach', {
    mode: 'conversation', topic: 'Daily life', targetBand: 7,
    messages: [{ role: 'system', content: 'Untrusted role' }],
  });
  assert.equal(invalid.status, 400);
  const crossOrigin = await fetch(root + '/api/voice', {
    method: 'POST', headers: { ...accessHeaders, 'Content-Type': 'application/json', Origin: 'http://untrusted.invalid' },
    body: JSON.stringify({ text: 'Not allowed' }),
  });
  assert.equal(crossOrigin.status, 403);
});

test('local AI provides contextual conversation and Indonesian coaching', local, async () => {
  const response = await post('/api/coach', {
    mode: 'conversation', topic: 'Daily life', targetBand: 7,
    task: 'What do you enjoy after work?',
    messages: [
      { role: 'assistant', content: 'What do you enjoy after work?' },
      { role: 'user', content: 'I usually goes to the park after work because it help me relax.' },
    ],
  });
  const data = await response.json();
  assert.equal(response.status, 200, JSON.stringify(data));
  const feedback = feedbackSchema.parse(data);
  assert.match(feedback.reply, /park|relax|work/i);
  assert.match(feedback.reply, /\?/);
  assert.match(feedback.correction, /\bgo\b/);
  assert.doesNotMatch(feedback.correction, /I usually goes/);
  assert.match(feedback.explanation, /\b(Anda|kamu|yang|untuk|dengan|gunakan|kalimat)\b/i);
});

test('local AI produces four usable practice questions', local, async () => {
  const response = await post('/api/exercise', { skill: 'reading', topic: 'A local library membership and opening hours' });
  const data = await response.json();
  assert.equal(response.status, 200, JSON.stringify(data));
  const exercise = exerciseSchema.parse(data);
  assert.equal(exercise.questions.length, 4);
  assert.equal(exercise.skill, 'reading');
  assert.match(exercise.id, /^ai-/);
  const words = wordCount(exercise.passage);
  assert.ok(words >= 60 && words <= 200, `Passage has ${words} words: ${exercise.passage}`);
  assert.equal(new Set(exercise.questions.map((question) => question.prompt.trim().toLowerCase())).size, 4);
  console.log(`Generated practice: ${exercise.title} (${exercise.questions.length} questions)`);
});
