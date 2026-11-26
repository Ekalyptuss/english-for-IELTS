import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, stat, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { resolve, extname, sep, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir, networkInterfaces } from 'node:os';
import { spawn } from 'node:child_process';
import { timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { coachRequestSchema, generateSchema } from './contracts.ts';
import { pythonCommand } from './python.ts';
import { coach, generateExercise, HttpError } from './tutor.ts';
import { isAllowedOrigin, parsePrivateOrigin, requiresAccessKey } from './access.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 4173);
const model = process.env.OLLAMA_MODEL ?? 'qwen2.5:3b';
const ollama = new URL(process.env.OLLAMA_URL ?? 'http://127.0.0.1:11434');
const isLocal = ['127.0.0.1', 'localhost', '::1'].includes(host);
const accessKey = process.env.LOCAL_ACCESS_KEY ?? '';
const privateOrigin = parsePrivateOrigin(process.env.PRIVATE_ORIGIN);
const keyRequired = requiresAccessKey(isLocal, privateOrigin);
if (!['127.0.0.1', 'localhost', '[::1]'].includes(ollama.hostname) || ollama.protocol !== 'http:') {
  throw new Error('OLLAMA_URL harus memakai HTTP loopback lokal. Layanan cloud tidak diizinkan.');
}
if (keyRequired && accessKey.length < 24) {
  throw new Error('Akses privat/LAN membutuhkan LOCAL_ACCESS_KEY acak minimal 24 karakter.');
}
if (privateOrigin && !isLocal) {
  throw new Error('PRIVATE_ORIGIN membutuhkan HOST loopback; jangan buka listener ke jaringan publik.');
}
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('PORT tidak valid.');
const allowedHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
if (privateOrigin) allowedHosts.add(new URL(privateOrigin).hostname);
if (!isLocal) {
  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses ?? []) allowedHosts.add(address.family === 'IPv6' ? `[${address.address}]` : address.address);
  }
}

function json(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

async function body(request: IncomingMessage, limit = 80_000): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    length += buffer.length;
    if (length > limit) throw new HttpError(413, 'Ukuran permintaan terlalu besar.');
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

async function jsonBody(request: IncomingMessage): Promise<unknown> {
  if (!request.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'Gunakan application/json.');
  try {
    return JSON.parse((await body(request)).toString('utf8'));
  } catch (error) {
    if (error instanceof SyntaxError) throw new HttpError(400, 'JSON tidak valid.');
    throw error;
  }
}

function subprocess(command: string, args: string[], input = '', timeout = 90_000): Promise<Buffer> {
  return new Promise((resolveOutput, reject) => {
    const child = spawn(command, args, {
      cwd: root, windowsHide: true,
      env: { ...process.env, HF_HUB_OFFLINE: '1', PYTHONIOENCODING: 'utf-8' },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const chunks: Buffer[] = [];
    let stderr = '';
    let size = 0;
    let stopped = false;
    const timer = setTimeout(() => {
      stopped = true;
      child.kill();
      reject(new HttpError(504, 'Pemrosesan suara melewati batas waktu. Coba rekaman lebih pendek.'));
    }, timeout);
    child.stdout.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 24_000_000) {
        stopped = true;
        child.kill();
        reject(new HttpError(413, 'Audio keluaran terlalu besar.'));
      } else chunks.push(chunk);
    });
    child.stderr.on('data', (chunk: Buffer) => { stderr = (stderr + chunk.toString()).slice(-6000); });
    child.on('error', (error) => { clearTimeout(timer); reject(error); });
    child.stdin.on('error', (error) => { clearTimeout(timer); reject(error); });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (stopped) return;
      if (code !== 0) {
        console.error('[voice process]', stderr);
        reject(new HttpError(503, 'Mesin suara lokal gagal. Periksa Python, model Whisper, atau suara English Windows; detail ada di terminal.'));
      } else resolveOutput(Buffer.concat(chunks));
    });
    child.stdin.end(input);
  });
}

let aiBusy = false;
let voiceBusy = false;
async function askModel<T>(messages: { role: string; content: string }[], schema: z.ZodType<T>, tokens = 750, timeoutMs = 180_000): Promise<T> {
  if (aiBusy) throw new HttpError(429, 'AI sedang menyelesaikan permintaan lain. Tunggu sebentar lalu coba lagi.');
  aiBusy = true;
  try {
    const response = await fetch(new URL('/api/chat', ollama), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model, messages, stream: false, format: z.toJSONSchema(schema),
        keep_alive: '5m',
        options: { temperature: 0.15, num_predict: tokens, num_ctx: 4096 },
      }),
    });
    if (!response.ok) throw new HttpError(503, `Ollama tidak siap (HTTP ${response.status}). Pastikan model ${model} tersedia.`);
    const payload = z.object({ message: z.object({ content: z.string() }) }).parse(await response.json());
    let parsed: unknown;
    try { parsed = JSON.parse(payload.message.content); } catch {
      throw new HttpError(502, 'AI menghasilkan jawaban terpotong/tidak valid. Coba jawaban yang lebih singkat.');
    }
    const result = schema.safeParse(parsed);
    if (!result.success) throw new HttpError(502, 'Format jawaban AI tidak valid. Silakan coba lagi; jawaban Anda tetap tersimpan di layar.');
    return result.data;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error('[ollama]', error instanceof Error ? error.message : error);
    throw new HttpError(503, 'AI lokal belum merespons. Pastikan Ollama berjalan; permintaan dibatasi 3 menit.');
  } finally {
    aiBusy = false;
  }
}

let whisperState = { ready: false, checking: true, message: 'Memeriksa model suara lokal...' };
void subprocess(pythonCommand, ['scripts\\transcribe.py', '--check'])
  .then(() => { whisperState = { ready: true, checking: false, message: 'Whisper lokal siap' }; })
  .catch((error: unknown) => {
    console.error('[whisper startup]', error);
    whisperState = { ready: false, checking: false, message: 'Whisper belum siap. Jalankan npm run check:voice; lihat petunjuk pengaturan.' };
  });

async function api(request: IncomingMessage, response: ServerResponse, path: string) {
  if (keyRequired) {
    const supplied = Buffer.from(request.headers['x-local-key']?.toString() ?? '');
    const expected = Buffer.from(accessKey);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      throw new HttpError(401, 'Masukkan kunci akses pada Pengaturan > Akses dari iPhone / HP.');
    }
  }
  if (request.method === 'GET' && path === '/api/status') {
    let ai = false;
    let aiMessage = 'Ollama belum aktif. Jalankan Ollama lalu periksa lagi.';
    try {
      const result = await fetch(new URL('/api/tags', ollama), { signal: AbortSignal.timeout(4000) });
      if (!result.ok) throw new Error(`Ollama HTTP ${result.status}`);
      const tags = z.object({ models: z.array(z.object({ name: z.string() })) }).parse(await result.json());
      ai = tags.models.some((item) => item.name === model);
      aiMessage = ai ? 'AI lokal siap' : `Model ${model} belum tersedia. Unduh melalui Ollama terlebih dahulu.`;
    } catch (error) {
      console.error('[status]', error instanceof Error ? error.message : error);
    }
    return json(response, 200, { ai, model, aiMessage, whisper: whisperState, voice: process.platform === 'win32' });
  }
  if (request.method !== 'POST') throw new HttpError(404, 'Endpoint tidak ditemukan.');
  if (path === '/api/coach') {
    const input = coachRequestSchema.parse(await jsonBody(request));
    return json(response, 200, await coach(input, askModel));
  }
  if (path === '/api/exercise') {
    const input = generateSchema.parse(await jsonBody(request));
    return json(response, 200, await generateExercise(input, askModel));
  }
  if (path === '/api/transcribe') {
    if (voiceBusy) throw new HttpError(429, 'Transkripsi sedang berjalan. Tunggu sebentar.');
    if (!whisperState.ready) throw new HttpError(503, whisperState.message);
    const type = request.headers['content-type'] ?? '';
    const allowed = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/wav', 'audio/x-wav'];
    const index = allowed.findIndex((mime) => type.startsWith(mime));
    if (index === -1) throw new HttpError(415, 'Format rekaman tidak didukung.');
    const audio = await body(request, 12_000_000);
    if (audio.length < 100) throw new HttpError(400, 'Rekaman kosong atau terlalu pendek.');
    voiceBusy = true;
    let directory: string | undefined;
    try {
      directory = await mkdtemp(join(tmpdir(), 'ekal-voice-'));
      const audioPath = join(directory, `recording.${['webm', 'ogg', 'mp4', 'wav', 'wav'][index]}`);
      await writeFile(audioPath, audio);
      const output = await subprocess(pythonCommand, ['scripts\\transcribe.py', '--audio', audioPath]);
      const result = z.object({ text: z.string().min(1).max(6000) }).parse(JSON.parse(output.toString()));
      return json(response, 200, result);
    } finally {
      voiceBusy = false;
      if (directory) await rm(directory, { recursive: true, force: true });
    }
  }
  if (path === '/api/voice') {
    if (process.platform !== 'win32') throw new HttpError(503, 'Suara lokal ini memerlukan Windows English voice.');
    const input = z.object({ text: z.string().trim().min(1).max(6000) }).parse(await jsonBody(request));
    const audio = await subprocess('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', await readFile(join(root, 'scripts', 'speak.ps1'), 'utf8')], JSON.stringify(input));
    response.writeHead(200, { 'Content-Type': 'audio/wav', 'Content-Length': audio.length });
    response.end(audio);
    return;
  }
  throw new HttpError(404, 'Endpoint tidak ditemukan.');
}

const dev = process.argv.includes('--dev');
const vite = dev ? await (await import('vite')).createServer({
  server: { middlewareMode: true, hmr: false }, appType: 'spa',
}) : null;
const mimeTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
};
const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Permissions-Policy', 'microphone=(self)');
  try {
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
    if (!allowedHosts.has(url.hostname)) throw new HttpError(403, 'Host tidak diizinkan.');
    const origin = request.headers.origin;
    if (!isAllowedOrigin(url, origin, privateOrigin)) throw new HttpError(403, 'Permintaan lintas origin ditolak.');
    if (request.headers['sec-fetch-site'] === 'cross-site') throw new HttpError(403, 'Permintaan lintas situs ditolak.');
    if (url.pathname.startsWith('/api/')) return await api(request, response, url.pathname);
    if (vite) return vite.middlewares(request, response);
    if (request.method !== 'GET' && request.method !== 'HEAD') throw new HttpError(405, 'Metode tidak diizinkan.');
    const base = resolve(root, 'dist');
    let target = resolve(base, '.' + decodeURIComponent(url.pathname));
    if (target !== base && !target.startsWith(base + sep)) throw new HttpError(403, 'Path tidak diizinkan.');
    try {
      if (!(await stat(target)).isFile()) target = join(base, 'index.html');
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
        if (extname(url.pathname)) throw new HttpError(404, 'File tidak ditemukan.');
        target = join(base, 'index.html');
      } else throw error;
    }
    const content = await readFile(target);
    response.writeHead(200, { 'Content-Type': mimeTypes[extname(target)] ?? 'application/octet-stream' });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    if (response.headersSent) { response.destroy(); return; }
    if (error instanceof z.ZodError) return json(response, 400, { error: 'Data tidak valid. Periksa kelengkapan dan panjang jawaban.' });
    if (error instanceof HttpError) return json(response, error.status, { error: error.message });
    console.error('[server]', error);
    json(response, 500, { error: 'Terjadi kesalahan lokal. Lihat terminal aplikasi untuk detail.' });
  }
});
server.requestTimeout = 200_000;
server.on('error', (error) => { console.error('[startup]', error); process.exitCode = 1; });
server.listen(port, host, () => console.log(`Ekal English: http://${host}:${port} (${dev ? 'development' : 'production'})`));
