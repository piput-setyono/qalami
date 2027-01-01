/**
 * Tanya-jawab. Jawaban hanya diambil dari kumpulan yang sudah disetujui orang tua, tanpa AI di layar anak.
 * BAWAAN adalah usulan awal: baru dipakai setelah disetujui di Remote.
 * Jawaban langsung hanya untuk kecocokan yang pasti. Bila hanya mirip, anak memilih sendiri pertanyaan yang dimaksud.
 */
(function (root) {
  const BAWAAN = [
    ["salat", "Ibadah", ["Kenapa kita harus salat?", "Kenapa harus salat", "Untuk apa kita salat?"], "Karena salat adalah perintah Allah dan cara kita berterima kasih kepada-Nya. Saat salat, hati kita jadi tenang dan dekat dengan Allah."],
    ["salat-lima", "Ibadah", ["Berapa kali salat wajib sehari?", "Berapa salat wajib dalam sehari?", "Apa saja salat lima waktu?", "Apa saja salat wajib?"], "Salat wajib ada lima waktu: Subuh, Zuhur, Asar, Magrib, dan Isya."],
    ["wudu", "Ibadah", ["Kenapa harus wudu sebelum salat?", "Kenapa kita wudu?", "Untuk apa wudu?"], "Supaya kita suci dan bersih saat menghadap Allah. Wudu adalah syarat sebelum salat."],
    ["puasa", "Ibadah", ["Kenapa kita puasa?", "Kenapa harus puasa Ramadan?", "Untuk apa kita puasa?"], "Karena Allah memerintahkan puasa di bulan Ramadan. Puasa melatih kita sabar dan ikut merasakan laparnya orang yang kekurangan."],
    ["zakat", "Ibadah", ["Apa itu zakat?", "Zakat itu apa?"], "Zakat adalah sebagian harta yang wajib diberikan kepada orang yang berhak, misalnya fakir dan miskin. Zakat membersihkan harta kita."],
    ["rukun-islam", "Akidah", ["Apa saja rukun Islam?", "Sebutkan rukun Islam", "Rukun Islam ada berapa?"], "Rukun Islam ada lima: syahadat, salat, zakat, puasa Ramadan, dan haji bagi yang mampu."],
    ["rukun-iman", "Akidah", ["Apa saja rukun iman?", "Sebutkan rukun iman", "Rukun iman ada berapa?"], "Rukun iman ada enam: iman kepada Allah, malaikat, kitab-kitab, para rasul, hari akhir, serta qada dan qadar."],
    ["cipta-allah", "Akidah", ["Siapa yang menciptakan Allah?", "Allah diciptakan siapa?"], "Allah tidak diciptakan oleh siapa pun. Allah sudah ada tanpa awal, dan Allah yang menciptakan semuanya."],
    ["lihat-allah", "Akidah", ["Kenapa kita tidak bisa melihat Allah?", "Kenapa Allah tidak kelihatan?"], "Mata kita di dunia tidak mampu melihat Allah. Tapi kita bisa mengenal Allah lewat ciptaan-Nya, seperti langit, bunga, dan diri kita sendiri."],
    ["malaikat", "Akidah", ["Apa itu malaikat?", "Malaikat itu apa?", "Siapa malaikat itu?"], "Malaikat adalah makhluk Allah yang diciptakan dari cahaya. Malaikat selalu taat kepada Allah."],
    ["jumlah-malaikat", "Akidah", ["Berapa malaikat yang wajib kita ketahui?", "Ada berapa malaikat yang wajib diketahui?"], "Ada sepuluh malaikat yang wajib kita ketahui, misalnya Jibril yang menyampaikan wahyu."],
    ["doa", "Ibadah", ["Kenapa kita harus berdoa?", "Untuk apa kita berdoa?"], "Karena kita membutuhkan pertolongan Allah. Allah senang mendengar hamba-Nya berdoa."],
    ["bismillah", "Adab", ["Kenapa baca bismillah sebelum makan?", "Kenapa harus bismillah sebelum makan?"], "Supaya makanan kita berkah dan kita ingat bahwa makanan itu rezeki dari Allah."],
    ["tangan-kanan", "Adab", ["Kenapa makan harus pakai tangan kanan?", "Kenapa makan tidak boleh pakai tangan kiri?"], "Karena Rasulullah mengajarkan kita makan dan minum dengan tangan kanan. Itu adab yang baik."],
    ["salam", "Adab", ["Apa arti assalamualaikum?", "Assalamualaikum artinya apa?"], "Artinya: semoga keselamatan tercurah untukmu. Jadi saat memberi salam, kita sedang mendoakan orang lain."],
    ["bohong", "Adab", ["Kenapa tidak boleh bohong?", "Kenapa kita tidak boleh berbohong?"], "Karena berbohong itu dosa dan membuat orang tidak percaya lagi. Jujur membuat hati kita tenang."],
    ["orang-tua", "Adab", ["Kenapa harus hormat kepada ayah dan ibu?", "Kenapa harus nurut sama orang tua?", "Kenapa harus berbakti kepada orang tua?"], "Karena Ayah dan Ibu sudah merawat kita dengan sayang. Allah juga memerintahkan kita berbakti kepada orang tua."],
    ["sedekah", "Adab", ["Kenapa kita harus sedekah?", "Kenapa harus berbagi?", "Kenapa kita harus bersedekah?"], "Karena berbagi membuat orang lain senang dan mendapat pahala dari Allah. Senyum kepada teman juga termasuk sedekah."],
    ["quran", "Al-Quran", ["Apa itu Al-Quran?", "Al-Quran itu apa?"], "Al-Quran adalah kitab suci umat Islam, firman Allah yang diturunkan kepada Nabi Muhammad lewat Malaikat Jibril."],
    ["jumlah-surat", "Al-Quran", ["Berapa jumlah surat dalam Al-Quran?", "Ada berapa surat di Al-Quran?"], "Al-Quran terdiri dari 114 surat dan 30 juz. Yuk, hafalkan sedikit demi sedikit."],
    ["tajwid", "Al-Quran", ["Apa itu tajwid?", "Tajwid itu apa?", "Kenapa harus belajar tajwid?"], "Tajwid adalah ilmu cara membaca Al-Quran dengan benar, supaya setiap huruf keluar dari tempatnya."],
    ["jumlah-hijaiyah", "Al-Quran", ["Berapa jumlah huruf hijaiyah?", "Huruf hijaiyah ada berapa?"], "Huruf hijaiyah ada 28, dari alif sampai ya. Ada juga yang menghitung hamzah sendiri, sehingga menjadi 29."],
    ["hafal", "Belajar", ["Bagaimana cara cepat hafal surat?", "Bagaimana cara menghafal Al-Quran?", "Bagaimana supaya cepat hafal?"], "Dengarkan ayatnya beberapa kali, tirukan pelan-pelan, lalu ulangi setiap hari. Sedikit tapi rutin lebih mudah diingat."],
    ["nabi-terakhir", "Kisah", ["Siapa nabi terakhir?", "Nabi terakhir siapa?"], "Nabi terakhir adalah Nabi Muhammad, utusan Allah untuk seluruh manusia."],
    ["nabi-25", "Kisah", ["Berapa nabi yang wajib kita ketahui?", "Ada berapa nabi yang wajib diketahui?"], "Ada 25 nabi dan rasul yang wajib kita ketahui, dari Nabi Adam sampai Nabi Muhammad."],
    ["nabi-pertama", "Kisah", ["Siapa nabi pertama?", "Siapa manusia pertama?"], "Nabi dan manusia pertama adalah Nabi Adam."],
    ["yunus", "Kisah", ["Siapa nabi yang ditelan ikan?", "Nabi siapa yang ditelan ikan paus?"], "Nabi Yunus. Di dalam perut ikan besar, Nabi Yunus terus berdoa sampai Allah menyelamatkannya."],
    ["nuh", "Kisah", ["Siapa nabi yang membuat kapal?", "Siapa nabi yang membuat perahu besar?"], "Nabi Nuh. Allah memerintahkan Nabi Nuh membuat kapal besar untuk menyelamatkan orang beriman dari banjir."],
    ["ortu-nabi", "Kisah", ["Siapa nama ayah dan ibu Nabi Muhammad?", "Siapa orang tua Nabi Muhammad?"], "Ayah Nabi Muhammad bernama Abdullah dan ibunya bernama Aminah."],
    ["lahir-nabi", "Kisah", ["Di mana Nabi Muhammad lahir?", "Nabi Muhammad lahir di mana?"], "Nabi Muhammad lahir di kota Makkah."],
    ["kakbah", "Kisah", ["Apa itu Kakbah?", "Kakbah itu apa?"], "Kakbah adalah bangunan suci di Makkah. Umat Islam di seluruh dunia menghadap ke Kakbah saat salat."],
    ["lebah", "Alam", ["Kenapa lebah membuat madu?", "Kenapa lebah punya madu?"], "Lebah mengumpulkan cairan manis dari bunga, lalu mengolahnya menjadi madu untuk persediaan makanan di sarangnya."],
    ["daun", "Alam", ["Kenapa daun berwarna hijau?", "Kenapa daun hijau?"], "Karena daun punya zat hijau bernama klorofil. Zat itu membantu tumbuhan membuat makanan dengan bantuan cahaya matahari."],
    ["langit", "Alam", ["Kenapa langit berwarna biru?", "Kenapa langit biru?"], "Cahaya matahari terdiri dari banyak warna. Saat melewati udara, warna biru paling banyak tersebar, jadi langit tampak biru."],
    ["hujan", "Alam", ["Kenapa bisa hujan?", "Kenapa ada hujan?", "Bagaimana hujan terjadi?"], "Air laut dan sungai menguap ke langit, berkumpul menjadi awan, lalu turun sebagai hujan. Hujan adalah rezeki dari Allah."],
    ["siang-malam", "Alam", ["Kenapa ada siang dan malam?", "Bagaimana siang dan malam terjadi?"], "Karena bumi berputar. Bagian yang menghadap matahari mengalami siang, dan bagian sebaliknya mengalami malam."],
    ["pelangi", "Alam", ["Kenapa ada pelangi?", "Bagaimana pelangi terjadi?"], "Pelangi muncul saat cahaya matahari melewati titik-titik air hujan, lalu terurai menjadi banyak warna."],
    ["es", "Alam", ["Kenapa es mencair?", "Kenapa es batu mencair?"], "Karena es menerima panas dari udara di sekitarnya, sehingga berubah menjadi air."],
    ["akar", "Alam", ["Apa fungsi akar?", "Apa guna akar tumbuhan?", "Untuk apa akar pohon?"], "Akar menyerap air dan zat makanan dari tanah, dan membuat tumbuhan berdiri kuat."],
    ["gigi", "Kesehatan", ["Kenapa harus sikat gigi?", "Kenapa kita harus gosok gigi?"], "Supaya sisa makanan dan kuman hilang, sehingga gigi tidak berlubang. Sikat gigi pagi dan sebelum tidur ya."],
    ["tidur", "Kesehatan", ["Kenapa kita harus tidur?", "Kenapa tidak boleh tidur malam-malam?", "Kenapa tidak boleh begadang?"], "Saat tidur, tubuh kita beristirahat dan tumbuh. Tidur cukup membuat kita segar dan mudah belajar besok."],
    ["belajar", "Belajar", ["Kenapa kita harus belajar?", "Kenapa harus sekolah?", "Untuk apa kita belajar?"], "Supaya kita punya ilmu dan bisa bermanfaat untuk orang lain. Menuntut ilmu juga termasuk ibadah."],
    ["perkalian", "Belajar", ["Apa itu perkalian?", "Perkalian itu apa?"], "Perkalian adalah penjumlahan yang berulang. Contohnya 3 kali 2 berarti 2 tambah 2 tambah 2, hasilnya 6."]
  ].map(([id, kategori, tanya, jawab]) => ({ id: "b-" + id, kategori, tanya, jawab, sumber: "bawaan" }));

  const SAMA = { sholat: "salat", shalat: "salat", solat: "salat", sembahyang: "salat", wudhu: "wudu", wudlu: "wudu", dzuhur: "zuhur", duhur: "zuhur", mengapa: "kenapa", knp: "kenapa", napa: "kenapa", ngapain: "kenapa", gimana: "bagaimana", gmn: "bagaimana", caranya: "cara", brp: "berapa", jumlah: "berapa", jumlahnya: "berapa", alquran: "quran", qur: "quran", kuran: "quran", surah: "surat", surahnya: "surat", ramadhan: "ramadan", kaabah: "kakbah", kabah: "kakbah", bapak: "ayah", papa: "ayah", abi: "ayah", mama: "ibu", bunda: "ibu", umi: "ibu", ummi: "ibu", nggak: "tidak", gak: "tidak", ga: "tidak", enggak: "tidak", tak: "tidak", gosok: "sikat", guna: "fungsi", gunanya: "fungsi", artinya: "arti", bikin: "buat", membuat: "buat", berbohong: "bohong", bersedekah: "sedekah", berpuasa: "puasa", berdoa: "doa", berwudu: "wudu", berwarna: "warna", warnanya: "warna", menghafal: "hafal", hapal: "hafal", menghapal: "hafal", menciptakan: "cipta", diciptakan: "cipta", pencipta: "cipta", melihat: "lihat", kelihatan: "lihat", terlihat: "lihat", mencair: "cair", meleleh: "cair", perahu: "kapal", terjadi: "ada", terjadinya: "ada", bisa: "ada", muncul: "ada", namanya: "nama", pohon: "tumbuhan", tanaman: "tumbuhan", mengetahui: "tahu", diketahui: "tahu", ketahui: "tahu", supaya: "cara" };
  const BUANG = new Set("itu ini yang dan di ke dari sih ya dong kok kan kah lah nya kita aku saya kamu orang adalah ada harus untuk apa pada dengan dalam sama kepada para pakai sebutkan saja al deh tuh punya sebuah nama tolong jelaskan mau tahu tanya bolehkah".split(" "));
  const TANYA = ["kenapa", "bagaimana", "berapa", "siapa", "kapan", "mana"];
  function kata(t) {
    const d = String(t || "").toLowerCase().replace(/['’`]/g, "").replace(/al[\s-]+qur?an/g, "quran").replace(/ka[\s-]?bah/g, "kakbah").replace(/orang ?tua/g, "orangtua").replace(/assalamu ?alaikum/g, "assalamualaikum").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean)
      .map((x) => SAMA[x] || x).map((x) => x.length > 5 && /(nya|kah|lah)$/.test(x) && !/^(masalah|sekolah|akidah)$/.test(x) ? x.slice(0, -3) : x).map((x) => SAMA[x] || x);
    return d;
  }
  function uraikan(t) { const d = kata(t), isi = new Set(d.filter((x) => !BUANG.has(x) && !TANYA.includes(x))); return { jenis: TANYA.find((x) => d.includes(x)) || (/\b(untuk apa)\b/i.test(t) ? "kenapa" : "apa"), isi }; }
  /** Semua kata penting harus ada di kedua sisi, dan jenis pertanyaannya harus sama. */
  function cari(teks, daftar) {
    const q = uraikan(teks); if (!q.isi.size) return null; let baik = null, nilai = 0;
    daftar.forEach((e) => [].concat(e.tanya).forEach((v) => {
      const u = uraikan(v); if (!u.isi.size || u.jenis !== q.jenis || u.isi.has("tidak") !== q.isi.has("tidak")) return; let sama = 0; q.isi.forEach((x) => { if (u.isi.has(x)) sama++; });
      const n = 2 * sama / (q.isi.size + u.isi.size); if (sama === q.isi.size || sama === u.isi.size ? n > nilai : false) { nilai = n; baik = e; }
    }));
    return nilai >= 0.8 ? baik : null;
  }
  const potongan = (x) => { const y = "^" + x + "$", s = new Set(); for (let i = 0; i < y.length - 1; i++) s.add(y.slice(i, i + 2)); return s; };
  /** Kemiripan dua kata 0 sampai 1, tahan salah ketik dan imbuhan. */
  function mirip(a, b) {
    if (a === b) return 1; if (a.length < 4 || b.length < 4) return 0; if (a.includes(b) || b.includes(a)) return 0.85;
    const x = potongan(a), y = potongan(b); let n = 0; x.forEach((z) => { if (y.has(z)) n++; }); n = 2 * n / (x.size + y.size); return n >= 0.6 ? n : 0;
  }
  /** Pertanyaan yang mirip, paling banyak n, dari yang paling dekat. Dipakai untuk bertanya balik "maksudmu yang mana?". */
  function dekat(teks, daftar, n) {
    const q = uraikan(teks), Q = [...q.isi].filter((x) => x !== "tidak" && !TANYA.some((y) => mirip(x, y) >= 0.6)); if (!Q.length) return []; const hasil = [];
    const semua = daftar.map((e) => [].concat(e.tanya).map(uraikan)), muncul = (k) => semua.filter((v) => v.some((u) => u.isi.has(k))).length, berat = (k) => 1 / (1 + Math.log(Math.max(1, muncul(k)))); // kata yang ada di banyak pertanyaan kurang menentukan
    daftar.forEach((e, i) => { let baik = 0; semua[i].forEach((u) => {
      const U = [...u.isi].filter((x) => x !== "tidak"); if (!U.length) return; const sisi = (A, B) => { let s = 0, t = 0; A.forEach((a) => { const w = berat(a); t += w; s += w * Math.max(...B.map((b) => mirip(a, b))); }); return s / t; };
      const p = sisi(Q, U), r = sisi(U, Q); baik = Math.max(baik, p && r ? 0.55 * p + 0.35 * r + (u.jenis === q.jenis ? 0.1 : 0) : 0);
    }); if (baik >= 0.42) hasil.push([baik, e]); });
    hasil.sort((a, b) => b[0] - a[0]); return hasil.filter((x) => x[0] >= hasil[0][0] - 0.3).slice(0, n || 3).map((x) => x[1]);
  }
  /** Jawaban yang membocorkan kunci soal yang sedang tampil tidak diberikan. */
  function bocor(jawab, soal) {
    if (!soal || String(soal.Tipe_Soal || "").toLowerCase() !== "pilihan_ganda") return false; const k = kata(soal.Jawaban_Benar).join(" "); return k.length > 0 && (" " + kata(jawab).join(" ") + " ").includes(" " + k + " ");
  }
  root.TarbiyaTanyaJawab = { BAWAAN, cari, dekat, bocor, lain: (x) => Object.values(x.lain || {}).map(String) };
})(typeof window === "undefined" ? globalThis : window);
