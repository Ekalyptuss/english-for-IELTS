import type { Ai } from '@cloudflare/workers-types';
import { Buffer } from 'node:buffer';
import { z } from 'zod';
import { coachRequestSchema, generateSchema } from './contracts.ts';
import { coach, generateExercise, HttpError, type ModelRunner } from './tutor.ts';

export interface CloudEnv {
  AI: Pick<Ai, 'run'>;
  ASSETS: { fetch(request: Request): Promise<Response> };
  ACCESS_KEY?: string;
}

const model = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'microphone=(self)',
};
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });

async function readBody(request: Request, limit: number): Promise<Buffer> {
  if (Number(request.headers.get('content-length')) > limit) throw new HttpError(413, 'Data terlalu besar. Gunakan rekaman lebih pendek.');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'Permintaan kosong.');
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) { await reader.cancel(); throw new HttpError(413, 'Data terlalu besar. Gunakan rekaman lebih pendek.'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks);
}

async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new HttpError(415, 'Gunakan application/json.');
  const raw = await readBody(request, 80_000);
  try { return JSON.parse(raw.toString('utf8')); }
  catch (error) {
    if (error instanceof SyntaxError) throw new HttpError(400, 'JSON tidak valid.');
    throw error;
  }
}

async function authenticate(request: Request, key: string | undefined) {
  if (!key || key.length < 32) throw new HttpError(503, 'Server belum dikonfigurasi dengan kunci akses yang aman.');
  const supplied = request.headers.get('x-local-key') ?? '';
  if (!supplied || supplied.length > 256) throw new HttpError(401, 'Masukkan kunci akses online di Pengaturan.');
  const encode = new TextEncoder();
  const [expected, actual] = await Promise.all([
    crypto.subtle.digest('SHA-256', encode.encode(key)),
    crypto.subtle.digest('SHA-256', encode.encode(supplied)),
  ]);
  const expectedBytes = new Uint8Array(expected);
  const actualBytes = new Uint8Array(actual);
  let mismatch = 0;
  for (let index = 0; index < expectedBytes.length; index++) mismatch |= expectedBytes[index]! ^ actualBytes[index]!;
  if (mismatch) throw new HttpError(401, 'Kunci akses salah. Periksa kembali pada Pengaturan.');
}

async function ensureAIResponse(response: { ok: boolean; status: number }) {
  if (response.ok) return;
  if (response.status === 429) throw new HttpError(429, 'Batas pemakaian/rate limit Cloudflare tercapai. Coba nanti; kuota harian reset pukul 00:00 UTC. Tidak ada peralihan otomatis ke paket berbayar.');
  if (response.status === 402) throw new HttpError(503, 'Model meminta akses berbayar. Permintaan dihentikan; paket berbayar tidak diaktifkan.');
  throw new HttpError(503, `Cloudflare AI tidak tersedia (HTTP ${response.status}). Jawaban tidak dikirim ulang otomatis.`);
}

export async function handleCloudRequest(request: Request, env: CloudEnv): Promise<Response> {
  const url = new URL(request.url);
  try {
    if (!url.pathname.startsWith('/api/')) {
      const response = await env.ASSETS.fetch(request);
      return new Response(response.body, { status: response.status, headers: { ...Object.fromEntries(response.headers), ...headers } });
    }
    const origin = request.headers.get('origin');
    if ((origin && origin !== url.origin) || request.headers.get('sec-fetch-site') === 'cross-site') throw new HttpError(403, 'Permintaan lintas situs ditolak.');
    await authenticate(request, env.ACCESS_KEY);
    if (request.method === 'GET' && url.pathname === '/api/status') {
      return json({
        ai: Boolean(env.AI), model: 'Llama 3.3 70B · Cloudflare',
        aiMessage: 'Binding AI terkonfigurasi. Ketersediaan dan kuota diperiksa saat pemakaian.',
        whisper: { ready: Boolean(env.AI), checking: false, message: 'Whisper diproses di Cloudflare; memakai kuota AI.' },
        voice: Boolean(env.AI),
      });
    }
    if (request.method !== 'POST') throw new HttpError(404, 'Endpoint tidak ditemukan.');
    if (!env.AI) throw new HttpError(503, 'Binding Cloudflare AI belum tersedia.');
    const askModel: ModelRunner = async (messages, schema, tokens = 750) => {
      const response = await env.AI.run(model, {
        messages, max_tokens: tokens, temperature: 0.15,
        response_format: { type: 'json_schema', json_schema: z.toJSONSchema(schema) },
      }, { returnRawResponse: true });
      await ensureAIResponse(response);
      const payload = z.object({ response: z.unknown() }).parse(await response.json());
      let content: unknown = payload.response;
      if (typeof content === 'string') {
        try { content = JSON.parse(content); }
        catch { throw new HttpError(502, 'AI menghasilkan JSON tidak valid. Jawaban Anda tetap di layar; silakan coba lagi.'); }
      }
      const result = schema.safeParse(content);
      if (!result.success) throw new HttpError(502, 'Format jawaban AI tidak sesuai. Silakan coba lagi.');
      return result.data;
    };
    if (url.pathname === '/api/coach') return json(await coach(coachRequestSchema.parse(await readJson(request)), askModel));
    if (url.pathname === '/api/exercise') return json(await generateExercise(generateSchema.parse(await readJson(request)), askModel));
    if (url.pathname === '/api/transcribe') {
      const type = request.headers.get('content-type') ?? '';
      if (!['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/mpeg'].some((mime) => type.startsWith(mime))) throw new HttpError(415, 'Format rekaman tidak didukung.');
      const audio = await readBody(request, 3_000_000);
      if (audio.length < 100) throw new HttpError(400, 'Rekaman kosong atau terlalu pendek.');
      const response = await env.AI.run('@cf/openai/whisper-large-v3-turbo', {
        audio: audio.toString('base64'), language: 'en', task: 'transcribe', vad_filter: true,
      }, { returnRawResponse: true });
      await ensureAIResponse(response);
      const result = z.object({ text: z.string().trim().min(1).max(6000) }).safeParse(await response.json());
      if (!result.success) throw new HttpError(422, 'Ucapan belum berhasil dikenali. Coba rekam ulang dengan suara yang lebih jelas.');
      return json(result.data);
    }
    if (url.pathname === '/api/voice') {
      const input = z.object({ text: z.string().trim().min(1).max(6000) }).parse(await readJson(request));
      const response = await env.AI.run('@cf/deepgram/aura-1', {
        text: input.text, speaker: 'asteria', encoding: 'mp3',
      }, { returnRawResponse: true });
      await ensureAIResponse(response);
      return new Response(await response.arrayBuffer(), { headers: { ...headers, 'Content-Type': 'audio/mpeg' } });
    }
    throw new HttpError(404, 'Endpoint tidak ditemukan.');
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    if (error instanceof z.ZodError) return json({ error: 'Data tidak valid. Periksa isi dan panjang jawaban.' }, 400);
    // Never log learner text, audio, credentials, or upstream response bodies.
    console.error('[cloud request failed]', error instanceof Error ? error.name : 'UnknownError');
    return json({ error: 'Layanan cloud gagal memproses permintaan. Periksa ketersediaan dan kuota di dashboard Cloudflare; jawaban tidak dikirim ulang otomatis.' }, 503);
  }
}

export default { fetch: handleCloudRequest };
