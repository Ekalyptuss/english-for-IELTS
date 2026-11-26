import type { Exercise } from './contracts.ts';

export const exercises: Exercise[] = [
  {
    id: 'reading-garden', title: 'A greener city', skill: 'reading', level: 'B1-B2',
    passage: 'In 2022, the city of Bellwick converted an unused car park into a community garden. Residents initially worried that the project would make parking difficult. However, a survey found that fewer than a quarter of the spaces were used on weekdays. The garden now has thirty vegetable plots, a rainwater tank and a small outdoor classroom. Local volunteers maintain the plots, while the council pays for tools. Unlike a nearby commercial farm, the garden does not sell its produce. Participants take vegetables home and donate any surplus to a food bank. A university team is studying whether the site reduces summer temperatures in the surrounding streets. Their research is not yet complete, so the council has not claimed that the garden has cooled the neighbourhood. Nevertheless, local teachers report that pupils are more interested in biology after visiting the garden.',
    questions: [
      { prompt: 'What was the site used for before 2022?', options: ['A commercial farm', 'A school', 'A car park', 'A food bank'], answer: 2, explanation: 'Kalimat pertama menyebut bahwa lahan parkir diubah menjadi kebun komunitas.' },
      { prompt: 'Who pays for gardening tools?', options: ['The council', 'Local teachers', 'A university', 'The food bank'], answer: 0, explanation: 'Relawan merawat kebun, tetapi pemerintah kota (the council) membayar peralatan.' },
      { prompt: 'What happens to extra vegetables?', options: ['They are sold online', 'They are donated', 'They are thrown away', 'They are sent to the university'], answer: 1, explanation: 'Surplus hasil panen disumbangkan ke food bank. Kebun ini tidak menjual panen.' },
      { prompt: 'What can be concluded about local temperatures?', options: ['They fell by two degrees', 'The garden made them higher', 'They have not changed at all', 'Research is still in progress'], answer: 3, explanation: 'Penelitian belum selesai. Teks tidak mendukung kesimpulan tentang naik atau turunnya suhu.' },
    ],
  },
  {
    id: 'reading-work', title: 'Your first week at work', skill: 'reading', level: 'A2-B1',
    passage: 'Welcome to Northbridge Design. Please arrive at reception at 9:15 on your first Monday. Your team meeting starts at 9:30 in Room 4. Bring a photo ID; your laptop will be provided. During your first week, you must work in the office. From the second week, staff may work from home on Tuesdays and Thursdays with their manager\'s approval. Lunch is not provided, but a kitchen with a fridge and microwave is available on the ground floor. Security cards work from 7 a.m. to 8 p.m. If you need to enter outside these hours, contact security at least one working day in advance. On Friday, your mentor will meet you for a short review. This is an informal discussion, not a performance exam.',
    questions: [
      { prompt: 'When should a new employee arrive on Monday?', options: ['7:00', '9:15', '9:30', '8:00'], answer: 1, explanation: '9:15 adalah waktu tiba di resepsionis, sedangkan 9:30 adalah waktu rapat.' },
      { prompt: 'What must the employee bring?', options: ['A laptop', 'A security card', 'Photo identification', 'A microwave'], answer: 2, explanation: 'Instruksi menyebut photo ID. Laptop akan disediakan perusahaan.' },
      { prompt: 'When can employees first request to work from home?', options: ['During the second week', 'On the first Monday', 'Only after a year', 'On every Friday'], answer: 0, explanation: 'Kerja dari rumah diizinkan mulai minggu kedua dengan persetujuan manajer.' },
      { prompt: 'What is the purpose of Friday\'s meeting?', options: ['A formal exam', 'A security inspection', 'A job interview', 'An informal review'], answer: 3, explanation: 'Pertemuan dengan mentor adalah diskusi informal, bukan ujian kinerja.' },
    ],
  },
  {
    id: 'reading-sleep', title: 'Learning while you rest', skill: 'reading', level: 'B2-C1',
    passage: 'Researchers at a fictional language institute asked sixty adult learners to study twenty unfamiliar words. Half then slept for ninety minutes; the others watched a nature documentary. Later that afternoon, the sleeping group recalled more words on average. This suggests that rest may support memory consolidation, the process through which new information becomes more stable. However, all participants were volunteers from the same evening class, and the experiment lasted just one day. The researchers therefore cautioned against applying the findings to every learner or every type of learning. They also did not compare a short nap with a full night of sleep. One practical implication is that learners should consider rest alongside active practice, rather than treating extra study hours as the only route to improvement.',
    questions: [
      { prompt: 'What did the non-sleeping group do?', options: ['Studied extra words', 'Watched a documentary', 'Worked at night', 'Went for a walk'], answer: 1, explanation: 'Kelompok yang tidak tidur menonton dokumenter alam.' },
      { prompt: 'What does "memory consolidation" refer to here?', options: ['Forgetting old information', 'Learning without effort', 'Making new information more stable', 'Memorising only before bed'], answer: 2, explanation: 'Teks mendefinisikan istilah tersebut sebagai proses menstabilkan informasi baru.' },
      { prompt: 'Which limitation is mentioned?', options: ['All participants came from one class', 'Nobody completed the experiment', 'There was no comparison group', 'The words were already familiar'], answer: 0, explanation: 'Peserta berasal dari satu kelas yang sama sehingga hasil tidak otomatis mewakili semua orang.' },
      { prompt: 'What is the most appropriate practical conclusion?', options: ['Replace practice with sleep', 'Naps are better than a full night of sleep', 'Everyone should sleep for exactly ninety minutes', 'Consider rest as well as active practice'], answer: 3, explanation: 'Penulis menyarankan istirahat berdampingan dengan latihan aktif, bukan menggantikan latihan.' },
    ],
  },
  {
    id: 'listening-library', title: 'Joining the local library', skill: 'listening', level: 'A2-B1',
    passage: 'Hello, and welcome to the Westfield Library. Membership is free for local residents. To register, please bring proof of your address and a photo ID. You can borrow up to six books at a time, and you must return them within three weeks. We used to close at five on weekdays, but we now stay open until seven. On Saturdays we close at four, and we are closed on Sundays. Our conversation club meets every Wednesday at half past six in the upstairs room. There is no need to book, but please arrive ten minutes early for your first session.',
    questions: [
      { prompt: 'How much does membership cost for residents?', options: ['Six pounds', 'Ten pounds', 'Nothing', 'Three pounds'], answer: 2, explanation: 'Pembicara menyebut membership is free untuk penduduk setempat.' },
      { prompt: 'How long can members keep books?', options: ['Six weeks', 'Three weeks', 'One week', 'Ten days'], answer: 1, explanation: 'Batas peminjaman adalah three weeks; six adalah jumlah maksimal buku.' },
      { prompt: 'When does the library currently close on weekdays?', options: ['5 p.m.', '4 p.m.', '6 p.m.', '7 p.m.'], answer: 3, explanation: 'Five adalah jadwal lama. Kata now menunjukkan jadwal saat ini, yaitu seven.' },
      { prompt: 'Where does the conversation club meet?', options: ['In the upstairs room', 'At reception', 'In a nearby cafe', 'Outside the library'], answer: 0, explanation: 'Lokasinya disebut secara langsung: the upstairs room.' },
    ],
  },
  {
    id: 'listening-trip', title: 'A weekend in Melbourne', skill: 'listening', level: 'B1-B2',
    passage: 'Thanks for booking our Saturday walking tour. We originally planned to start at the railway station, but building work means we will meet outside the city museum instead. Please be there at nine forty-five; the tour leaves at ten sharp. The walk takes about two hours. The price is twenty-eight dollars per adult and includes a drink at our final stop. It does not include lunch. Comfortable shoes are essential, and you should bring a raincoat because light showers are expected. If you need to cancel, contact us before noon on Friday for a full refund. Cancellations after that time are not refundable.',
    questions: [
      { prompt: 'Where will the group meet?', options: ['At the railway station', 'Outside the city museum', 'Inside a cafe', 'At a hotel'], answer: 1, explanation: 'Lokasi awal di stasiun telah diganti. Dengarkan kata instead: di luar museum kota.' },
      { prompt: 'What time should participants arrive?', options: ['10:00', '12:00', '9:45', '9:15'], answer: 2, explanation: 'Peserta diminta tiba 9:45, sebelum keberangkatan pukul 10.' },
      { prompt: 'What is included in the ticket price?', options: ['Lunch', 'A raincoat', 'Train travel', 'A drink'], answer: 3, explanation: 'Harga mencakup minuman di perhentian terakhir, bukan makan siang.' },
      { prompt: 'When is the deadline for a full refund?', options: ['Before noon on Friday', 'Saturday morning', 'Friday evening', 'After the tour'], answer: 0, explanation: 'Pembatalan harus dilakukan sebelum tengah hari pada Jumat agar mendapat pengembalian penuh.' },
    ],
  },
  {
    id: 'listening-project', title: 'Planning a student project', skill: 'listening', level: 'B2-C1',
    passage: 'For our project on commuting, I suggest we interview twenty students rather than sending a survey to the whole college. Our tutor said detailed answers would be more useful than a large number of short responses. We should ask about travel time, cost and reliability, but leave out questions about health because those could be too personal. I can conduct the interviews on Monday and Tuesday. Could you organise the results on Wednesday? We need to submit our report on Friday, so Thursday should be reserved for checking the references. We first thought about presenting the data as a pie chart, but a bar chart will make comparisons between transport methods clearer.',
    questions: [
      { prompt: 'Why are interviews preferred?', options: ['They need no preparation', 'They cost less', 'They provide detailed answers', 'The college requires exactly twenty'], answer: 2, explanation: 'Dosen mengutamakan jawaban mendalam dibanding banyak respons singkat.' },
      { prompt: 'Which topic will be excluded?', options: ['Travel time', 'Health', 'Cost', 'Reliability'], answer: 1, explanation: 'Pertanyaan kesehatan dikeluarkan karena dianggap terlalu pribadi.' },
      { prompt: 'What is planned for Thursday?', options: ['Conducting interviews', 'Submitting the report', 'Organising results', 'Checking references'], answer: 3, explanation: 'Kamis digunakan untuk memeriksa referensi. Laporan diserahkan Jumat.' },
      { prompt: 'Which visual format was finally chosen?', options: ['A bar chart', 'A pie chart', 'A map', 'A photograph'], answer: 0, explanation: 'Pie chart adalah ide awal. Keputusan akhirnya bar chart untuk perbandingan yang lebih jelas.' },
    ],
  },
  {
    id: 'vocab-everyday', title: 'Say it more naturally', skill: 'vocabulary', level: 'A2-B1',
    passage: 'Choose the most natural expression for each everyday situation. Read the whole sentence before choosing; English often uses fixed combinations of words called collocations.',
    questions: [
      { prompt: 'I would like to ___ an appointment with the dentist.', options: ['do', 'make', 'take', 'have got'], answer: 1, explanation: 'Kolokasi yang tepat adalah make an appointment, bukan do an appointment.' },
      { prompt: 'I have lived in this neighbourhood ___ 2021.', options: ['for', 'during', 'since', 'while'], answer: 2, explanation: 'Since dipakai untuk titik awal (2021). For dipakai untuk durasi (five years).' },
      { prompt: 'Could you ___ me some advice about the interview?', options: ['give', 'say', 'tell', 'speak'], answer: 0, explanation: 'Gunakan give someone advice. Advice tidak dapat dihitung: bukan an advice.' },
      { prompt: 'The train was delayed, ___ I arrived late.', options: ['although', 'despite', 'unless', 'so'], answer: 3, explanation: 'So menghubungkan sebab dengan akibat: kereta terlambat sehingga saya datang terlambat.' },
    ],
  },
  {
    id: 'vocab-academic', title: 'Build a stronger argument', skill: 'vocabulary', level: 'B1-B2',
    passage: 'These sentences come from original short arguments about education and city life. Choose a word or phrase that fits both the meaning and grammar.',
    questions: [
      { prompt: 'Public transport is affordable. ___, it can reduce traffic congestion.', options: ['Nevertheless', 'For instance only', 'Furthermore', 'Unless'], answer: 2, explanation: 'Furthermore menambahkan manfaat kedua. Nevertheless justru menunjukkan pertentangan.' },
      { prompt: 'There has been a significant ___ in the number of cyclists.', options: ['increase', 'increasing', 'increased', 'increases'], answer: 0, explanation: 'Setelah a significant diperlukan kata benda tunggal: an increase (di sini a significant increase).' },
      { prompt: 'The findings suggest a link; they do not ___ that one factor causes the other.', options: ['improve', 'prove', 'achieve', 'rise'], answer: 1, explanation: 'Prove berarti membuktikan. Hubungan (correlation) tidak otomatis membuktikan sebab-akibat.' },
      { prompt: '___ the initial cost, the scheme could save money in the long term.', options: ['Although', 'Because', 'However', 'Despite'], answer: 3, explanation: 'Despite diikuti frasa nomina (the initial cost). Although membutuhkan klausa lengkap.' },
    ],
  },
];

export const speakingTopics = [
  { title: 'Daily life', question: 'What do you enjoy doing after a busy day?', cue: 'Describe a daily routine that helps you. Say what it is, when you do it, how you started, and why it matters to you.' },
  { title: 'Work & ambition', question: 'What kind of work would you like to do in the future?', cue: 'Describe a skill you would like to learn for work. Say what it is, how you would learn it, and why it would be useful.' },
  { title: 'Travel & places', question: 'Is there a place you would really like to visit?', cue: 'Describe a place you would like to visit. Say where it is, what you would do, who you would go with, and why you chose it.' },
  { title: 'Living abroad', question: 'What do you think would be exciting about living in another country?', cue: 'Describe a challenge someone might face when moving abroad. Explain the challenge, how to prepare, and what could help.' },
  { title: 'Food & culture', question: 'What food would you recommend to someone visiting your hometown?', cue: 'Describe a meal you remember well. Say what you ate, where you were, who was there, and why it was memorable.' },
  { title: 'Study & learning', question: 'How do you usually learn something new?', cue: 'Describe a person who taught you something useful. Say who they are, what they taught you, and how it helped you.' },
  { title: 'Technology', question: 'Which piece of technology do you use most often?', cue: 'Describe an app or device that makes your life easier. Explain what it does, how you use it, and why it is useful.' },
  { title: 'Environment', question: 'Are there any green spaces near your home?', cue: 'Describe a change that could improve your neighbourhood. Say what would change, who would benefit, and why it is important.' },
  { title: 'People & friendships', question: 'What do you value most in a friend?', cue: 'Describe someone you enjoy spending time with. Say how you met, what you do together, and why you get along.' },
];

export const writingTasks = [
  { id: 'letter-housing', type: 'General Training - Task 1', title: 'A letter to your landlord', minWords: 150, minutes: 20, prompt: 'You have recently moved into a rented apartment, but the heating does not work properly. Write a letter to your landlord. Describe the problem, explain how it affects you, and say what you would like the landlord to do. Use an appropriate tone.' },
  { id: 'letter-friend', type: 'General Training - Task 1', title: 'Helping a friend move', minWords: 150, minutes: 20, prompt: 'An English-speaking friend is moving to your city. Write a letter to your friend. Suggest a neighbourhood to live in, describe local transport, and explain how you can help when they arrive.' },
  { id: 'academic-transport', type: 'Academic - Task 1', title: 'How people get to work', minWords: 150, minutes: 20, prompt: 'The table shows the percentage of commuters using four transport methods in the fictional town of Westford. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nMethod       2015    2025\nCar           60%     45%\nBus           25%     30%\nBicycle       10%     18%\nWalking        5%      7%\n\nReport the data objectively. Do not invent reasons for the changes.' },
  { id: 'academic-library', type: 'Academic - Task 1', title: 'Library membership over time', minWords: 150, minutes: 20, prompt: 'The table shows the number of registered members at three fictional libraries. Summarise the main features and make relevant comparisons.\n\nLibrary       2020     2023     2026\nCentral       4,000    4,500    5,100\nRiverside     2,500    2,400    2,700\nHilltop       1,200    1,800    2,600\n\nInclude an overview and supporting figures.' },
  { id: 'essay-remote', type: 'Academic & General - Task 2', title: 'Working from anywhere', minWords: 250, minutes: 40, prompt: 'Some people believe that working from home benefits both employees and employers. Others think that employees should work in an office. Discuss both views and give your own opinion. Give reasons and relevant examples.' },
  { id: 'essay-practical', type: 'Academic & General - Task 2', title: 'Skills for the real world', minWords: 250, minutes: 40, prompt: 'Some people believe schools should spend more time teaching practical life skills, such as managing money and cooking, rather than academic subjects. To what extent do you agree or disagree? Support your position with reasons and examples.' },
];

export const studyWeeks = [
  { title: 'Bangun fondasi', subtitle: 'Minggu 1 - berani mulai', activities: ['Perkenalan 60 detik setiap hari; rekam dan ulangi.', 'Pelajari 5 frasa, lalu gunakan dalam cerita sendiri.', 'Kerjakan listening singkat dan pelajari transkripnya.'] },
  { title: 'Buat jawaban berkembang', subtitle: 'Minggu 2 - alasan & contoh', activities: ['Jawab dengan pola: answer, reason, example.', 'Latih skimming lalu cari bukti jawaban reading.', 'Tulis satu paragraf 80-100 kata; perbaiki setelah feedback.'] },
  { title: 'Latihan lebih terarah', subtitle: 'Minggu 3 - format IELTS', activities: ['Latih Part 2: persiapan 1 menit, bicara hingga 2 menit.', 'Latih Task 1 sesuai pilihan Academic atau General Training.', 'Catat tiga kesalahan berulang, lalu buat kalimat baru.'] },
  { title: 'Konsisten & reflektif', subtitle: 'Minggu 4 - evaluasi kemajuan', activities: ['Ulangi topik minggu pertama dan bandingkan jawaban.', 'Latih Task 2 dalam 40 menit, lalu revisi esai.', 'Coba tes resmi lengkap dari IELTS dan minta evaluasi pengajar.'] },
];
