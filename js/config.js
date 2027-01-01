/**
 * QALAMI v3 — konfigurasi publik.
 * Isi tiga bagian bertanda ISI. Selama kosong, aplikasi berjalan dalam Mode Demo
 * (Layar Anak dan Remote harus dibuka di browser yang sama).
 * Nilai di berkas ini memang boleh publik. Kunci Gemini TIDAK boleh ditaruh di sini.
 */
window.TARBIYA = {
  // ISI 1: objek firebaseConfig dari Firebase Console
  FIREBASE_CONFIG: {
    apiKey: "AIzaSyCcCtYMlzChXoYQAkOjvpkXz53pyWzhLKY",
    authDomain: "tarbiya-534a3.firebaseapp.com",
    databaseURL: "https://tarbiya-534a3-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "tarbiya-534a3",
    appId: "1:342087762660:web:91ee72bd3bbb5e8efd62f1"
  },
  // ISI 2: alamat Aplikasi Web Apps Script (berakhiran /exec)
  GAS_URL: "https://script.google.com/macros/s/AKfycbwWm0Ca_STutFtAqXe7o-_jiXeDnkR9mZ5xUWl4_AawrqSgY_tDtt_DB83L4c1BO0ceMg/exec",
  // ISI 3: nama ruangan keluarga, samakan dengan ROOM_ID di Properti Skrip
  ROOM_ID: "keluarga",

  EVERYAYAH: {
    audio: "https://everyayah.com/data/",
    gambar: "https://everyayah.com/data/images_png/",
    qari: [
      { id: "Alafasy_128kbps", name: "Mishary Rashid Alafasy" },
      { id: "Husary_Muallim_128kbps", name: "Al-Husary (Muallim, untuk belajar)" },
      { id: "Minshawy_Murattal_128kbps", name: "Al-Minshawi (pelan)" }
    ]
  },
  LAPOR_MULAI_PERCOBAAN: 3,

  MASKOT: {
    qais: { nama: "Qais", sifat: "Jujur & bersemangat", pose: ["idle", "talk", "happy", "encourage", "calm"], laju: 1.0, nada: 0.95, tinggi: 1 },
    lala: { nama: "Lala", sifat: "Penyayang & lemah lembut", pose: ["idle", "talk", "happy", "encourage", "calm"], laju: 0.92, nada: 1.15, tinggi: 1 },
    mimi: { nama: "Mimi", sifat: "Ceria & lucu", pose: ["idle", "talk", "happy", "encourage", "sleep"], laju: 1.08, nada: 1.35, tinggi: 1 }
  },

  // Al-Fatihah dan 37 surat Juz 30
  SURAT: [
    { num: 1, name: "Al-Fatihah", ayat: 7 },
    { num: 78, name: "An-Naba'", ayat: 40 },
    { num: 79, name: "An-Nazi'at", ayat: 46 },
    { num: 80, name: "'Abasa", ayat: 42 },
    { num: 81, name: "At-Takwir", ayat: 29 },
    { num: 82, name: "Al-Infitar", ayat: 19 },
    { num: 83, name: "Al-Mutaffifin", ayat: 36 },
    { num: 84, name: "Al-Insyiqaq", ayat: 25 },
    { num: 85, name: "Al-Buruj", ayat: 22 },
    { num: 86, name: "At-Tariq", ayat: 17 },
    { num: 87, name: "Al-A'la", ayat: 19 },
    { num: 88, name: "Al-Ghasyiyah", ayat: 26 },
    { num: 89, name: "Al-Fajr", ayat: 30 },
    { num: 90, name: "Al-Balad", ayat: 20 },
    { num: 91, name: "Asy-Syams", ayat: 15 },
    { num: 92, name: "Al-Lail", ayat: 21 },
    { num: 93, name: "Ad-Duha", ayat: 11 },
    { num: 94, name: "Asy-Syarh", ayat: 8 },
    { num: 95, name: "At-Tin", ayat: 8 },
    { num: 96, name: "Al-'Alaq", ayat: 19 },
    { num: 97, name: "Al-Qadr", ayat: 5 },
    { num: 98, name: "Al-Bayyinah", ayat: 8 },
    { num: 99, name: "Az-Zalzalah", ayat: 8 },
    { num: 100, name: "Al-'Adiyat", ayat: 11 },
    { num: 101, name: "Al-Qari'ah", ayat: 11 },
    { num: 102, name: "At-Takasur", ayat: 8 },
    { num: 103, name: "Al-'Asr", ayat: 3 },
    { num: 104, name: "Al-Humazah", ayat: 9 },
    { num: 105, name: "Al-Fil", ayat: 5 },
    { num: 106, name: "Quraisy", ayat: 4 },
    { num: 107, name: "Al-Ma'un", ayat: 7 },
    { num: 108, name: "Al-Kausar", ayat: 3 },
    { num: 109, name: "Al-Kafirun", ayat: 6 },
    { num: 110, name: "An-Nasr", ayat: 3 },
    { num: 111, name: "Al-Lahab", ayat: 5 },
    { num: 112, name: "Al-Ikhlas", ayat: 4 },
    { num: 113, name: "Al-Falaq", ayat: 5 },
    { num: 114, name: "An-Nas", ayat: 6 }
  ],

  HIJAIYAH: [
    { arab: "ا", latin: "Alif", makhraj: "Rongga mulut" },
    { arab: "ب", latin: "Ba",   makhraj: "Dua bibir" },
    { arab: "ت", latin: "Ta",   makhraj: "Ujung lidah" },
    { arab: "ث", latin: "Tsa",  makhraj: "Ujung lidah & gigi seri" },
    { arab: "ج", latin: "Jim",  makhraj: "Tengah lidah" },
    { arab: "ح", latin: "Ḥa",   makhraj: "Tengah tenggorokan" },
    { arab: "خ", latin: "Kho",  makhraj: "Atas tenggorokan" },
    { arab: "د", latin: "Dal",  makhraj: "Ujung lidah" },
    { arab: "ذ", latin: "Dzal", makhraj: "Ujung lidah & gigi seri" },
    { arab: "ر", latin: "Ro",   makhraj: "Ujung lidah" },
    { arab: "ز", latin: "Zai",  makhraj: "Ujung lidah & gigi bawah" },
    { arab: "س", latin: "Sin",  makhraj: "Ujung lidah & gigi bawah" },
    { arab: "ش", latin: "Syin", makhraj: "Tengah lidah" },
    { arab: "ص", latin: "Shod", makhraj: "Ujung lidah (tebal)" },
    { arab: "ض", latin: "Dhod", makhraj: "Tepi lidah & geraham" },
    { arab: "ط", latin: "Tho",  makhraj: "Ujung lidah (tebal)" },
    { arab: "ظ", latin: "Zho",  makhraj: "Ujung lidah & gigi (tebal)" },
    { arab: "ع", latin: "'Ain", makhraj: "Tengah tenggorokan" },
    { arab: "غ", latin: "Ghoin",makhraj: "Atas tenggorokan" },
    { arab: "ف", latin: "Fa",   makhraj: "Bibir bawah & gigi atas" },
    { arab: "ق", latin: "Qof",  makhraj: "Pangkal lidah" },
    { arab: "ك", latin: "Kaf",  makhraj: "Pangkal lidah" },
    { arab: "ل", latin: "Lam",  makhraj: "Ujung tepi lidah" },
    { arab: "م", latin: "Mim",  makhraj: "Dua bibir" },
    { arab: "ن", latin: "Nun",  makhraj: "Ujung lidah" },
    { arab: "و", latin: "Wau",  makhraj: "Dua bibir membulat" },
    { arab: "ه", latin: "Ha",   makhraj: "Pangkal tenggorokan" },
    { arab: "ي", latin: "Ya",   makhraj: "Tengah lidah" }
  ],

  SOAL_DEMO: {
    TK: [
      {
        ID: "TK-HIJ-001", Kategori: "Hijaiyah", Level: 1, Maskot: "lala", Tipe_Soal: "pilihan_ganda",
        Pertanyaan_Teks: "Manakah huruf Ba yang punya satu titik di bawah?", Teks_Arab: "ب",
        Opsi_A: "أ", Opsi_B: "ب", Opsi_C: "ت", Jawaban_Benar: "ب",
        Instruksi_Suara: "Yuk kita cari huruf Ba! Ingat ya, titiknya satu di bawah.",
        URL_Audio_Cache: "", Tampilkan_Arab: "Tidak", Petunjuk: "Cari huruf yang titiknya satu dan ada di bawah."
      },
      {
        ID: "TK-HAF-001", Kategori: "Hafalan_Pendek", Level: 1, Maskot: "lala", Tipe_Soal: "suara_setor",
        Pertanyaan_Teks: "Dengarkan murottal ayat 1 Surat Al-Ikhlas, lalu bacakan ayat 1 dan 2 di depan Ayah/Bunda!",
        Teks_Arab: "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ",
        Opsi_A: "", Opsi_B: "", Opsi_C: "", Jawaban_Benar: "Setor ke Juri",
        Instruksi_Suara: "Pelan-pelan saja ya sayang, ayo dengarkan murottalnya lalu bacakan Surat Al-Ikhlas.",
        URL_Audio_Cache: "https://everyayah.com/data/Alafasy_128kbps/112001.mp3"
      },
      {
        ID: "TK-TUL-001", Kategori: "Menulis_Huruf", Level: 1, Maskot: "mimi", Tipe_Soal: "menulis_kanvas",
        Pertanyaan_Teks: "Ikuti terbangnya Mimi untuk menebalkan huruf Alif lurus dari atas ke bawah!",
        Teks_Arab: "أ", Opsi_A: "", Opsi_B: "", Opsi_C: "", Jawaban_Benar: "Koreksi Kanvas/Juri",
        Instruksi_Suara: "Bzzz! Ikuti arah terbang Mimi dari atas lurus ke bawah untuk menulis huruf Alif ya!",
        URL_Audio_Cache: ""
      }
    ],
    MI: [
      {
        ID: "MI-QRN-001", Kategori: "Sambung_Ayat", Level: 1, Maskot: "qais", Tipe_Soal: "suara_setor",
        Pertanyaan_Teks: "Dengarkan ayat 1 Surat An-Naba dari EveryAyah, lalu sambung ayat 2 dan 3!",
        Teks_Arab: "عَمَّ يَتَسَاءَلُونَ", Opsi_A: "", Opsi_B: "", Opsi_C: "",
        Jawaban_Benar: "عَنِ النَّبَإِ الْعَظِيمِ ۝ الَّذِي هُمْ فِيهِ مُخْتَلِفُونَ",
        Instruksi_Suara: "Semangat! Dengarkan murottalnya, lalu sambung ayat kedua dan ketiga Surat An-Naba ya!",
        URL_Audio_Cache: "https://everyayah.com/data/Alafasy_128kbps/078001.mp3"
      },
      {
        ID: "MI-QRN-002", Kategori: "Sambung_Ayat", Level: 2, Maskot: "qais", Tipe_Soal: "pilihan_ganda",
        Pertanyaan_Teks: "Dengarkan ayat pertama QS. Ad-Duha, lalu pilih ayat lanjutannya!",
        Teks_Arab: "وَالضُّحَىٰ",
        Opsi_A: "وَاللَّيْلِ إِذَا سَجَىٰ", Opsi_B: "وَاللَّيْلِ إِذَا يَغْشَىٰ", Opsi_C: "وَالْقَمَرِ إِذَا تَلَاهَا",
        Jawaban_Benar: "وَاللَّيْلِ إِذَا سَجَىٰ",
        Instruksi_Suara: "Yuk fokus, dengarkan murottal ayat pertama Surat Ad-Duha lalu pilih lanjutannya!",
        URL_Audio_Cache: "https://everyayah.com/data/Alafasy_128kbps/093001.mp3"
      },
      {
        ID: "MI-TJW-001", Kategori: "Tajwid", Level: 1, Maskot: "qais", Tipe_Soal: "pilihan_ganda",
        Pertanyaan_Teks: "Huruf Qalqalah disingkat BA-JU-DI-TO-QO. Manakah yang termasuk huruf Qalqalah?",
        Teks_Arab: "", Opsi_A: "Mim (م)", Opsi_B: "Qaf (ق)", Opsi_C: "Sin (س)", Jawaban_Benar: "Qaf (ق)", Petunjuk: "Perhatikan suku kata terakhir di BA-JU-DI-TO-QO.",
        Instruksi_Suara: "Ingat rumus BA-JU-DI-TO-QO! Mana di antara pilihan ini yang termasuk huruf Qalqalah?",
        URL_Audio_Cache: ""
      },
      {
        ID: "MI-TUL-001", Kategori: "Menulis_Arab_Latin", Level: 2, Maskot: "qais", Tipe_Soal: "menulis_buku",
        Pertanyaan_Teks: "Tulislah lafal Basmalah dengan rapi di buku tulis atau kanvas, lalu kirim untuk dinilai!",
        Teks_Arab: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", Opsi_A: "", Opsi_B: "", Opsi_C: "",
        Jawaban_Benar: "Koreksi Vision/Juri",
        Instruksi_Suara: "Siapkan pensilmu ya! Tulis Basmalah yang rapi, lalu kita cek bersama.",
        URL_Audio_Cache: "https://everyayah.com/data/Alafasy_128kbps/001001.mp3"
      }
    ]
  }
};

window.TARBIYA.demo = !(window.TARBIYA.FIREBASE_CONFIG.apiKey && window.TARBIYA.FIREBASE_CONFIG.databaseURL && window.TARBIYA.GAS_URL);

window.TARBIYA.gambarMaskot = function (id, pose) {
  const m = window.TARBIYA.MASKOT[id] ? id : "lala";
  const p = window.TARBIYA.MASKOT[m].pose.includes(pose) ? pose : "idle";
  return "assets/mascots/" + m + "_" + p + ".webp";
};
/** Teman anak: Lala untuk anak perempuan, Qais untuk anak laki-laki. */
window.TARBIYA.temanAnak = function (anak) {
  if (anak && anak.jenisKelamin === "P") return "lala";
  if (anak && anak.jenisKelamin === "L") return "qais";
  return anak && anak.jenjang !== "TK" && anak.jenjang ? "qais" : "lala";
};
window.TARBIYA.audioAyat = function (surat, ayat, qari) {
  const p = (n) => String(n).padStart(3, "0");
  return window.TARBIYA.EVERYAYAH.audio + (qari || "Alafasy_128kbps") + "/" + p(surat) + p(ayat) + ".mp3";
};
window.TARBIYA.gambarAyat = (surat, ayat) => window.TARBIYA.EVERYAYAH.gambar + surat + "_" + ayat + ".png";
window.TARBIYA.idBaru = function (awalan) {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return (awalan || "k") + "-" + Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
};

/* ===== Ucapan tetap maskot. Tidak memuat nama anak, sehingga suaranya cukup dibuat sekali. ===== */
window.TARBIYA.UCAPAN = {
  benar: { qais: "MasyaAllah, jawabanmu benar!", lala: "MasyaAllah, jawabanmu benar!", mimi: "Bzzz! MasyaAllah, jawabanmu benar!" },
  salah: { qais: "Tidak apa-apa, kamu sudah berani mencoba! Yuk coba lagi dengan semangat!", lala: "Pelan-pelan saja ya, insyaAllah dimudahkan. Yuk coba lagi.", mimi: "Bzzz, hampir! Yuk coba pilihan lain!" },
  giliran: { qais: "Sekarang giliranmu! Yuk belajar dengan semangat!", lala: "Sekarang giliranmu. Kita belajar pelan-pelan dengan senyum ya!" },
  bintang3: { qais: "MasyaAllah, hebat sekali!", lala: "MasyaAllah, hebat sekali!" },
  bintang2: { qais: "Bagus sekali, terus semangat!", lala: "Bagus sekali, terus semangat!" },
  bintang1: { qais: "Hebat, sudah berani mencoba!", lala: "Hebat, sudah berani mencoba!" },
  bintang0: { qais: "Terima kasih sudah bersabar!", lala: "Terima kasih sudah bersabar!" },
  ayat: { qais: "Dengarkan ayatnya, lalu lanjutkan ayat berikutnya ya!", lala: "Dengarkan ayatnya, lalu lanjutkan ayat berikutnya ya!" },
  waktuMimi: { mimi: "Bzzz! Waktu mewarnai tinggal sebentar lagi. Yuk selesaikan warna terakhirnya!" },
  rekamanTerkirim: { qais: "Bacaanmu sudah kukirim ke Ayah dan Bunda. Hebat!", lala: "Bacaanmu sudah kukirim ke Ayah dan Bunda. Hebat!" },
  tulisanTerkirim: { qais: "Tulisanmu sudah kukirim ke Ayah dan Bunda. Hebat!", lala: "Tulisanmu sudah kukirim ke Ayah dan Bunda. Hebat!" },
  mintaWarna: { qais: "Aku sudah minta izin ke Ayah dan Bunda. Tunggu sebentar ya!", lala: "Aku sudah minta izin ke Ayah dan Bunda. Tunggu sebentar ya!" },
  belumWarna: { qais: "Kata Ayah dan Bunda, mewarnainya nanti ya. Yuk lanjut belajar dulu!", lala: "Kata Ayah dan Bunda, mewarnainya nanti ya. Yuk lanjut belajar dulu!" },
  materi: { qais: "Pertanyaan yang bagus! Sudah dititipkan ke Ayah dan Bunda ya. Tunggu sebentar, nanti jawabannya kusampaikan.", lala: "Pertanyaan yang bagus! Sudah dititipkan ke Ayah dan Bunda ya. Tunggu sebentar, nanti jawabannya kusampaikan." },
  yakin: { qais: "Aku yakin kamu bisa menemukannya sendiri!", lala: "Aku yakin kamu bisa menemukannya sendiri!" },
  sulit: { qais: "Sepertinya soal ini agak sulit ya. Aku panggilkan Ayah atau Bunda untuk menemanimu.", lala: "Sepertinya soal ini agak sulit ya. Aku panggilkan Ayah atau Bunda untuk menemanimu." },
  bacaLagi: { qais: "Coba baca soalnya sekali lagi pelan-pelan, lalu pilih yang paling cocok.", lala: "Coba baca soalnya sekali lagi pelan-pelan, lalu pilih yang paling cocok." },
  petunjuk: { qais: "Ini petunjuknya:", lala: "Ini petunjuknya:" },
  baik: { qais: "Yuk kita pakai kata-kata yang baik. Kata yang baik membuat hati teman jadi senang.", lala: "Yuk kita pakai kata-kata yang baik. Kata yang baik membuat hati teman jadi senang." },
  luar: { qais: "Itu kita obrolkan nanti bersama Ayah dan Bunda ya. Sekarang yuk kembali belajar!", lala: "Itu kita obrolkan nanti bersama Ayah dan Bunda ya. Sekarang yuk kembali belajar!" },
  penting: { qais: "Terima kasih sudah bercerita. Kamu tidak sendirian. Yuk, sekarang temui Ayah, Bunda, atau orang dewasa lain yang kamu percaya, lalu ceritakan ya.", lala: "Terima kasih sudah bercerita. Kamu tidak sendirian. Yuk, sekarang temui Ayah, Bunda, atau orang dewasa lain yang kamu percaya, lalu ceritakan ya." },
  selesaiBaca: { qais: "Hebat, bacaanmu sudah selesai! Sebentar lagi kita coba kuisnya ya!", lala: "MasyaAllah, kamu sudah selesai membaca. Nanti kita coba kuisnya, ya." },
  kodingHebat: { mimi: "Bzzz, hore! Terima kasih, aku sampai di sarang!" },
  kodingCoba: { mimi: "Bzzz, belum sampai. Yuk kita perbaiki perintahnya!" },
  maksud: { qais: "Hmm, maksudmu yang mana? Ketuk salah satu ya!", lala: "Maksudmu yang mana, ya? Ketuk salah satu." },
  buka1: { mimi: "Bzzz! Buku apa itu, Qais?" }, buka2: { qais: "Sabar, Mimi! Kita buka pelan-pelan ya." }, buka3: { lala: "Wah, hurufnya beterbangan!" }, buka4: { mimi: "Hihihi, geli!" },
  buka5: { qais: "Selamat datang di...", lala: "Selamat datang di...", mimi: "Selamat datang di..." }, buka6: { qais: "Qalami! Pena Ilmu!", lala: "Qalami! Pena Ilmu!", mimi: "Qalami! Pena Ilmu!" },
  buka7: { lala: "Eh, Mimi! Bukunya jangan diduduki!" }, buka8: { mimi: "Hihihi, maaf! Yuk belajar!" }
};
/** Potongan ucapan soal matematika. Aplikasi merangkainya, jadi sekali rekam cukup untuk semua soal. Tambahkan yang baru di akhir. */
["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas", "dua belas", "tiga belas", "empat belas", "lima belas", "enam belas", "tujuh belas", "delapan belas", "sembilan belas", "dua puluh",
  "ditambah", "dikurangi", "dikali", "dibagi", "sama dengan berapa?", "dan", "Ada berapa bunga?", "Mana yang lebih banyak?", "Mana yang lebih sedikit?", "Angka berapa setelah", "Angka berapa sebelum", "Angka berapa di antara", "Tanda apa yang tepat?", "Bentuk apa ini?", "Berapa jumlah sisinya?", "Pukul berapa ini?", "Berapa jumlah uang ini?", "Berapa bagian yang berwarna?", "Berapa luasnya?", "Berapa kelilingnya?"
].forEach((t, i) => { window.TARBIYA.UCAPAN["mtk" + i] = { qais: t, lala: t }; });
/** Tulisan Arab tidak pernah dibacakan suara robot atau AI. */
window.TARBIYA.bersihUcap = (t) => String(t || "").replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/g, " ").replace(/\s+/g, " ").trim();
/** Membuang nama anak dari kalimat yang akan dibuatkan suara. */
window.TARBIYA.tanpaNama = (t, anak) => (anak || []).reduce((s, a) => {
  const n = String(a.nama || "").trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return n ? s.replace(new RegExp("(^|[\\s,])" + n + "(?=[\\s,.!?]|$)", "gi"), "") : s;
}, " " + String(t || "")).replace(/\s+([,.!?])/g, "$1").replace(/^[\s,.!?]+/, "").replace(/\s+/g, " ").trim();

/* ===== Ikon ===== */
(function () {
  const J = {
    belajar: '<path d="M4 5.5C7 4.5 10 5 12 7c2-2 5-2.5 8-1.5v13c-3-1-6-.5-8 1.5-2-2-5-2.5-8-1.5z"/><path d="M12 7v13"/>',
    jelajah: '<path d="M12 2.500 14.900 9l6.600.600-5 4.600 1.500 6.800-6-3.600L6 21l1.500-6.800-5-4.600L9.100 9z"/>',
    koding: '<path d="M8 7 3 12l5 5M16 7l5 5-5 5M13.5 5l-3 14"/>', atas: '<path d="M12 20V5M5.5 11 12 4.500l6.5 6.500"/>', bawahPanah: '<path d="M12 4v15M5.5 13l6.500 6.500 6.500-6.500"/>', kiri: '<path d="M20 12H5M11 5.5 4.500 12l6.500 6.500"/>', kanan: '<path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500"/>', putaran: '<path d="M19 8a8 8 0 1 0 1 6M20 3v5.500h-5.500"/>', bunga: '<circle cx="12" cy="12" r="2.600" fill="currentColor"/><circle cx="12" cy="6" r="3"/><circle cx="18" cy="12" r="3"/><circle cx="12" cy="18" r="3"/><circle cx="6" cy="12" r="3"/>',
    buku: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
    huruf: '<path d="M3 8c0 6 3.5 7.5 9 7.5S21 14 21 8"/><circle cx="12" cy="20" r="1.7" fill="currentColor"/>',
    tanya: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M9.7 9.2a2.3 2.3 0 1 1 3.2 2.1c-.6.3-.9.6-.9 1.2"/>',
    warna: '<path d="M12 3a9 9 0 1 0 0 18c1.8 0 2-1.4 1.3-2.5-.8-1.3 0-2.5 1.5-2.5H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="8" cy="10" r="1.2" fill="currentColor"/><circle cx="12.5" cy="7.5" r="1.2" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1.2" fill="currentColor"/>',
    istirahat: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    kotak: '<path d="M4 13 6.5 5h11L20 13v6H4z"/><path d="M4 13h5a3 3 0 0 0 6 0h5"/>',
    anak: '<circle cx="8.5" cy="8" r="3.5"/><path d="M2.5 20c0-4 2.5-6 6-6s6 2 6 6"/><path d="M15 5a3 3 0 0 1 0 6M17 14.5c2.5.5 4 2.3 4.5 5.5"/>',
    lain: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    ulang: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    putar: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
    henti: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
    kirim: '<path d="M4 12 20 4l-5 16-3.5-6.5z"/>', kamera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    hapus: '<path d="M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13"/>', hati: '<path d="M12 20S4 15 4 9.5A4 4 0 0 1 12 8a4 4 0 0 1 8 1.5C20 15 12 20 12 20z" fill="currentColor"/>',
    bintang: '<path d="m12 3 2.7 5.7 6.3.800-4.6 4.3 1.2 6.2-5.6-3-5.6 3 1.2-6.2L3 9.5l6.3-.8z" fill="currentColor"/>', lanjut: '<path d="M5 12h13M13 6l6 6-6 6"/>'
  };
  window.TARBIYA.ikon = (n) => '<svg class="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (J[n] || "") + "</svg>";
  document.querySelectorAll("[data-ikon]").forEach((e) => e.insertAdjacentHTML("afterbegin", window.TARBIYA.ikon(e.dataset.ikon)));
  /** Sarang madu: setiap bintang mengisi satu sel, sarang penuh menjadi satu tiket mewarnai. */
  window.TARBIYA.sarang = function (isi, total) {
    let s = ""; const n = total || 10;
    for (let i = 0; i < n; i++) { const x = 9 + Math.floor(i / 2) * 15.6 + (i % 2) * 7.8, y = i % 2 ? 23.5 : 10; s += '<path class="sel' + (i < isi ? " isi" : "") + '" d="M' + x + " " + (y - 8) + "l6.9 4v8l-6.9 4-6.9-4v-8z\"/>"; }
    return '<svg class="sarang" viewBox="0 0 ' + (Math.ceil(n / 2) * 15.6 + 10) + ' 34" role="img" aria-label="' + isi + " dari " + n + ' bintang menuju tiket mewarnai">' + s + "</svg>";
  };
})();
