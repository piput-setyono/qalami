/**
 * Catatan belajar di Firebase. Layar menghitung bintang langsung dari sini, tanpa menunggu server.
 * Batas nilai dijaga aturan Firebase. Spreadsheet menerima salinannya lewat aksi log_sinkron.
 */
window.TarbiyaCatatan = (function () {
  const T = window.TARBIYA, S = window.TarbiyaSinkron, HARGA = 10;
  let log = {}, dasar = {}, kenal = [], ubah = null, jeda = 45000, jadwal = null, kabarSalin = null, siapkan;
  const lokal = new Map(), janji = new Map(), siap = new Promise((ok) => { siapkan = ok; });
  const semua = () => ({ ...log, ...Object.fromEntries(lokal) }), bulat = (n, a, b) => Math.max(a, Math.min(b, Math.floor(Number(n)) || 0));
  const beriTahu = () => ubah && ubah(ringkas());

  function mulai(f, pilihan) {
    ubah = f; jeda = (pilihan && pilihan.jeda) || jeda; kabarSalin = pilihan && pilihan.salin; let a = false, b = false; const cek = () => { if (a && b) { siapkan(); beriTahu(); } };
    S.pantauRingkasan((d) => { dasar = d || {}; b = true; cek(); });
    S.pantauLog((d) => { log = d || {}; lokal.forEach((x, id) => { if (log[id] && log[id].bintang === x.bintang && log[id].sabar === x.sabar) lokal.delete(id); }); const awal = !a; a = true; cek(); salin(awal ? 500 : jeda); });
  }
  /** Menyalin ke Spreadsheet. Beberapa perubahan berdekatan disalin sekaligus. */
  function salin(tunda) {
    if (T.demo || jadwal) return;
    jadwal = setTimeout(async () => {
      jadwal = null;
      try { const r = await window.TarbiyaAPI.panggil("log_sinkron"); if (!r.ok) throw new Error(r.error); if (kabarSalin) kabarSalin(r); } catch (e) { if (kabarSalin) kabarSalin(null); salin(60000); }
    }, tunda);
  }

  /** Jumlah = ringkasan catatan lama + semua catatan yang masih ada di log. */
  function ringkas() {
    const at = dasar.aturan || {}, harga = Math.max(1, Number(at.harga) || HARGA), anak = {}, kosong = () => ({ sesi: 0, bintangBelajar: 0, bintangSabar: 0, terpakai: 0 });
    kenal.forEach((id) => { anak[id] = kosong(); });
    Object.entries(dasar.anak || {}).forEach(([id, d]) => { anak[id] = { sesi: d.sesi || 0, bintangBelajar: d.bintang || 0, bintangSabar: d.sabar || 0, terpakai: d.terpakai || 0 }; });
    Object.values(semua()).forEach((x) => { const a = anak[x.anak] = anak[x.anak] || kosong(); if (x.tipe !== "Tiket") a.sesi++; a.bintangBelajar += x.bintang || 0; a.bintangSabar += x.sabar || 0; a.terpakai += x.terpakai || 0; });
    Object.values(anak).forEach((a) => { a.totalBintang = a.bintangBelajar + a.bintangSabar; a.saldo = Math.max(0, a.totalBintang - a.terpakai); a.tiket = Math.floor(a.saldo / harga); });
    return { hargaTiket: harga, durasiMenit: Number(at.durasi) || 15, peringatanMenit: Number(at.peringatan) || 2, anak };
  }
  const kenali = (a) => { kenal = (a || []).map((x) => x.id); };

  /** Langsung terlihat di layar ini, lalu dikirim. Bila ditolak, tampilan kembali seperti semula. */
  function tulis(id, ev) {
    lokal.set(id, ev); beriTahu();
    const p = S.tulisLog(id, ev).catch((e) => { lokal.delete(id); beriTahu(); throw e; }).finally(() => { if (janji.get(id) === p) janji.delete(id); });
    janji.set(id, p); return p;
  }
  const tenggat = (p) => Promise.race([p, new Promise((_, x) => setTimeout(() => x(new Error("Internet belum tersambung. Coba lagi sebentar.")), 8000))]);
  const hariIni = (w) => new Date(w + 7 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "");
  const ditolak = (e) => /permission/i.test(String((e && e.code) || "") + String((e && e.message) || ""));

  /** Jawaban benar pilihan ganda. Bintang penuh sekali sehari per soal, latihan ulang dicatat tanpa bintang. */
  async function jawaban(isi) {
    await Promise.race([siap, new Promise((ok) => setTimeout(ok, 1500))]);
    const lama = Object.entries(semua()).find(([, x]) => x.kirim === isi.idKejadian);
    if (lama) return { ok: true, ulang: true, bintang: lama[1].bintang, summary: ringkas(), tunggu: janji.get(lama[0]) || Promise.resolve() };
    const waktu = isi.waktu || S.sekarang(), hari = hariIni(waktu), soal = String(isi.idSoal).replace(/[.#$[\]/]/g, "_"), id = "pg-" + isi.idAnak + "-" + hari + "-" + soal, ulang = Boolean(semua()[id]);
    const percobaan = bulat(isi.percobaan, 1, 9), bintang = ulang ? 0 : percobaan === 1 ? 3 : percobaan === 2 ? 2 : 1, cadangan = "ul-" + isi.idKejadian;
    const ev = { anak: isi.idAnak, soal, kategori: String(isi.kategori || "Umum").slice(0, 40), tipe: "Pilihan Ganda", bintang, sabar: 0, percobaan, catatan: ulang ? "Latihan ulang" : "", waktu, hari, kirim: isi.idKejadian };
    const tunggu = tulis(ulang ? cadangan : id, ev).catch((e) => {
      if (ulang || !ditolak(e)) throw e;
      if (log[id] && log[id].kirim === isi.idKejadian) return; // ternyata sudah sampai sebelumnya
      return tulis(cadangan, { ...ev, bintang: 0, catatan: "Latihan ulang" });
    });
    return { ok: true, bintang, latihanUlang: ulang, summary: ringkas(), tunggu };
  }
  /** Nilai dari orang tua. ID yang sama mengganti nilai, tidak menambah. */
  async function nilai(isi) {
    await tenggat(siap); const lama = semua()[isi.idKejadian], ev = { anak: isi.idAnak, soal: String(isi.idSoal || "-"), kategori: isi.kategori || "Umum", tipe: isi.tipeAktivitas || "Penilaian", bintang: bulat(isi.bintang, 0, 3), sabar: isi.bintangSabar ? 1 : 0, catatan: String(isi.catatan || "").slice(0, 300), waktu: (lama && lama.waktu) || S.sekarang() };
    if (isi.idKirim) ev.kirim = isi.idKirim;
    await tenggat(tulis(isi.idKejadian, ev)); return { ok: true, summary: ringkas() };
  }
  async function tiket(isi) {
    await tenggat(siap); const r = ringkas(), a = r.anak[isi.idAnak], pakai = isi.jenis !== "HADIAH";
    if (!semua()[isi.idKejadian]) {
      if (pakai && (!a || a.tiket < 1)) return { ok: false, kode: "TIKET_HABIS", error: "Tiket belum cukup." };
      await tenggat(tulis(isi.idKejadian, { anak: isi.idAnak, soal: "-", kategori: pakai ? "PAKAI" : "HADIAH", tipe: "Tiket", bintang: 0, sabar: 0, terpakai: pakai ? r.hargaTiket : 0, durasi: r.durasiMenit, waktu: S.sekarang() }));
    }
    return { ok: true, durasiMenit: r.durasiMenit, peringatanMenit: r.peringatanMenit, summary: ringkas() };
  }
  return { mulai, kenali, ringkas, aksi: { log_jawaban: jawaban, log_progress: nilai, ticket_use: tiket, summary: async () => ({ ok: true, summary: ringkas() }) } };
})();
