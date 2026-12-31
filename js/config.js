/**
 * TARBIYA v3 — konfigurasi publik.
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
    thoriq: { nama: "Thoriq", sifat: "Jujur & bersemangat", pose: ["idle", "talk", "happy", "encourage", "calm"], laju: 1.0, nada: 0.95 },
    yasiro: { nama: "Yasiro", sifat: "Penyayang & lemah lembut", pose: ["idle", "talk", "happy", "encourage", "calm"], laju: 0.92, nada: 1.15 },
    bibi: { nama: "Bibi", sifat: "Ceria & lucu", pose: ["idle", "talk", "happy", "encourage", "sleep"], laju: 1.08, nada: 1.35 }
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
        ID: "TK-HIJ-001", Kategori: "Hijaiyah", Level: 1, Maskot: "yasiro", Tipe_Soal: "pilihan_ganda",
        Pertanyaan_Teks: "Manakah huruf Ba yang punya satu titik di bawah?", Teks_Arab: "ب",
        Opsi_A: "أ", Opsi_B: "ب", Opsi_C: "ت", Jawaban_Benar: "ب",
        Instruksi_Suara: "Yuk kita cari huruf Ba! Ingat ya, titiknya satu di bawah.",
        URL_Audio_Cache: "", Tampilkan_Arab: "Tidak", Petunjuk: "Cari huruf yang titiknya satu dan ada di bawah."
      },
      {
        ID: "TK-HAF-001", Kategori: "Hafalan_Pendek", Level: 1, Maskot: "yasiro", Tipe_Soal: "suara_setor",
        Pertanyaan_Teks: "Dengarkan murottal ayat 1 Surat Al-Ikhlas, lalu bacakan ayat 1 dan 2 di depan Ayah/Bunda!",
        Teks_Arab: "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ",
        Opsi_A: "", Opsi_B: "", Opsi_C: "", Jawaban_Benar: "Setor ke Juri",
        Instruksi_Suara: "Pelan-pelan saja ya sayang, ayo dengarkan murottalnya lalu bacakan Surat Al-Ikhlas.",
        URL_Audio_Cache: "https://everyayah.com/data/Alafasy_128kbps/112001.mp3"
      },
      {
        ID: "TK-TUL-001", Kategori: "Menulis_Huruf", Level: 1, Maskot: "bibi", Tipe_Soal: "menulis_kanvas",
        Pertanyaan_Teks: "Ikuti terbangnya Bibi untuk menebalkan huruf Alif lurus dari atas ke bawah!",
        Teks_Arab: "أ", Opsi_A: "", Opsi_B: "", Opsi_C: "", Jawaban_Benar: "Koreksi Kanvas/Juri",
        Instruksi_Suara: "Bzzz! Ikuti arah terbang Bibi dari atas lurus ke bawah untuk menulis huruf Alif ya!",
        URL_Audio_Cache: ""
      }
    ],
    MI: [
      {
        ID: "MI-QRN-001", Kategori: "Sambung_Ayat", Level: 1, Maskot: "thoriq", Tipe_Soal: "suara_setor",
        Pertanyaan_Teks: "Dengarkan ayat 1 Surat An-Naba dari EveryAyah, lalu sambung ayat 2 dan 3!",
        Teks_Arab: "عَمَّ يَتَسَاءَلُونَ", Opsi_A: "", Opsi_B: "", Opsi_C: "",
        Jawaban_Benar: "عَنِ النَّبَإِ الْعَظِيمِ ۝ الَّذِي هُمْ فِيهِ مُخْتَلِفُونَ",
        Instruksi_Suara: "Semangat! Dengarkan murottalnya, lalu sambung ayat kedua dan ketiga Surat An-Naba ya!",
        URL_Audio_Cache: "https://everyayah.com/data/Alafasy_128kbps/078001.mp3"
      },
      {
        ID: "MI-QRN-002", Kategori: "Sambung_Ayat", Level: 2, Maskot: "thoriq", Tipe_Soal: "pilihan_ganda",
        Pertanyaan_Teks: "Dengarkan ayat pertama QS. Ad-Duha, lalu pilih ayat lanjutannya!",
        Teks_Arab: "وَالضُّحَىٰ",
        Opsi_A: "وَاللَّيْلِ إِذَا سَجَىٰ", Opsi_B: "وَاللَّيْلِ إِذَا يَغْشَىٰ", Opsi_C: "وَالْقَمَرِ إِذَا تَلَاهَا",
        Jawaban_Benar: "وَاللَّيْلِ إِذَا سَجَىٰ",
        Instruksi_Suara: "Yuk fokus, dengarkan murottal ayat pertama Surat Ad-Duha lalu pilih lanjutannya!",
        URL_Audio_Cache: "https://everyayah.com/data/Alafasy_128kbps/093001.mp3"
      },
      {
        ID: "MI-TJW-001", Kategori: "Tajwid", Level: 1, Maskot: "thoriq", Tipe_Soal: "pilihan_ganda",
        Pertanyaan_Teks: "Huruf Qalqalah disingkat BA-JU-DI-TO-QO. Manakah yang termasuk huruf Qalqalah?",
        Teks_Arab: "", Opsi_A: "Mim (م)", Opsi_B: "Qaf (ق)", Opsi_C: "Sin (س)", Jawaban_Benar: "Qaf (ق)", Petunjuk: "Perhatikan suku kata terakhir di BA-JU-DI-TO-QO.",
        Instruksi_Suara: "Ingat rumus BA-JU-DI-TO-QO! Mana di antara pilihan ini yang termasuk huruf Qalqalah?",
        URL_Audio_Cache: ""
      },
      {
        ID: "MI-TUL-001", Kategori: "Menulis_Arab_Latin", Level: 2, Maskot: "thoriq", Tipe_Soal: "menulis_buku",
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
  const m = window.TARBIYA.MASKOT[id] ? id : "yasiro";
  const p = window.TARBIYA.MASKOT[m].pose.includes(pose) ? pose : "idle";
  return "assets/mascots/" + m + "_" + p + ".webp";
};
/** Teman anak: Yasiro untuk anak perempuan, Thoriq untuk anak laki-laki. */
window.TARBIYA.temanAnak = function (anak) {
  if (anak && anak.jenisKelamin === "P") return "yasiro";
  if (anak && anak.jenisKelamin === "L") return "thoriq";
  return anak && anak.jenjang === "MI" ? "thoriq" : "yasiro";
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
