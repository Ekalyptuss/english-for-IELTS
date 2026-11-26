# Ekal English

Aplikasi latihan bahasa Inggris/IELTS untuk laptop dan layar HP. UI berbahasa Indonesia, materi latihan berbahasa Inggris. Dua mode terpisah: **lokal** (Ollama, faster-whisper, Windows Speech) dan **online** (Cloudflare Workers + Workers AI Free). Mode online mengirim teks/audio ke Cloudflare; mode lokal tetap berjalan tanpa layanan AI cloud.

## Online dari iPhone / perangkat lain

Mode online tidak memerlukan laptop menyala, Ollama, Tailscale, atau port router terbuka. Hosting pada akun milik pengguna dengan **Workers Free**; jangan mengaktifkan paket berbayar.

Alamat deployment: **https://ekal-english.haikals1230.workers.dev**. Kunci pribadi deployment ini tersimpan di `.cloud-access-key` pada laptop; jangan kirim isinya ke chat.

1. Login Wrangler pada laptop menggunakan akun Cloudflare pemilik. Izin minimal: `account:read user:read workers:write workers_scripts:write ai:write`. Tidak membutuhkan izin billing.
2. Pastikan paket **Workers Free** melalui dashboard, dan nama Worker pada [wrangler.jsonc](wrangler.jsonc) belum dipakai aplikasi lain.
3. Jalankan `npm.cmd run build:cloud`, `npx.cmd wrangler deploy --dry-run`, lalu `npx.cmd wrangler deploy`. Build cloud memakai `dist-cloud`; build lokal `dist` tidak ditimpa.
4. Buat kunci akses acak kriptografis baru minimal 32 karakter. Simpan sebagai secret Worker bernama `ACCESS_KEY` menggunakan `npx.cmd wrangler secret put ACCESS_KEY` (input interaktif). Jangan pakai ulang kunci lokal atau memasukkannya ke source/URL. Tanpa secret valid, semua API menolak akses.
5. Buka URL HTTPS `workers.dev` hasil deploy di Safari. Pilih **Pengaturan > Masuk dengan kunci akses online**, masukkan kunci secara pribadi, lalu **Hubungkan**.
6. Buka Speaking Studio dan izinkan mikrofon. Bila Safari memblokir audio otomatis, tekan **Dengarkan**. Opsional: **Bagikan > Tambahkan ke Layar Utama**.

Kunci hanya berada dalam `sessionStorage` browser dan secret Worker. Salinan pribadi kunci deployment dapat disimpan di `.cloud-access-key` yang diabaikan Git; jangan bagikan atau unggah file tersebut. Progres tidak tersinkron antarperangkat.

### Batas dan privasi cloud

- Workers Free: 100.000 permintaan dinamis/hari; aset statis tidak memakai kuota ini. CPU terbatas 10 ms/permintaan.
- Workers AI Free: **10.000 Neurons/hari per akun**, bukan jumlah percakapan. Chat, soal, transkripsi, suara, serta aplikasi lain pada akun berbagi kuota. Reset 00:00 UTC / 07:00 WIB. Saat habis, fitur AI dapat gagal; tidak ada upgrade/fallback berbayar otomatis.
- Model: Llama 3.3 70B FP8 Fast untuk teks (JSON Mode), Whisper large-v3-turbo untuk transkripsi, Deepgram Aura-1 untuk suara. Ketersediaan model bergantung penyedia. Status koneksi hanya memeriksa konfigurasi, bukan menjanjikan sisa kuota.
- Rekaman dibatasi UI 120 detik dan backend 3 MB. Jangan gunakan API ini untuk unggahan panjang. Backend tidak mendekode audio sendiri untuk memverifikasi durasi sebelum inferensi.
- Teks, rekaman, dan teks suara diproses Cloudflare. Tidak ada database chat/rekaman, analitik aplikasi, atau log isi permintaan; observability Worker dimatikan. Kebijakan pemrosesan penyedia tetap berlaku. Jangan kirim data sensitif.
- Halaman statis publik; semua API dilindungi kunci dan pemeriksaan origin. Kunci bukan akun multi-pengguna: siapa pun yang memilikinya dapat memakai kuota. Rotasi secret bila bocor.
- Soal bawaan dapat dibaca tanpa AI; audio listening tetap memerlukan layanan suara. Ini bukan aplikasi offline/PWA penuh.

Rujukan: [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/).

## Menjalankan di Windows

Prasyarat: Node.js **22.18+**, Python 3.12, Ollama, serta English voice Windows. Komputer dengan RAM 8 GB dapat menggunakan `qwen2.5:3b` dan Whisper `base` pada CPU; respons tidak secepat layanan cloud. Interpreter `.venv\Scripts\python.exe` proyek dipilih otomatis bila tersedia.

```powershell
Set-Location 'D:\IELTS EKAL'
npm.cmd install
npm.cmd run build
npm.cmd start
```

Buka **http://127.0.0.1:4173**. Biarkan terminal dan Ollama berjalan. `npm.cmd run dev` menjalankan source menggunakan middleware Vite pada port yang sama; refresh halaman setelah mengubah kode (HMR sengaja dinonaktifkan).

Konfigurasi opsional: salin [.env.example](.env.example) menjadi `.env`. Semua URL Ollama harus loopback; aplikasi menolak penyedia cloud.

### Penyiapan AI dan suara pada komputer lain

```powershell
ollama pull qwen2.5:3b
python -m venv --system-site-packages .venv
.\.venv\Scripts\python.exe -m pip install -r scripts\requirements.txt
npm.cmd run setup:voice
npm.cmd run check:voice
```

Perintah `pull` dan `setup:voice` memerlukan internet untuk **mengunduh model**, bukan mengunggah rekaman. Instalasi dependensi juga memerlukan internet. Transkripsi normal memakai `local_files_only=True` dan tidak mencoba mengunduh model. Setelah model tersedia, percakapan, soal bawaan, dan suara bisa berjalan tanpa internet. Mulai ulang server setelah menyiapkan Whisper.

Versi PyAV dibatasi di bawah 18 karena `faster-whisper 1.2.1` masih memakai argumen `metadata_errors`. Virtual environment memungkinkan dependensi yang kompatibel tanpa mengubah paket Python global milik aplikasi lain. `--system-site-packages` menggunakan ulang dependensi global yang sudah cocok, sedangkan versi lokal `.venv` diprioritaskan.

Windows memerlukan suara English lokal, misalnya Microsoft David Desktop. Aplikasi memakai System.Speech, bukan layanan TTS cloud. Skrip PowerShell suara dibaca dan dijalankan oleh backend; tidak perlu mengubah execution policy komputer. Audio diproses berurutan dari UI. Jika Ollama/model/suara tidak siap, aplikasi menampilkan kesalahan, bukan jawaban simulasi.

## Fitur

- **Speaking Studio**: percakapan bebas, latihan Part 1/2/3, 9 topik awal, timer Part 2, rekaman maksimal 120 detik, transkrip yang dapat dikoreksi, riwayat percakapan selama berada di halaman, koreksi grammar/kosakata dan pertanyaan lanjutan.
- **Listening, Reading, Vocabulary**: 32 soal objektif orisinal, penilaian benar/salah dan pembahasan. Transkrip listening ditampilkan setelah jawaban diperiksa. Audio listening adalah suara sintetis, bukan rekaman ujian resmi.
- **Soal baru**: Ollama dapat membuat 4 soal bertopik pilihan dengan bacaan 60-200 kata. Struktur, panjang bacaan, dan keunikan pertanyaan divalidasi; satu upaya perbaikan otomatis dilakukan bila perlu. Akurasi isi tetap perlu dicek dan ditandai belum diverifikasi.
- **Writing**: 6 tugas Academic/General Training, hitungan kata, timer dan feedback AI. Draf tidak disimpan setelah keluar dari halaman.
- **Rencana empat minggu**, target band latihan, aktivitas/streak/progres lokal, ekspor JSON dan reset dengan konfirmasi. Ekspor adalah cadangan; impor belum tersedia.
- **Panduan IELTS/Australia/Jepang** dengan rujukan resmi dan tanggal tinjauan, tersedia langsung pada menu Panduan Visa. Tidak diperbarui otomatis.

## Privasi dan batasan mode lokal

- Aplikasi tidak memiliki akun cloud, analitik, font remote, atau database cloud. Akses privat jarak jauh opsional memakai akun Tailscale.
- Teks dan audio hanya dikirim ke server lokal. Ollama menerima transkrip, **bukan audio**.
- File audio input sementara dihapus setelah transkripsi. Audio keluaran dibuat di memori. Tidak ada pustaka rekaman permanen.
- Riwayat progres (maksimal 1.000 aktivitas) disimpan di `localStorage` browser. Tidak sinkron antarperangkat. Menghapus data browser menghapus progres. Chat dan esai hanya berada di memori halaman.
- Target band adalah tujuan pribadi. Skor mini-kuis **tidak dikonversi menjadi band**. AI tidak mengevaluasi pronunciation atau kelancaran suara, dan tidak memberikan skor IELTS resmi. Koreksi AI dapat salah.
- Materi soal ditulis orisinal. Aplikasi tidak menyalin soal ujian, tidak berafiliasi dengan IELTS/Stimuler, dan bukan tes IELTS lengkap 2 jam 45 menit.
- Aplikasi tidak menjanjikan fasih instan, band tertentu, sertifikat, atau visa.
- Persyaratan visa bersifat spesifik terhadap subclass/program. Australia tidak menerima IELTS Online untuk visa. IELTS bukan persyaratan umum semua jalur Jepang; SSW menggunakan ketentuan tes bahasa Jepang.

## Akses HP melalui server lokal (opsional)

Tampilan responsif dapat digunakan pada browser HP, tetapi server tetap berjalan di laptop. Secara default server hanya mendengarkan `127.0.0.1` dan **tidak diekspos ke jaringan**.

Untuk LAN tepercaya, atur `HOST=0.0.0.0` dan `LOCAL_ACCESS_KEY` acak minimal 24 karakter pada `.env`; restart server. Gunakan alamat IP lokal laptop dan port aplikasi. Masukkan kunci di **Pengaturan > Akses dari HP**. Kunci disimpan dalam `sessionStorage`, bukan dikirim ke layanan pihak ketiga. Jangan meneruskan port ke internet.

**HTTP LAN tidak cukup untuk izin mikrofon browser HP.** Input teks tetap dapat digunakan; suara mikrofon memerlukan HTTPS dengan sertifikat tepercaya. Jangan kirim kunci LAN lewat jaringan yang tidak tepercaya.

### iPhone dari luar rumah: Tailscale Serve (privat)

1. Pasang Tailscale pada laptop dan iPhone, lalu login ke jaringan privat yang sama. Jangan gunakan akun/jaringan yang tidak Anda miliki atau tidak berwenang Anda kelola.
2. Pada `.env`, tetap gunakan `HOST=127.0.0.1`. Atur `PRIVATE_ORIGIN=https://nama-perangkat.nama-tailnet.ts.net` (alamat perangkat Tailscale yang sebenarnya), serta `LOCAL_ACCESS_KEY` acak minimal 24 karakter. Kunci ini rahasia; jangan masukkan ke Git atau URL.
3. Build dan restart aplikasi. Saat `PRIVATE_ORIGIN` aktif, **semua API, termasuk akses browser laptop, membutuhkan kunci**. Halaman dan menu Pengaturan tetap bisa dibuka untuk memasukkan kunci.
4. Dengan persetujuan pemilik jaringan, aktifkan HTTPS melalui Tailscale. Nama domain perangkat tercatat dalam log Certificate Transparency publik; isi aplikasi dan rekaman tidak menjadi publik.
5. Pastikan tidak ada layanan lain memakai HTTPS 443 Tailscale, lalu jalankan:

```powershell
tailscale serve --bg --https=443 http://127.0.0.1:4173
tailscale serve status
```

Gunakan **Serve**, bukan **Funnel**. Serve membatasi akses sesuai jaringan privat dan aturan akses Tailscale. Jangan membuka port router atau mengekspos Ollama.

6. Di iPhone, aktifkan Tailscale, buka alamat `PRIVATE_ORIGIN` di Safari, lalu pilih **menu > Pengaturan > Akses dari iPhone / HP**. Salin nilai `LOCAL_ACCESS_KEY` dari `.env` secara pribadi dan masukkan di sana. Kunci hanya disimpan selama sesi browser.
7. Buka Speaking Studio dan izinkan mikrofon Safari. HTTPS tidak menggantikan izin pengguna. Opsional: Safari > Bagikan > Tambahkan ke Layar Utama.
8. Uji dengan Wi-Fi iPhone dimatikan dan data seluler aktif. Laptop tetap terhubung internet, Tailscale/aplikasi/Ollama berjalan, dan tidak sleep. Mematikan laptop menghentikan akses; ini bukan aplikasi AI yang berjalan mandiri di iPhone.

Progres di iPhone terpisah dari browser laptop. Tautan localhost tetap untuk laptop. Ini tidak mengaktifkan auto-start setelah restart Windows.

Untuk menghentikan **hanya** proxy HTTPS 443 yang disiapkan untuk aplikasi ini (jangan jalankan jika sudah dipakai layanan lain):

```powershell
tailscale serve --https=443 off
```

Rujukan: [Tailscale Serve](https://tailscale.com/kb/1312/serve), [HTTPS dan privasi nama perangkat](https://tailscale.com/kb/1153/enabling-https).

## Validasi

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run check:voice
```

Tes unit mencakup penilaian, jawaban tidak lengkap, streak berdasarkan tanggal lokal, persistensi, serta validasi permintaan dan soal AI. Build memeriksa TypeScript sebelum membuat bundle. `check:voice` memuat model Whisper dari cache tanpa unduhan.

Pengujian cloud opsional memakai layanan sungguhan dan mengonsumsi kuota akun. Kunci dibaca dari `.cloud-access-key` tanpa dicetak. Browser test memakai konteks terisolasi dan **audio sintetis**, bukan mikrofon fisik pengguna:

```powershell
$env:RUN_CLOUD_TESTS='1'
$env:RUN_CLOUD_BROWSER_TESTS='1'
npm.cmd test
Remove-Item Env:\RUN_CLOUD_TESTS
Remove-Item Env:\RUN_CLOUD_BROWSER_TESTS
```

Jika browser pengujian belum tersedia: `npx.cmd playwright install chromium`. Tes cloud meliputi akses tanpa/salah kunci, origin, percakapan/koreksi sungguhan, pembuatan empat soal, suara-ke-transkripsi, UI mobile 390px, input mikrofon sintetis, writing, kuis, rujukan visa, dan progres setelah reload. Tidak menggantikan pengujian Safari pada iPhone fisik/data seluler.

Dengan aplikasi berjalan pada port default, aktifkan pengujian layanan lokal sungguhan:

```powershell
$env:RUN_LOCAL_TESTS='1'
npm.cmd test
Remove-Item Env:\RUN_LOCAL_TESTS
```

Empat tes integrasi lokal memeriksa akses privat (jika dikonfigurasi), TTS-ke-Whisper, validasi/origin, koreksi percakapan AI, dan pembuatan empat soal AI. Tanpa flag, tes integrasi dilewati agar tes unit tetap bisa berjalan tanpa layanan AI. Hasil model tidak deterministik; kegagalan kualitas feedback harus diperiksa, bukan diabaikan.

Backend lokal: [src/server.ts](src/server.ts). Backend cloud: [src/worker.ts](src/worker.ts). Prompt dan validasi tutor bersama: [src/tutor.ts](src/tutor.ts). UI: [src/App.tsx](src/App.tsx). Materi asli: [src/content.ts](src/content.ts). Rujukan resmi: [src/guides.ts](src/guides.ts).
