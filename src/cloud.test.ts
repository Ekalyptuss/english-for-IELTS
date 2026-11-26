import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { exerciseSchema, feedbackSchema } from './contracts.ts';
import { wordCount } from './learning.ts';

const enabled = process.env.RUN_CLOUD_TESTS === '1';
const options = { skip: !enabled, timeout: 240_000 };
const root = 'https://ekal-english.haikals1230.workers.dev';
const headers = enabled ? { 'X-Local-Key': readFileSync('.cloud-access-key', 'utf8').trim() } : {};
const post = (path: string, body: unknown) => fetch(root + path, {
  method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
  body: JSON.stringify(body), signal: AbortSignal.timeout(200_000),
});

test('cloud HTTPS authentication and real contextual English/Indonesian tutoring', options, async () => {
  assert.equal((await fetch(root)).status, 200);
  assert.equal((await fetch(root + '/api/status')).status, 401);
  assert.equal((await fetch(root + '/api/status', { headers: { 'X-Local-Key': 'wrong' } })).status, 401);
  assert.equal((await fetch(root + '/api/status', { headers })).status, 200);
  const foreign = await fetch(root + '/api/status', { headers: { ...headers, Origin: 'https://untrusted.invalid' } });
  assert.equal(foreign.status, 403);
  const response = await post('/api/coach', {
    mode: 'conversation', topic: 'Daily life', targetBand: 7, task: 'What do you enjoy after work?',
    messages: [{ role: 'user', content: 'I usually goes to the park after work because it help me relax.' }],
  });
  const body = await response.json();
  assert.equal(response.status, 200, JSON.stringify(body));
  const feedback = feedbackSchema.parse(body);
  assert.match(feedback.correction, /\bgo\b/);
  assert.doesNotMatch(feedback.correction, /I usually goes/);
  assert.match(feedback.reply, /park|relax|work/i);
  assert.match(feedback.reply, /\?/);
  assert.match(feedback.explanation, /\b(Anda|kamu|yang|untuk|dengan|gunakan|kalimat)\b/i);
});

test('cloud speech synthesis to transcription works without a local AI service', options, async () => {
  const voice = await post('/api/voice', { text: 'I enjoy learning English because it helps me communicate with people from different countries.' });
  assert.equal(voice.status, 200, voice.ok ? '' : await voice.text());
  assert.match(voice.headers.get('content-type') ?? '', /audio\/mpeg/);
  const audio = await voice.arrayBuffer();
  assert.ok(audio.byteLength > 1000);
  const transcript = await fetch(root + '/api/transcribe', {
    method: 'POST', headers: { ...headers, 'Content-Type': 'audio/mpeg' },
    body: audio, signal: AbortSignal.timeout(180_000),
  });
  const body = await transcript.json();
  assert.equal(transcript.status, 200, JSON.stringify(body));
  assert.match(body.text, /learning English/i);
  assert.match(body.text, /different countries/i);
});

test('cloud generates and validates four original questions', options, async () => {
  const response = await post('/api/exercise', { skill: 'reading', topic: 'A local library membership and opening hours' });
  const body = await response.json();
  assert.equal(response.status, 200, JSON.stringify(body));
  const exercise = exerciseSchema.parse(body);
  assert.equal(exercise.questions.length, 4);
  assert.equal(exercise.skill, 'reading');
  assert.equal(new Set(exercise.questions.map((question) => question.prompt.trim().toLowerCase())).size, 4);
  assert.ok(wordCount(exercise.passage) >= 60 && wordCount(exercise.passage) <= 200);
});
