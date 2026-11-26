export const sources = {
  types: { label: 'IELTS - Jenis tes', url: 'https://ielts.org/take-a-test/test-types' },
  format: { label: 'IELTS - Format Academic', url: 'https://ielts.org/take-a-test/test-types/ielts-academic-test' },
  scoring: { label: 'IELTS - Skor & masa berlaku', url: 'https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail' },
  writing: { label: 'IELTS - General Training Writing', url: 'https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-writing' },
  delivery: { label: 'IELTS - Pembaruan format 2026', url: 'https://ielts.org/news-and-insights/updates-to-ielts-test-delivery' },
  australia: { label: 'Home Affairs - English language requirements', url: 'https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language' },
  competent: { label: 'Home Affairs - Competent English', url: 'https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language/competent-english' },
  proficient: { label: 'Home Affairs - Proficient English', url: 'https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language/proficient-english' },
  superior: { label: 'Home Affairs - Superior English', url: 'https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language/superior-english' },
  visas: { label: 'Home Affairs - Pilih subclass visa', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing' },
  japan: { label: 'JASSO Study in Japan - Program berbahasa Inggris', url: 'https://www.studyinjapan.go.jp/en/planning/learn-about-schools/english-programs/' },
  ssw: { label: 'Jepang SSW - Informasi tes resmi', url: 'https://www.ssw.go.jp/en/about/sswv/exam/' },
  booking: { label: 'IELTS - Cari pusat tes', url: 'https://ielts.org/test-centres' },
  preparation: { label: 'IELTS - Materi persiapan resmi', url: 'https://ielts.org/take-a-test/preparation-resources' },
};

export type GuideKey = 'ielts' | 'australia' | 'japan';
export const guideCards: Record<GuideKey, { title: string; text: string; source: keyof typeof sources }[]> = {
  ielts: [
    { title: 'Pilih tes berdasarkan penerima hasil', text: 'Academic umumnya untuk pendidikan tinggi dan registrasi profesi. General Training umumnya untuk migrasi serta pelatihan non-gelar. Listening dan Speaking sama; Reading dan Writing berbeda. Persyaratan instansi/visa tetap penentu, bukan nama tes saja. UKVI berkaitan dengan jalur UK, bukan otomatis diperlukan untuk Australia atau Jepang.', source: 'types' },
    { title: 'Empat keterampilan, sekitar 2 jam 45 menit', text: 'Listening sekitar 30 menit, 40 soal. Reading 60 menit, 40 soal. Writing 60 menit untuk dua tugas. Speaking 11-14 menit: wawancara, long turn dengan kartu topik, lalu diskusi. Mini-latihan dalam aplikasi ini lebih pendek dan bukan simulasi tes resmi lengkap.', source: 'format' },
    { title: 'Writing: jangan tertukar jenis tugas', text: 'Academic Task 1 merangkum informasi visual seperti grafik, tabel, atau proses. General Training Task 1 menulis surat. Task 1 minimal 150 kata; Task 2 esai minimal 250 kata. Alokasi latihan: 20 dan 40 menit. Task 2 berbobot dua kali Task 1.', source: 'writing' },
    { title: 'Memahami band, bukan menebak band', text: 'Skor IELTS berada pada skala 0-9. Overall adalah rata-rata empat band, dibulatkan ke setengah band terdekat. Speaking dinilai dari fluency/coherence, lexical resource, grammar, dan pronunciation. Writing menilai pemenuhan tugas, koherensi, kosakata, dan grammar. Skor kuis atau jumlah kata di aplikasi tidak dapat dikonversi menjadi band yang valid.', source: 'scoring' },
    { title: 'Masa berlaku bergantung pada penerima', text: 'IELTS merekomendasikan hasil dianggap berlaku dua tahun. Organisasi penerima dapat menerima lebih lama. Sebagian aturan Australia menggunakan jendela hingga tiga tahun; subclass dan waktu pengajuan menentukan ketentuan yang berlaku. Jangan mengandalkan satu angka untuk semua tujuan.', source: 'scoring' },
    { title: 'Pembaruan penyelenggaraan 2026', text: 'IELTS mengumumkan peralihan dari tes berbasis kertas ke komputer mulai pertengahan 2026, dengan jadwal berbeda per pasar. Opsi Writing on Paper tersedia di pasar tertentu. Tes di komputer pada pusat tes berbeda dari IELTS Online yang diikuti dari rumah.', source: 'delivery' },
    { title: 'Pendaftaran, biaya, dan dokumen', text: 'Pilih negara, kota, jenis tes, lalu pusat tes resmi. Harga, jadwal, dokumen identitas yang diterima, perubahan jadwal, serta waktu keluarnya hasil perlu dicek pada penyelenggara setempat. Pastikan nama pendaftaran sesuai identitas. Aplikasi ini tidak memesan tes, menerbitkan sertifikat, atau memproses visa.', source: 'booking' },
    { title: 'Cara belajar yang masuk akal', text: 'Mulai dari kemampuan saat ini: dengarkan, jawab, periksa, revisi, lalu ulangi. Gunakan materi resmi untuk mengenali format lengkap. AI lokal dapat salah, terutama dalam koreksi dan soal baru. Mintalah evaluasi pengajar bila mengejar keputusan penting. Tidak ada jaminan fasih instan atau band tertentu.', source: 'preparation' },
  ],
  australia: [
    { title: 'Tidak ada satu skor untuk semua visa', text: 'Home Affairs meminta bukti bahasa Inggris untuk sejumlah visa, dengan jenis bukti, ambang skor, pengecualian, dan masa berlaku menurut subclass. Tentukan dulu tujuan: studi, bekerja, atau jalur skilled. Persyaratan kampus atau badan profesi juga dapat berbeda dan lebih tinggi.', source: 'visas' },
    { title: 'Academic dan General Training diterima', text: 'Home Affairs mencantumkan IELTS Academic dan General Training dari pusat tes yang aman. Namun, kampus atau regulator profesi dapat menentukan Academic. IELTS bukan satu-satunya tes yang diterima. Daftar tes yang disetujui berubah pada 7 Agustus 2025; cek ketentuan sesuai tanggal tes.', source: 'australia' },
    { title: 'Competent English: 6 di setiap komponen', text: 'Untuk kategori Competent English melalui IELTS, diperlukan minimal 6 masing-masing di Listening, Reading, Writing, dan Speaking. Overall 6 saja tidak cukup jika ada komponen di bawah 6. Ini adalah definisi tingkat bahasa, bukan syarat universal semua visa.', source: 'competent' },
    { title: 'Proficient English: 7 di setiap komponen', text: 'Untuk kategori Proficient English melalui IELTS, diperlukan minimal 7 pada masing-masing dari empat komponen. Pastikan jalur Anda memang memerlukan atau menggunakan tingkat ini; jangan menyamakannya dengan sekadar overall 7.', source: 'proficient' },
    { title: 'Superior English: 8 di setiap komponen', text: 'Untuk kategori Superior English melalui IELTS, diperlukan minimal 8 pada masing-masing komponen. Pencapaian tingkat bahasa ini sendiri tidak menjamin kelayakan atau persetujuan visa.', source: 'superior' },
    { title: 'Tes dari rumah & One Skill Retake', text: 'Home Affairs tidak menerima IELTS Online atau tes bahasa yang sepenuhnya dilakukan dari rumah. One Skill Retake diterima untuk visa yang memenuhi ketentuan, bukan otomatis untuk setiap subclass atau setiap penerima. Periksa halaman subclass sebelum mendaftar retake.', source: 'australia' },
  ],
  japan: [
    { title: 'Jangan anggap IELTS sebagai syarat umum Jepang', text: 'Mulailah dari jalur yang dituju: kuliah, bekerja, atau Specified Skilled Worker. Persyaratan bahasa kampus dan persyaratan imigrasi adalah hal yang berbeda. Tidak ada satu target IELTS universal yang dapat diterapkan ke semua jalur Jepang; aplikasi ini tidak menentukan kelayakan visa Anda.', source: 'japan' },
    { title: 'Kuliah dalam bahasa Inggris', text: 'JASSO mencatat adanya program gelar yang dapat diselesaikan dengan perkuliahan berbahasa Inggris. IELTS/TOEFL, skor minimum, dan kemungkinan pengecualian perlu diperiksa langsung pada program tujuan. Jangan mengambil angka dari universitas lain sebagai syarat program Anda.', source: 'japan' },
    { title: 'Specified Skilled Worker: bahasa Jepang', text: 'Untuk SSW (i), sumber resmi menjelaskan tes bahasa Jepang serta tes keterampilan bidang, dengan pengecualian tertentu bagi peserta Technical Intern Training (ii) yang menyelesaikan program dengan baik. Rujukan tes bahasa mencakup JFT-Basic dan JLPT. IELTS bukan pengganti tes bahasa Jepang untuk ketentuan ini.', source: 'ssw' },
    { title: 'Periksa bidang dan jadwal yang sesuai', text: 'Persyaratan tes dan pengalaman dapat berbeda menurut kategori atau bidang SSW. Situs resmi menyarankan memeriksa kembali informasi lembaga penyelenggara karena jadwal bisa diperbarui. Untuk jalur Jepang, gunakan latihan Inggris sebagai keterampilan tambahan, bukan pengganti persiapan bahasa Jepang.', source: 'ssw' },
  ],
};
