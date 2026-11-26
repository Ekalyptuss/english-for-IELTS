import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDownToLine, ArrowRight, ArrowUpRight, AudioLines, BookOpen, Check, CheckCheck,
  ChevronDown, ChevronLeft, CircleHelp, Clock3, Coffee, ExternalLink, Flame,
  Globe2, GraduationCap, Headphones, LayoutDashboard, Leaf, Menu, Mic, Monitor,
  Pause, PenLine, Play, RefreshCw, Send, Settings2, ShieldCheck, Sparkles,
  Square, Target, TrendingUp, Volume2, type LucideIcon,
} from 'lucide-react';
import { exercises, speakingTopics, studyWeeks, writingTasks } from './content.ts';
import { guideCards, sources, type GuideKey } from './guides.ts';
import { exerciseSchema, feedbackSchema, type CoachMode, type Exercise, type Feedback, type Message, type PracticeSkill, type Progress } from './contracts.ts';
import { formatTime, gradeAnswers, learningStats, localDay, wordCount } from './learning.ts';
import { api, errorMessage, statusSchema, useCountdown, useLocalAudio, useProgress, useRecorder, type LocalStatus, type RecordActivity } from './hooks.ts';
import { cloudMode, engineLabel } from './deployment.ts';

type Page = 'home' | 'speaking' | 'practice' | 'plan' | 'visa' | 'progress' | 'settings';
const navigation: { id: Page; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Beranda', icon: LayoutDashboard },
  { id: 'speaking', label: 'Speaking Studio', icon: Mic },
  { id: 'practice', label: 'Latihan IELTS', icon: BookOpen },
  { id: 'plan', label: 'Rencana Belajar', icon: GraduationCap },
  { id: 'visa', label: 'Panduan Visa', icon: Globe2 },
  { id: 'progress', label: 'Progres Saya', icon: TrendingUp },
];
const skillInfo: { id: 'speaking' | 'writing' | PracticeSkill; label: string; description: string; icon: LucideIcon; color: string }[] = [
  { id: 'speaking', label: 'Speaking', description: 'Bicara, koreksi, percaya diri.', icon: Mic, color: 'lilac' },
  { id: 'listening', label: 'Listening', description: 'Tangkap makna, bukan kata saja.', icon: Headphones, color: 'peach' },
  { id: 'reading', label: 'Reading', description: 'Baca cermat, temukan jawabannya.', icon: BookOpen, color: 'blue' },
  { id: 'writing', label: 'Writing', description: 'Ubah ide menjadi tulisan.', icon: PenLine, color: 'pink' },
];

function IconBox({ icon: Icon, color = 'mint' }: { icon: LucideIcon; color?: string }) {
  return <span className={`icon-box ${color}`}><Icon size={21} strokeWidth={1.7} /></span>;
}
function Notice({ children }: { children: ReactNode }) {
  return <div className="notice" role="alert"><CircleHelp size={18} /><div>{children}</div></div>;
}
function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>;
}
function AudioButton({ text, label = 'Dengarkan' }: { text: string; label?: string }) {
  const audio = useLocalAudio();
  return <div className="audio-control"><button className="button secondary small" disabled={audio.loading} onClick={() => audio.playing ? audio.stop() : void audio.speak(text)}>
    {audio.playing ? <Pause size={16} /> : <Volume2 size={16} />}{audio.loading ? 'Menyiapkan suara...' : audio.playing ? 'Hentikan audio' : label}
  </button>{audio.error && <Notice>{audio.error}</Notice>}</div>;
}
function FeedbackCard({ feedback }: { feedback: Feedback }) {
  return <div className="feedback-card">
    <div className="row"><IconBox icon={Sparkles} /><div><strong>Catatan dari Ava</strong><p className="small muted">Feedback latihan, bukan penilaian band resmi.</p></div></div>
    {feedback.correction && <div className="correction"><span className="eyebrow">TRY SAYING IT THIS WAY</span><p>{feedback.correction}</p></div>}
    <p className="pre-wrap">{feedback.explanation}</p>
    <div className="next-step"><Target size={17} /><span>{feedback.nextStep}</span></div>
    <p className="fine-print">AI hanya menilai teks/transkrip. Pelafalan dan kelancaran suara tidak dinilai. Koreksi AI dapat keliru.</p>
  </div>;
}

export function App() {
  const [page, setPage] = useState<Page>('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [practiceSkill, setPracticeSkill] = useState<'writing' | PracticeSkill>('listening');
  const [status, setStatus] = useState<LocalStatus | null>(null);
  const [statusError, setStatusError] = useState('');
  const [checking, setChecking] = useState(false);
  const learning = useProgress();
  const stats = learningStats(learning.progress.activities);
  const refreshStatus = useCallback(async () => {
    setChecking(true);
    setStatusError('');
    try { setStatus(await api('/api/status', statusSchema)); }
    catch (error) { setStatus(null); setStatusError(errorMessage(error)); }
    finally { setChecking(false); }
  }, []);
  useEffect(() => { void refreshStatus(); }, [refreshStatus]);
  useEffect(() => {
    if (!status?.whisper.checking) return;
    const timer = setTimeout(() => void refreshStatus(), 1500);
    return () => clearTimeout(timer);
  }, [status, refreshStatus]);
  const navigate = (next: Page) => { setPage(next); setMobileMenu(false); window.scrollTo({ top: 0 }); };
  const startSkill = (skill: 'speaking' | 'writing' | PracticeSkill) => {
    if (skill === 'speaking') navigate('speaking');
    else { setPracticeSkill(skill); navigate('practice'); }
  };
  return <div className="app-shell">
    {mobileMenu && <button className="mobile-overlay" aria-label="Tutup menu" onClick={() => setMobileMenu(false)} />}
    <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
      <button className="brand" onClick={() => navigate('home')} aria-label="Ekal English Beranda"><span className="brand-mark"><AudioLines size={25} /></span><span>ekal<span className="brand-light">english</span><small>SMALL STEPS. REAL CONFIDENCE.</small></span></button>
      <div className="workspace-label">YOUR LEARNING SPACE</div>
      <nav aria-label="Navigasi utama">{navigation.map(({ id, label, icon: Icon }) => <button className={`nav-item ${page === id ? 'active' : ''}`} key={id} onClick={() => navigate(id)}><Icon size={19} />{label}{id === 'speaking' && <span className="mini-badge">AI</span>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="local-card"><span className="local-icon"><ShieldCheck size={20} /></span><strong>Your space. Your pace.</strong><p>{cloudMode ? 'Teks & suara diproses Cloudflare. Gratis dengan kuota harian.' : 'AI dan suara diproses lokal. Tanpa API berbayar.'}</p><span className="local-pill"><span className={`status-dot ${status?.ai ? '' : 'offline'}`} />{status?.ai ? engineLabel : 'Masuk di Pengaturan'}</span></div>
        <button className={`nav-item ${page === 'settings' ? 'active' : ''}`} onClick={() => navigate('settings')}><Settings2 size={19} />Pengaturan</button>
        <div className="profile"><span className="avatar">E</span><div><strong>My learning journey</strong><small>One day at a time</small></div><Leaf size={18} /></div>
      </div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Buka menu" onClick={() => setMobileMenu(true)}><Menu size={22} /></button><span className="breadcrumb">My workspace <span>/</span> <strong>{navigation.find((item) => item.id === page)?.label ?? 'Pengaturan'}</strong></span></div>
        <div className="topbar-right"><span className="streak"><Flame size={17} />{stats.streak} hari <span className="desktop-text">beruntun</span></span><span className="header-divider" /><button className="target-pill" onClick={() => navigate('settings')}><Target size={16} />Target <strong>{learning.progress.targetBand.toFixed(1)}</strong><ChevronDown size={13} /></button><span className="avatar small-avatar">E</span></div>
      </header>
      <main id="main-content">
        {learning.storageError && <Notice>{learning.storageError}</Notice>}
        {cloudMode && statusError && page !== 'settings' && <Notice>AI membutuhkan kunci akses online. <button className="text-button" onClick={() => navigate('settings')}>Buka Pengaturan</button></Notice>}
        {page === 'home' && <Home progress={learning.progress} startSkill={startSkill} navigate={navigate} />}
        {page === 'speaking' && <Speaking targetBand={learning.progress.targetBand} record={learning.record} status={status} />}
        {page === 'practice' && <Practice selected={practiceSkill} setSelected={setPracticeSkill} record={learning.record} targetBand={learning.progress.targetBand} />}
        {page === 'plan' && <Plan startSkill={startSkill} />}
        {page === 'visa' && <VisaGuide />}
        {page === 'progress' && <ProgressPage progress={learning.progress} startSkill={startSkill} exportProgress={learning.exportProgress} />}
        {page === 'settings' && <Settings progress={learning.progress} setTarget={learning.setTarget} reset={learning.reset} exportProgress={learning.exportProgress} status={status} statusError={statusError} checking={checking} refreshStatus={refreshStatus} />}
      </main>
      <footer className="app-footer"><span>Made for progress, not perfection.</span><span>Latihan independen. Tidak berafiliasi dengan IELTS atau Stimuler.</span></footer>
    </div>
  </div>;
}

function Home({ progress, startSkill, navigate }: { progress: Progress; startSkill: (skill: 'speaking' | 'writing' | PracticeSkill) => void; navigate: (page: Page) => void }) {
  const stats = learningStats(progress.activities);
  const todayActivities = progress.activities.filter((activity) => localDay(new Date(activity.at)) === localDay(new Date()));
  const daily = [
    { skill: 'speaking' as const, title: 'Let\'s talk about your day', meta: 'Speaking ringan', icon: Mic, color: 'lilac' },
    { skill: 'listening' as const, title: 'Listen a little closer', meta: '4 soal listening', icon: Headphones, color: 'peach' },
    { skill: 'writing' as const, title: 'Put your thoughts into words', meta: 'Latihan menulis', icon: PenLine, color: 'pink' },
  ];
  const done = daily.filter((task) => todayActivities.some((activity) => activity.skill === task.skill)).length;
  return <>
    <div className="welcome-row"><div><div className="eyebrow welcome-eyebrow"><span className="sun-symbol">✳</span> A LITTLE BETTER, EVERY DAY</div><h1>Halo, future global citizen<span className="green-dot">.</span></h1><p>Selangkah lebih dekat ke bahasa Inggris yang lebih percaya diri.</p></div><span className="date-label">{new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</span></div>
    <div className="dashboard-layout">
      <div className="dashboard-primary">
        <section className="hero-card">
          <div className="hero-copy"><span className="hero-tag"><span className="status-dot" />YOUR PERSONAL SPEAKING PARTNER</span><h2>Your voice.<br />Your next chapter.</h2><p>Nggak perlu takut salah. Ngobrol dengan Ava,<br className="desktop-text" /> dapatkan koreksi, dan coba lagi.</p><button className="button dark" onClick={() => startSkill('speaking')}><Mic size={18} />Mulai ngobrol<ArrowUpRight size={18} /></button><div className="hero-caption"><ShieldCheck size={14} />{engineLabel} <span />Bisa suara atau teks</div></div>
          <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><span className="orbit-spark spark-one">✦</span><span className="orbit-spark spark-two">✦</span><div className="voice-orb"><div className="voice-bars">{[20, 36, 52, 70, 43, 62, 35, 23].map((height, index) => <span key={index} style={{ height }} />)}</div></div><div className="floating-note note-top"><span className="tiny-avatar">a</span>Hi! How was your day?<span className="note-dot" /></div><div className="floating-note note-bottom"><AudioLines size={20} /><span>A safe space to speak.</span></div><span className="orb-label">MEET AVA, YOUR AI COACH</span></div>
        </section>
        <section className="quick-stats" aria-label="Ringkasan progres">
          <div><span className="stat-icon"><Clock3 size={20} /></span><div><strong>{stats.minutes}<small> menit</small></strong><span>Total waktu latihan</span></div></div>
          <div><span className="stat-icon"><CheckCheck size={20} /></span><div><strong>{stats.sessions}<small> sesi</small></strong><span>Latihan diselesaikan</span></div></div>
          <div><span className="stat-icon"><Target size={20} /></span><div><strong>{progress.targetBand.toFixed(1)}<small> band</small></strong><span>Target, bukan skor tes</span></div></div>
        </section>
        <section className="practice-section"><div className="section-row"><div><h2>Little practice. Big possibilities.</h2><p>Empat keterampilan, satu langkah maju.</p></div><button className="text-button" onClick={() => navigate('practice')}>Semua latihan<ArrowRight size={15} /></button></div>
          <div className="skill-grid">{skillInfo.map(({ id, label, description, icon, color }) => <button className="skill-card" key={id} onClick={() => startSkill(id)}><div className="between"><IconBox icon={icon} color={color} /><ArrowUpRight size={18} /></div><h3>{label}</h3><p>{description}</p><span className="skill-card-foot">{id === 'speaking' ? 'AI conversation' : id === 'writing' ? '6 topik + AI feedback' : '12 soal orisinal'}<ArrowRight size={14} /></span></button>)}</div>
        </section>
        <section className="journey-banner"><span className="journey-icon"><Globe2 size={25} /></span><div><span className="eyebrow">DREAM BIG. PREPARE SMART.</span><h3>Australia atau Jepang, mulai dari informasi yang tepat.</h3><p>Kenali perbedaan IELTS, kebutuhan visa, dan persyaratan bahasa.</p></div><button className="circle-button" aria-label="Buka panduan visa" onClick={() => navigate('visa')}><ArrowUpRight size={21} /></button></section>
      </div>
      <div className="dashboard-secondary">
        <section className="daily-card"><div className="between"><span className="eyebrow">YOUR DAILY DOSE</span><span className="mini-pill">30 menit / hari</span></div><h2>A little effort today.</h2><p>Bangun kebiasaan, bukan tekanan.</p><div className="daily-progress"><div><strong>{done}<span>/3</span></strong><span>aktivitas hari ini</span></div><div className="progress-track"><span style={{ width: `${done / 3 * 100}%` }} /></div></div><div className="daily-list">{daily.map((task, index) => {
          const complete = todayActivities.some((activity) => activity.skill === task.skill);
          return <button className="daily-task" key={task.skill} onClick={() => startSkill(task.skill)}><span className={`task-number ${complete ? 'complete' : ''}`}>{complete ? <Check size={15} /> : `0${index + 1}`}</span><div><strong>{task.title}</strong><small>{task.meta}</small></div><ArrowUpRight size={15} /></button>;
        })}</div><button className="button secondary full" onClick={() => navigate('plan')}>Lihat rencana belajarku<ArrowRight size={16} /></button><div className="daily-bottom"><Leaf size={14} />Consistency is your superpower.</div></section>
        <section className="phrase-card"><div className="between"><span className="eyebrow">POCKET ENGLISH</span><Coffee size={20} /></div><span className="phrase-label">A phrase for today</span><h3>“Get the hang of it”</h3><p>Mulai terbiasa atau memahami<br />cara melakukan sesuatu.</p><blockquote>“Keep practising. You’ll get<br />the hang of it!”</blockquote><AudioButton text="Get the hang of it. Keep practising. You'll get the hang of it!" label="Dengarkan frasa" /></section>
      </div>
    </div>
  </>;
}

function Speaking({ targetBand, record, status }: { targetBand: number; record: RecordActivity; status: LocalStatus | null }) {
  const [mode, setMode] = useState<Exclude<CoachMode, 'writing'>>('conversation');
  const [topicIndex, setTopicIndex] = useState(0);
  const topic = speakingTopics[topicIndex] ?? speakingTopics[0]!;
  const opening = mode === 'part2' ? topic.cue : mode === 'part3' ? `How has ${topic.title.toLowerCase()} changed in society, and what effects has this had?` : topic.question;
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [autoVoice, setAutoVoice] = useState(true);
  const [sessionStarted, setSessionStarted] = useState(Date.now());
  const audio = useLocalAudio();
  const recorder = useRecorder((text) => setDraft((current) => current ? `${current} ${text}` : text));
  const countdown = useCountdown();
  const controller = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => { bottom.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [messages, busy]);
  const resetSession = () => {
    audio.stop(); setMessages([]); setDraft(''); setFeedback(null); setError(''); countdown.reset(); setSessionStarted(Date.now());
  };
  const send = async () => {
    if (!draft.trim() || busy) return;
    audio.stop();
    setBusy(true); setError('');
    const current = new AbortController();
    controller.current = current;
    const next: Message[] = [...(messages.length ? messages : [{ role: 'assistant' as const, content: opening }]), { role: 'user', content: draft.trim() }];
    try {
      const result = await api('/api/coach', feedbackSchema, { mode, topic: topic.title, task: opening, targetBand, messages: next.slice(-16) }, current.signal);
      setMessages([...next, { role: 'assistant', content: result.reply }]);
      setFeedback(result); setDraft('');
      record({ skill: 'speaking', title: `${topic.title} - ${mode}`, seconds: Math.max(1, (Date.now() - sessionStarted) / 1000) });
      setSessionStarted(Date.now());
      if (autoVoice) void audio.speak(result.reply);
    } catch (cause) {
      if (!current.signal.aborted) setError(errorMessage(cause));
    } finally {
      if (!current.signal.aborted) setBusy(false);
    }
  };
  const locked = busy || recorder.recording || recorder.transcribing;
  return <>
    <SectionHeading eyebrow="SPEAKING STUDIO" title="A safe space to find your voice." description={`Ngobrol sungguhan dengan ${engineLabel}. Salah itu bagian dari proses belajar.`} />
    {status && !status.ai && <Notice>{status.aiMessage} Buka Pengaturan untuk memeriksa koneksi.</Notice>}
    <div className="studio-layout"><section className="panel studio-panel">
      <div className="studio-toolbar"><label>Mode latihan<select value={mode} disabled={locked} onChange={(event) => { setMode(event.target.value as Exclude<CoachMode, 'writing'>); resetSession(); }}><option value="conversation">Daily conversation</option><option value="part1">IELTS Speaking Part 1</option><option value="part2">IELTS Speaking Part 2</option><option value="part3">IELTS Speaking Part 3</option></select></label><label>Topik<select value={topicIndex} disabled={locked} onChange={(event) => { setTopicIndex(Number(event.target.value)); resetSession(); }}>{speakingTopics.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}</select></label><button className="icon-button" disabled={locked} onClick={resetSession} aria-label="Mulai ulang percakapan"><RefreshCw size={18} /></button></div>
      <div className="coach-identity"><span className="coach-avatar"><AudioLines size={30} /></span><div><strong>Ava <span className="mini-pill">{cloudMode ? 'CLOUD AI' : 'LOCAL AI'}</span></strong><p>Your patient English partner</p></div><span className={`status-dot ${status?.ai ? '' : 'offline'}`} /></div>
      {mode === 'part2' && <div className="cue-timer"><Clock3 size={17} /><span>{countdown.remaining === null ? 'Long turn: 1 menit persiapan, hingga 2 menit bicara.' : countdown.remaining === 0 ? 'Waktu latihan selesai. Periksa lalu kirim jawabanmu.' : `Sisa waktu: ${formatTime(countdown.remaining)}`}</span><button className="text-button" onClick={() => countdown.start(60)}>Persiapan 1m</button><button className="text-button" onClick={() => countdown.start(120)}>Bicara 2m</button></div>}
      <div className="chat-log" aria-live="polite" aria-label="Percakapan">
        <div className="chat-message assistant"><span className="chat-avatar">a</span><div><small>AVA · PERTANYAAN PEMBUKA</small><p>{opening}</p><button className="text-button" onClick={() => void audio.speak(opening)} disabled={locked || audio.loading}><Volume2 size={14} />Dengarkan</button></div></div>
        {messages.map((message, index) => index === 0 && message.role === 'assistant' ? null : <div key={index} className={`chat-message ${message.role}`}><span className="chat-avatar">{message.role === 'assistant' ? 'a' : 'E'}</span><div><small>{message.role === 'assistant' ? `AVA · ${engineLabel.toUpperCase()}` : 'YOU'}</small><p>{message.content}</p>{message.role === 'assistant' && <button className="text-button" disabled={locked || audio.loading} onClick={() => void audio.speak(message.content)}><Volume2 size={14} />Dengarkan</button>}</div></div>)}
        {busy && <div className="thinking"><span className="loading-dots"><i /><i /><i /></span>{cloudMode ? 'Ava sedang berpikir di Cloudflare...' : 'Ava sedang berpikir di laptopmu. Bisa memerlukan 1-3 menit.'}</div>}
        <div ref={bottom} />
      </div>
      <div className="chat-composer">
        <label htmlFor="answer">Jawabanmu <span>{recorder.recording ? `Merekam ${formatTime(recorder.seconds)} / 02:00` : recorder.transcribing ? `Whisper sedang mentranskripsi ${cloudMode ? 'di Cloudflare' : 'secara lokal'}...` : 'Ketik atau rekam, lalu periksa transkrip sebelum dikirim.'}</span></label>
        <textarea id="answer" placeholder="I usually enjoy... because..." value={draft} maxLength={5000} disabled={locked} onChange={(event) => setDraft(event.target.value)} />
        <div className="composer-actions"><button className={`button ${recorder.recording ? 'recording' : 'secondary'}`} disabled={busy || recorder.transcribing || (!recorder.recording && status?.whisper.ready === false)} onClick={() => { audio.stop(); if (recorder.recording) recorder.stop(); else void recorder.start(); }}>{recorder.recording ? <Square size={16} /> : <Mic size={17} />}{recorder.recording ? 'Selesai merekam' : 'Rekam jawaban'}</button><span className="word-count">{wordCount(draft)} kata</span><button className="button dark" disabled={locked || !draft.trim()} onClick={() => void send()}>Kirim<Send size={16} /></button></div>
        {(audio.loading || audio.playing) && <button className="text-button audio-playing" onClick={audio.stop}><Square size={14} />{audio.loading ? 'Menyiapkan suara... Batalkan' : 'Ava sedang berbicara. Hentikan'}</button>}
        <label className="checkbox-label"><input type="checkbox" checked={autoVoice} onChange={(event) => setAutoVoice(event.target.checked)} />Bacakan balasan Ava secara otomatis</label>
        {[error, recorder.error, audio.error, status?.whisper.ready === false ? status.whisper.message : ''].filter(Boolean).map((message) => <Notice key={message}>{message}</Notice>)}
      </div>
    </section><aside className="studio-side">{feedback ? <FeedbackCard feedback={feedback} /> : <div className="panel coaching-placeholder"><IconBox icon={Sparkles} color="lilac" /><h3>Your words matter.</h3><p>Setelah mengirim jawaban, koreksi grammar, kosakata, dan satu langkah latihan akan muncul di sini.</p><div className="tip-line"><span>01</span>Jawab dengan idemu sendiri.</div><div className="tip-line"><span>02</span>Tambahkan alasan dan contoh.</div><div className="tip-line"><span>03</span>Ulangi versi yang sudah diperbaiki.</div></div>}<div className="privacy-note"><ShieldCheck size={18} /><p>{cloudMode ? 'Teks dan rekaman dikirim ke Cloudflare untuk AI, transkripsi, dan suara. Internet diperlukan; laptop tidak harus menyala. Jangan kirim data sensitif. Maksimal rekaman 120 detik / 3 MB.' : 'Rekaman diproses Whisper di laptop dan file sementara dihapus. Teks dikirim hanya ke Ollama lokal.'} Chat tidak disimpan setelah pindah halaman.</p></div></aside></div>
  </>;
}

function Practice({ selected, setSelected, record, targetBand }: { selected: 'writing' | PracticeSkill; setSelected: (skill: 'writing' | PracticeSkill) => void; record: RecordActivity; targetBand: number }) {
  const [active, setActive] = useState<Exercise | null>(null);
  const [topic, setTopic] = useState('Everyday life in a new city');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const generate = async () => {
    if (selected === 'writing') return;
    setGenerating(true); setError('');
    const current = new AbortController(); controller.current = current;
    try { setActive(await api('/api/exercise', exerciseSchema, { skill: selected, topic }, current.signal)); }
    catch (cause) { if (!current.signal.aborted) setError(errorMessage(cause)); }
    finally { if (!current.signal.aborted) setGenerating(false); }
  };
  return <>
    <SectionHeading eyebrow="PRACTICE, NOT PERFECTION" title="Make room for a little progress." description={`32 soal objektif orisinal, 6 tugas writing, dan soal baru dari ${engineLabel}. Mini-latihan, bukan tes IELTS resmi.`} />
    <div className="tabs" role="tablist" aria-label="Jenis latihan">{(['listening', 'reading', 'writing', 'vocabulary'] as const).map((skill) => <button role="tab" aria-selected={selected === skill} className={selected === skill ? 'selected' : ''} disabled={generating} key={skill} onClick={() => { setSelected(skill); setActive(null); setError(''); }}>{skill[0]?.toUpperCase()}{skill.slice(1)}</button>)}</div>
    {selected === 'writing' ? <Writing record={record} targetBand={targetBand} /> : active ? <Quiz key={active.id} exercise={active} record={record} back={() => setActive(null)} /> : <>
      <div className="exercise-grid">{exercises.filter((exercise) => exercise.skill === selected).map((exercise, index) => <button className="exercise-card panel" key={exercise.id} onClick={() => setActive(exercise)}><div className="between"><IconBox icon={selected === 'listening' ? Headphones : selected === 'reading' ? BookOpen : Sparkles} color={selected === 'listening' ? 'peach' : 'blue'} /><span className="mini-pill">{exercise.level}</span></div><span className="eyebrow">PRACTICE {String(index + 1).padStart(2, '0')}</span><h3>{exercise.title}</h3><p>{exercise.questions.length} soal · Jawaban & pembahasan</p><span className="text-button">Mulai latihan<ArrowRight size={16} /></span></button>)}</div>
      <div className="generate-card panel"><IconBox icon={Sparkles} color="lilac" /><div><h3>A topic that feels like you.</h3><p>Buat empat soal baru dengan {engineLabel}. Soal AI belum diverifikasi pengajar.</p><label htmlFor="generate-topic">Topik soal baru</label><div className="input-action"><input id="generate-topic" maxLength={150} value={topic} disabled={generating} onChange={(event) => setTopic(event.target.value)} /><button className="button dark" disabled={generating || topic.trim().length < 2} onClick={() => void generate()}><Sparkles size={16} />{generating ? 'Membuat soal (hingga 3 menit)...' : 'Buat soal baru'}</button></div>{error && <Notice>{error}</Notice>}</div></div>
    </>}
  </>;
}

function Quiz({ exercise, record, back }: { exercise: Exercise; record: RecordActivity; back: () => void }) {
  const [answers, setAnswers] = useState<number[]>(Array.from({ length: exercise.questions.length }, () => -1));
  const [result, setResult] = useState<number | null>(null);
  const [started] = useState(Date.now());
  const audio = useLocalAudio();
  const answered = answers.filter((answer) => answer >= 0).length;
  const submit = () => {
    const score = gradeAnswers(answers, exercise.questions.map((question) => question.answer));
    setResult(score); audio.stop();
    record({ skill: exercise.skill, title: exercise.title, seconds: (Date.now() - started) / 1000, correct: score, total: exercise.questions.length });
  };
  return <div className="quiz-layout">
    <section className="panel passage-panel"><button className="text-button" onClick={back}><ChevronLeft size={16} />Kembali ke latihan</button><span className="eyebrow">{exercise.skill.toUpperCase()} · {exercise.level}</span><h2>{exercise.title}</h2>
      {exercise.id.startsWith('ai-') && <Notice>Soal dibuat AI, belum diverifikasi. Periksa kembali jika pembahasannya tidak konsisten.</Notice>}
      {exercise.skill === 'listening' && <div className="listening-player"><div className="listening-art"><AudioLines size={48} /></div><h3>Listen for the details.</h3><p>Audio sintetis {cloudMode ? 'Cloudflare' : 'lokal'}. Boleh diputar ulang dalam mode latihan.</p><button className="button dark" disabled={audio.loading} onClick={() => audio.playing ? audio.stop() : void audio.speak(exercise.passage)}>{audio.playing ? <Pause size={17} /> : <Play size={17} />}{audio.loading ? 'Menyiapkan audio...' : audio.playing ? 'Hentikan' : 'Putar audio'}</button>{audio.error && <Notice>{audio.error}</Notice>}</div>}
      {exercise.skill !== 'listening' && <p className="passage">{exercise.passage}</p>}
      {exercise.skill === 'listening' && result !== null && <details open><summary>Transkrip & bahan review</summary><p className="passage">{exercise.passage}</p></details>}
      <div className="fine-print"><ShieldCheck size={15} />Materi orisinal untuk latihan; bukan soal resmi IELTS.</div>
    </section>
    <section className="panel questions-panel"><div className="between"><h3>Your turn.</h3><span className="mini-pill">{answered}/{exercise.questions.length} terjawab</span></div>
      {exercise.questions.map((question, index) => <fieldset className="question" key={index}><legend><span>{String(index + 1).padStart(2, '0')}</span>{question.prompt}</legend>{question.options.map((option, optionIndex) => <label className={`answer-option ${answers[index] === optionIndex ? 'chosen' : ''} ${result !== null && optionIndex === question.answer ? 'correct' : ''} ${result !== null && answers[index] === optionIndex && optionIndex !== question.answer ? 'incorrect' : ''}`} key={option}><input type="radio" name={`question-${index}`} disabled={result !== null} checked={answers[index] === optionIndex} onChange={() => setAnswers((current) => current.map((answer, number) => number === index ? optionIndex : answer))} /><span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>{option}</label>)}{result !== null && <div className="answer-explanation"><strong>{answers[index] === question.answer ? 'Benar.' : `Jawaban: ${String.fromCharCode(65 + question.answer)}.`}</strong> {question.explanation}</div>}</fieldset>)}
      {result === null ? <button className="button dark full" disabled={answered !== exercise.questions.length} onClick={submit}>Periksa jawabanku<CheckCheck size={17} /></button> : <div className="quiz-result"><strong>{result}/{exercise.questions.length} benar</strong><p>Ini skor latihan, bukan band IELTS. Pelajari alasan setiap jawaban.</p><button className="button secondary" onClick={back}>Pilih latihan berikutnya<ArrowRight size={16} /></button></div>}
    </section>
  </div>;
}

function Writing({ record, targetBand }: { record: RecordActivity; targetBand: number }) {
  const [taskId, setTaskId] = useState(writingTasks[0]!.id);
  const task = writingTasks.find((item) => item.id === taskId) ?? writingTasks[0]!;
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const started = useRef(Date.now());
  const lastReviewed = useRef('');
  const controller = useRef<AbortController | null>(null);
  const countdown = useCountdown();
  useEffect(() => () => controller.current?.abort(), []);
  const evaluate = async () => {
    setBusy(true); setError('');
    const current = new AbortController(); controller.current = current;
    try {
      const result = await api('/api/coach', feedbackSchema, { mode: 'writing', topic: task.title, task: `${task.type}. ${task.prompt} Minimum ${task.minWords} words.`, targetBand, messages: [{ role: 'user', content: draft }] }, current.signal);
      setFeedback(result);
      if (lastReviewed.current !== draft) record({ skill: 'writing', title: task.title, seconds: (Date.now() - started.current) / 1000 });
      lastReviewed.current = draft; started.current = Date.now();
    } catch (cause) { if (!current.signal.aborted) setError(errorMessage(cause)); }
    finally { if (!current.signal.aborted) setBusy(false); }
  };
  return <div className="writing-layout"><section className="panel"><label>Pilih tugas writing<select value={taskId} disabled={busy} onChange={(event) => {
    if (draft && !window.confirm('Ganti topik dan hapus draf saat ini?')) return;
    setTaskId(event.target.value); setDraft(''); setFeedback(null); setError(''); countdown.reset(); started.current = Date.now(); lastReviewed.current = '';
  }}>{writingTasks.map((item) => <option key={item.id} value={item.id}>{item.title} ({item.type})</option>)}</select></label><span className="eyebrow writing-type">{task.type}</span><h2>{task.title}</h2><p className="passage pre-wrap">{task.prompt}</p><div className="writing-requirements"><span><PenLine size={15} />Minimal {task.minWords} kata</span><span><Clock3 size={15} />{task.minutes} menit</span></div><button className="button secondary small" onClick={() => countdown.start(task.minutes * 60)}><Clock3 size={16} />{countdown.remaining === null ? 'Mulai timer latihan' : countdown.remaining === 0 ? 'Waktu habis - mulai lagi' : `Sisa ${formatTime(countdown.remaining)} - ulangi`}</button><p className="fine-print">Timer tidak mengirim jawaban otomatis. Draf hanya ada di halaman ini; salin sebelum pindah halaman.</p></section>
    <section className="panel"><div className="between"><h3>Your ideas, in English.</h3><span className={`mini-pill ${wordCount(draft) >= task.minWords ? 'mint' : ''}`}>{wordCount(draft)} / {task.minWords} kata</span></div><label htmlFor="essay" className="sr-only">Jawaban writing</label><textarea className="essay-input" id="essay" value={draft} disabled={busy} maxLength={6000} placeholder="Start writing here. One clear idea at a time..." onChange={(event) => setDraft(event.target.value)} /><p className="fine-print">{wordCount(draft) < task.minWords ? 'Draf masih di bawah panjang tugas IELTS. Anda tetap bisa meminta feedback untuk latihan.' : 'Periksa apakah jawaban mencakup seluruh instruksi tugas.'}</p><button className="button dark full" disabled={busy || !draft.trim()} onClick={() => void evaluate()}><Sparkles size={17} />{busy ? 'AI membaca tulisanmu (hingga 3 menit)...' : 'Minta feedback dari Ava'}</button>{error && <Notice>{error}</Notice>}{feedback && <><div className="writing-summary"><strong>Task review</strong><p>{feedback.reply}</p></div><FeedbackCard feedback={feedback} /></>}</section>
  </div>;
}

function Plan({ startSkill }: { startSkill: (skill: 'speaking' | 'writing' | PracticeSkill) => void }) {
  return <><SectionHeading eyebrow="YOUR NEXT CHAPTER" title="Small habits. Lasting confidence." description="Rencana empat minggu yang bisa diulang sesuai kebutuhan. Bukan janji fasih atau band tertentu dalam 30 hari." /><div className="plan-intro panel"><IconBox icon={Leaf} /><div><h3>30 menit yang berarti.</h3><p>10 menit mendengar, 10 menit berbicara, 10 menit membaca/menulis. Review kesalahan lebih berharga daripada sekadar menambah jumlah soal.</p></div><button className="button dark" onClick={() => startSkill('speaking')}>Mulai hari ini<ArrowRight size={16} /></button></div><div className="plan-grid">{studyWeeks.map((week, index) => <section className="panel week-card" key={week.title}><span className="week-number">0{index + 1}</span><span className="eyebrow">{week.subtitle}</span><h2>{week.title}</h2><ul>{week.activities.map((activity) => <li key={activity}><Check size={17} />{activity}</li>)}</ul><button className="text-button" onClick={() => startSkill((['vocabulary', 'reading', 'writing', 'speaking'] as const)[index] ?? 'speaking')}>Buka latihan<ArrowRight size={16} /></button></section>)}</div><Notice>Gunakan umpan balik AI sebagai bantuan. Untuk menilai pronunciation dan kesiapan band secara utuh, minta evaluasi pengajar atau examiner yang kompeten.</Notice></>;
}

function VisaGuide() {
  const [selected, setSelected] = useState<GuideKey>('australia');
  return <><SectionHeading eyebrow="PREPARE SMART" title="A clearer path to your next chapter." description="Panduan awal IELTS, Australia, dan Jepang dari sumber resmi. Ditinjau 27 November 2026; kebijakan dapat berubah." /><Notice>Informasi umum, bukan nasihat imigrasi atau keputusan kelayakan visa. Cek halaman resmi subclass/program yang Anda tuju sebelum membayar tes atau mengajukan visa.</Notice><div className="tabs" role="tablist" aria-label="Panduan negara">{([{ id: 'ielts', label: 'IELTS essentials' }, { id: 'australia', label: 'Australia' }, { id: 'japan', label: 'Jepang' }] as const).map((tab) => <button key={tab.id} role="tab" aria-selected={selected === tab.id} className={selected === tab.id ? 'selected' : ''} onClick={() => setSelected(tab.id)}>{tab.label}</button>)}</div>
    <div className={`guide-banner ${selected}`}><span className="guide-country">{selected === 'australia' ? 'AU' : selected === 'japan' ? 'JP' : 'EN'}</span><div><span className="eyebrow">{selected === 'australia' ? 'A WORLD OF OPPORTUNITIES' : selected === 'japan' ? 'DIFFERENT PATH. DIFFERENT REQUIREMENTS.' : 'KNOW YOUR TEST'}</span><h2>{selected === 'australia' ? 'Your Australian chapter starts with clarity.' : selected === 'japan' ? 'Ke Jepang? Kenali dulu jalur dan bahasanya.' : 'The right preparation starts here.'}</h2><p>{selected === 'australia' ? 'Skor per komponen, jenis tes, dan subclass visa sama-sama penting.' : selected === 'japan' ? 'IELTS bukan persyaratan umum untuk seluruh jalur Jepang.' : 'Academic, General Training, format, penilaian, dan pendaftaran.'}</p></div></div>
    <div className="guide-grid">{guideCards[selected].map((card, index) => <article className="panel guide-card" key={card.title}><span className="eyebrow">0{index + 1} / WHAT TO KNOW</span><h3>{card.title}</h3><p>{card.text}</p><a href={sources[card.source].url} target="_blank" rel="noreferrer">{sources[card.source].label}<ExternalLink size={14} /></a></article>)}</div>
    <section className="panel source-list"><h3>Your official-source checklist</h3><p>Periksa jenis visa/program, tes yang diterima, minimum tiap komponen, masa berlaku, pengecualian, OSR, dan biaya pusat tes. Ringkasan ini tidak diperbarui otomatis.</p><div>{Object.values(sources).map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}>{source.label}<ExternalLink size={13} /></a>)}</div></section>
  </>;
}

function ProgressPage({ progress, startSkill, exportProgress }: { progress: Progress; startSkill: (skill: 'speaking' | 'writing' | PracticeSkill) => void; exportProgress: () => void }) {
  const stats = learningStats(progress.activities);
  const days = Array.from({ length: 7 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - 6 + index); return date; });
  const counts = days.map((date) => progress.activities.filter((activity) => localDay(new Date(activity.at)) === localDay(date)).length);
  const max = Math.max(1, ...counts);
  return <><SectionHeading eyebrow="LOOK HOW FAR YOU'RE GOING" title="Every little effort counts." description="Progres dari aktivitas yang benar-benar diselesaikan, tersimpan di browser ini. Bukan estimasi band IELTS." /><div className="progress-metrics">{[{ label: 'Sesi selesai', value: stats.sessions, icon: CheckCheck }, { label: 'Menit latihan', value: stats.minutes, icon: Clock3 }, { label: 'Hari beruntun', value: stats.streak, icon: Flame }].map(({ label, value, icon }) => <section className="panel metric-card" key={label}><IconBox icon={icon} /><strong>{value}</strong><span>{label}</span></section>)}</div><div className="progress-layout"><section className="panel"><h3>A little, every day.</h3><p className="muted">Sesi selesai dalam 7 hari terakhir</p><div className="bar-chart">{days.map((date, index) => <div className="chart-column" key={date.toISOString()}><span>{counts[index]}</span><div className="chart-bar-space"><div className="chart-bar" style={{ height: `${(counts[index] ?? 0) / max * 100}%` }} /></div><small>{new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date)}</small></div>)}</div></section><section className="panel"><div className="between"><h3>Your practice history</h3><button className="icon-button" onClick={exportProgress} aria-label="Ekspor progres"><ArrowDownToLine size={18} /></button></div>{progress.activities.length === 0 ? <div className="empty-state"><IconBox icon={Leaf} /><h3>Your story starts here.</h3><p>Belum ada sesi selesai. Mulai dengan satu jawaban, bukan jawaban sempurna.</p><button className="button dark" onClick={() => startSkill('speaking')}>Mulai latihan<ArrowRight size={16} /></button></div> : <div className="history-list">{progress.activities.slice(0, 20).map((activity) => <div className="history-item" key={activity.id}><span className="history-check"><Check size={16} /></span><div><strong>{activity.title}</strong><small>{activity.skill} · {new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(activity.at))}</small></div>{activity.total && <span className="mini-pill">{activity.correct}/{activity.total}</span>}</div>)}</div>}</section></div></>;
}

function Settings({ progress, setTarget, reset, exportProgress, status, statusError, checking, refreshStatus }: { progress: Progress; setTarget: (target: number) => void; reset: () => void; exportProgress: () => void; status: LocalStatus | null; statusError: string; checking: boolean; refreshStatus: () => Promise<void> }) {
  const [key, setKey] = useState('');
  const [keyMessage, setKeyMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  return <><SectionHeading eyebrow="MAKE IT YOURS" title="Your space. Your settings." description={cloudMode ? 'Teks dan audio diproses di Cloudflare. Perlu internet, tidak perlu laptop menyala atau Tailscale.' : 'Tidak ada akun cloud atau API key berbayar. Model dan pemrosesan suara berjalan di laptop.'} /><div className="settings-grid"><section className="panel"><IconBox icon={Target} /><h3>Set your learning intention.</h3><p>Target ini mengarahkan latihan AI, bukan hasil asesmen atau syarat visa otomatis.</p><label>Target band latihan<select value={progress.targetBand} onChange={(event) => setTarget(Number(event.target.value))}>{Array.from({ length: 11 }, (_, index) => 4 + index * 0.5).map((band) => <option key={band} value={band}>{band.toFixed(1)}</option>)}</select></label><div className="settings-divider" /><h3>Your progress stays with you.</h3><p>Riwayat tersimpan di localStorage browser ini (maksimal 1.000 aktivitas), tidak sinkron antarperangkat. Mode privat atau pembersihan browser dapat menghapusnya.</p><button className="button secondary" onClick={exportProgress}><ArrowDownToLine size={16} />Ekspor progres JSON</button><div className="reset-area">{confirmReset ? <><p>Hapus seluruh progres dan kembalikan target ke 7.0? Tindakan ini tidak dapat dibatalkan.</p><button className="button danger" onClick={() => { reset(); setConfirmReset(false); }}>Ya, hapus progres</button><button className="button secondary" onClick={() => setConfirmReset(false)}>Batal</button></> : <button className="text-button danger-text" onClick={() => setConfirmReset(true)}>Reset progres</button>}</div></section>
    <section className="panel"><div className="between"><IconBox icon={Monitor} color="blue" /><button className="button secondary small" disabled={checking} onClick={() => void refreshStatus()}><RefreshCw size={15} />{checking ? 'Memeriksa...' : 'Periksa koneksi'}</button></div><h3>{cloudMode ? 'Your online learning engine.' : 'Your local learning engine.'}</h3><div className="service-row"><span><strong>Conversation AI</strong><small>{status?.model ?? engineLabel}</small></span><span className={`service-badge ${status?.ai ? 'ready' : ''}`}>{status?.ai ? (cloudMode ? 'Terhubung' : 'Siap') : 'Belum siap'}</span></div><div className="service-row"><span><strong>Speech to text</strong><small>{cloudMode ? 'Whisper · Cloudflare' : 'Whisper · CPU · offline'}</small></span><span className={`service-badge ${status?.whisper.ready ? 'ready' : ''}`}>{status?.whisper.ready ? (cloudMode ? 'Terkonfigurasi' : 'Siap') : 'Belum siap'}</span></div><div className="service-row"><span><strong>English voice</strong><small>{cloudMode ? 'Aura · Cloudflare' : 'Windows Speech · lokal'}</small></span><span className={`service-badge ${status?.voice ? 'ready' : ''}`}>{status?.voice ? (cloudMode ? 'Terkonfigurasi' : 'Windows tersedia') : 'Tidak tersedia'}</span></div>{statusError && <Notice>{statusError}</Notice>}{status && (!status.ai || cloudMode) && <Notice>{status.aiMessage}</Notice>}{status && !status.whisper.ready && <Notice>{status.whisper.message}</Notice>}
      {cloudMode ? <div className="setup-details"><h3>Gratis, dengan batas pemakaian</h3><p>Workers AI Free menyediakan 10.000 Neurons per hari untuk akun, dibagi antara percakapan, transkripsi, dan suara. Bukan 10.000 percakapan. Reset pukul 00:00 UTC (07:00 WIB).</p><p>Jika kuota habis, AI berhenti sementara. Tidak ada upgrade otomatis. Tetap gunakan paket Workers Free. Soal bawaan masih bisa dibaca; audio memerlukan AI.</p><p>Aplikasi tidak menyimpan rekaman atau chat di database cloud; permintaan tetap diproses penyedia Cloudflare. Jangan masukkan data sensitif. Sisa kuota diperiksa di dashboard pemilik akun, bukan diperkirakan aplikasi.</p></div> : <details className="setup-details"><summary>Petunjuk menjalankan mesin lokal</summary><ol><li>Buka Ollama. Model bawaan aplikasi: <code>qwen2.5:3b</code>.</li><li>Jika model belum ada: <code>ollama pull qwen2.5:3b</code> (mengunduh model).</li><li>Periksa suara: <code>npm run check:voice</code>. Jika dependensi hilang, instal requirements Python proyek.</li><li>Jika cache model Whisper belum ada, jalankan <code>npm run setup:voice</code> untuk unduhan awal.</li><li>Pastikan English voice terpasang di Windows. Setelah menyiapkan Whisper, restart server.</li></ol><p>Setelah model tersedia, percakapan dan suara tidak membutuhkan internet. Tautan sumber visa tetap membutuhkan internet.</p></details>}
      <details className="setup-details" open={cloudMode || Boolean(statusError)}><summary>{cloudMode ? 'Masuk dengan kunci akses online' : 'Akses dari iPhone / HP'}</summary>
        {cloudMode ? <><p>Buka tautan HTTPS aplikasi di Safari, masukkan kunci akses online, lalu tekan Hubungkan. Kunci ini berbeda dari kunci lokal dan password Cloudflare. Jangan bagikan kunci atau memasukkannya ke URL/chat.</p><p>Izinkan mikrofon saat mulai merekam. Di iPhone, bila suara otomatis diblokir, tekan Dengarkan. Opsional: Bagikan &gt; Tambahkan ke Layar Utama.</p></> : <><p>Untuk akses dari luar rumah, aktifkan Tailscale di iPhone dan laptop pada jaringan privat yang sama. Buka alamat HTTPS Tailscale laptop di Safari, lalu masukkan kunci akses di bawah. Jangan gunakan alamat 127.0.0.1 di HP atau membuka port ke internet.</p><p>Laptop, aplikasi, dan Ollama harus menyala; laptop tidak boleh sleep. Kunci ada pada LOCAL_ACCESS_KEY dalam konfigurasi .env di laptop. Jangan bagikan kunci atau kirim ke chat. Browser laptop juga memerlukan kunci bila akses privat diaktifkan.</p></>}
        <label>{cloudMode ? 'Kunci akses online (bukan password Cloudflare)' : 'Kunci akses privat (bukan API key)'}<input type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} value={key} onChange={(event) => setKey(event.target.value.trim())} /></label>
        <button className="button secondary small" disabled={key.length < (cloudMode ? 32 : 24)} onClick={() => { try { sessionStorage.setItem('ekal-local-key', key); setKey(''); setKeyMessage('Kunci disimpan di sesi browser ini. Periksa status koneksi di atas.'); void refreshStatus(); } catch (error) { setKeyMessage(`Gagal menyimpan kunci: ${errorMessage(error)}`); } }}>Hubungkan</button>{keyMessage && <p role="status">{keyMessage}</p>}<p className="fine-print">Progres tetap terpisah per browser/perangkat. Kunci disimpan selama sesi browser ini saja.</p></details>
    </section></div></>;
}
