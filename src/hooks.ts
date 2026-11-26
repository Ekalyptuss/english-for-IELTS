import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { emptyProgress, parseProgress } from './learning.ts';
import type { Activity, Progress } from './contracts.ts';

export const statusSchema = z.object({
  ai: z.boolean(), model: z.string(), aiMessage: z.string(),
  whisper: z.object({ ready: z.boolean(), checking: z.boolean(), message: z.string() }), voice: z.boolean(),
});
export type LocalStatus = z.infer<typeof statusSchema>;
const storageKey = 'ekal-english-progress-v1';

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak dikenal.';
}

export function authHeaders(): Record<string, string> {
  const key = sessionStorage.getItem('ekal-local-key');
  return key ? { 'X-Local-Key': key } : {};
}

export async function checkedFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const response = await fetch(path, { ...options, headers: { ...authHeaders(), ...options.headers } });
  if (!response.ok) {
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error(`Layanan tidak tersedia (HTTP ${response.status}). Periksa koneksi atau kuota layanan.`);
    }
    const parsed = z.object({ error: z.string() }).safeParse(await response.json());
    throw new Error(parsed.success ? parsed.data.error : `Permintaan gagal (HTTP ${response.status}).`);
  }
  return response;
}

export async function api<T>(path: string, schema: z.ZodType<T>, data?: unknown, signal?: AbortSignal): Promise<T> {
  const options: RequestInit = { signal: signal ?? AbortSignal.timeout(200_000) };
  if (data !== undefined) {
    options.method = 'POST';
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(data);
  }
  const response = await checkedFetch(path, options);
  const result = schema.safeParse(await response.json());
  if (!result.success) throw new Error('Format respons server tidak sesuai. Periksa terminal aplikasi.');
  return result.data;
}

export function useProgress() {
  const [initial] = useState(() => {
    try { return { value: parseProgress(localStorage.getItem(storageKey)), error: '', writable: true }; }
    catch (error) { return { value: emptyProgress(), error: `Progres lama tidak bisa dibaca: ${errorMessage(error)}. Data lama tidak ditimpa; ekspor lalu reset di Pengaturan.`, writable: false }; }
  });
  const [progress, setProgress] = useState(initial.value);
  const progressRef = useRef(progress);
  const writable = useRef(initial.writable);
  const [storageError, setStorageError] = useState(initial.error);
  const persist = useCallback((next: Progress) => {
    progressRef.current = next;
    setProgress(next);
    if (!writable.current) return;
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setStorageError(''); }
    catch (error) { setStorageError(`Progres hanya ada di memori dan belum tersimpan: ${errorMessage(error)}. Ekspor sebelum menutup halaman.`); }
  }, []);
  const record = useCallback((activity: Omit<Activity, 'id' | 'at'>) => {
    const next = progressRef.current;
    persist({ ...next, activities: [{ ...activity, id: crypto.randomUUID(), at: new Date().toISOString() }, ...next.activities].slice(0, 1000) });
  }, [persist]);
  const setTarget = (targetBand: number) => persist({ ...progressRef.current, targetBand });
  const reset = () => { writable.current = true; persist(emptyProgress()); };
  const exportProgress = () => {
    try {
      const raw = !writable.current ? localStorage.getItem(storageKey) : JSON.stringify(progressRef.current, null, 2);
      if (raw === null) throw new Error('Tidak ada data untuk diekspor.');
      const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `ekal-progress-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setStorageError(`Ekspor gagal: ${errorMessage(error)}`); }
  };
  return { progress, record, setTarget, reset, exportProgress, storageError };
}
export type RecordActivity = ReturnType<typeof useProgress>['record'];

export function useLocalAudio() {
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const dispose = useCallback(() => {
    controller.current?.abort();
    audio.current?.pause();
    if (url.current) URL.revokeObjectURL(url.current);
    audio.current = null;
    url.current = null;
  }, []);
  useEffect(() => dispose, [dispose]);
  const stop = () => { dispose(); setLoading(false); setPlaying(false); };
  const speak = async (text: string) => {
    dispose();
    const current = new AbortController();
    controller.current = current;
    setError('');
    setLoading(true);
    setPlaying(false);
    try {
      const response = await checkedFetch('/api/voice', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }), signal: current.signal,
      });
      const blob = await response.blob();
      if (current.signal.aborted) return;
      url.current = URL.createObjectURL(blob);
      const player = new Audio(url.current);
      audio.current = player;
      player.onended = () => { dispose(); setPlaying(false); };
      player.onerror = () => { dispose(); setPlaying(false); setError('Audio tidak bisa diputar. Periksa perangkat suara.'); };
      await player.play();
      if (!current.signal.aborted) setPlaying(true);
    } catch (cause) {
      if (!current.signal.aborted) {
        dispose();
        setError(`Suara belum bisa diputar: ${errorMessage(cause)}. Klik tombol dengarkan untuk mencoba lagi.`);
      }
    } finally {
      if (controller.current === current) setLoading(false);
    }
  };
  return { speak, stop, playing, loading, error };
}

export function useRecorder(onTranscript: (text: string) => void) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');
  const media = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const active = useRef(true);
  const controller = useRef<AbortController | null>(null);
  const release = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    stream.current?.getTracks().forEach((track) => track.stop());
  }, []);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      controller.current?.abort();
      if (media.current?.state === 'recording') media.current.stop();
      release();
    };
  }, [release]);
  const stop = () => { if (media.current?.state === 'recording') media.current.stop(); };
  const start = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Mikrofon memerlukan browser yang mendukung, serta localhost atau HTTPS. Anda tetap dapat mengetik jawaban.');
      return;
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) { release(); return; }
      const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((type) => MediaRecorder.isTypeSupported(type));
      if (!mimeType) throw new Error('Format perekaman browser tidak didukung. Gunakan Chrome atau Edge terbaru.');
      const recorder = new MediaRecorder(stream.current, { mimeType, audioBitsPerSecond: 96_000 });
      media.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => { release(); setRecording(false); setError('Perekaman gagal. Periksa izin mikrofon, lalu coba lagi.'); };
      recorder.onstop = async () => {
        release();
        if (!active.current) return;
        setRecording(false);
        setTranscribing(true);
        const current = new AbortController();
        controller.current = current;
        try {
          const response = await checkedFetch('/api/transcribe', {
            method: 'POST', headers: { 'Content-Type': mimeType },
            body: new Blob(chunks, { type: mimeType }), signal: current.signal,
          });
          const result = z.object({ text: z.string().min(1) }).parse(await response.json());
          if (active.current) onTranscript(result.text);
        } catch (cause) {
          if (active.current) setError(`Transkripsi gagal: ${errorMessage(cause)}`);
        } finally {
          if (active.current) setTranscribing(false);
        }
      };
      recorder.start();
      setRecording(true);
      setSeconds(0);
      const started = Date.now();
      timer.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - started) / 1000);
        setSeconds(elapsed);
        if (elapsed >= 120) recorder.stop();
      }, 250);
    } catch (cause) {
      release();
      setError(`Tidak dapat membuka mikrofon: ${errorMessage(cause)}. Anda dapat mengetik jawaban.`);
    }
  };
  return { start, stop, recording, transcribing, seconds, error };
}

export function useCountdown() {
  const [remaining, setRemaining] = useState<number | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) setDeadline(null);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [deadline]);
  return {
    remaining,
    start: (seconds: number) => { setRemaining(seconds); setDeadline(Date.now() + seconds * 1000); },
    reset: () => { setDeadline(null); setRemaining(null); },
  };
}
