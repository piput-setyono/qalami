/** Permintaan ke Apps Script, antrean luring tablet, dan backend tiruan untuk Mode Demo. */
window.TarbiyaAPI = (function () {
  const T = window.TARBIYA;

  async function panggil(action, isi) {
    if (T.demo) return demo(action, isi || {});
    const res = await fetch(T.GAS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // tanpa preflight CORS
      body: JSON.stringify({ ...(isi || {}), action, ruang: window.TarbiyaSinkron.ruang(), idToken: await window.TarbiyaSinkron.token() })
    });
    if (!res.ok) throw new Error("Server menjawab " + res.status);
    return res.json();
  }

  /* ---------- Antrean: catatan tidak hilang saat internet putus ---------- */
  const KUNCI = "tarbiya_v3_antrean";
  const baca = () => JSON.parse(localStorage.getItem(KUNCI) || "[]");
  const simpan = (a) => localStorage.setItem(KUNCI, JSON.stringify(a));
  let sibuk = false;
  function antre(action, isi) { const a = baca(); if (!a.some((x) => x.isi.idKejadian === isi.idKejadian)) { a.push({ action, isi }); simpan(a); } }
  const buang = (id) => simpan(baca().filter((x) => x.isi.idKejadian !== id));
  /** Dicatat dulu di antrean, dihapus setelah server menerima. Pengiriman ulang aman karena idKejadian sama. */
  async function catat(action, isi) {
    antre(action, isi);
    const r = await panggil(action, isi);
    if (r.ok || r.kode === "DATA") buang(isi.idKejadian);
    return r;
  }
  async function kirimAntrean() {
    if (sibuk) return 0;
    sibuk = true; let n = 0;
    try {
      for (const x of baca()) { const r = await panggil(x.action, x.isi); if (!r.ok && r.kode !== "DATA") break; buang(x.isi.idKejadian); n++; }
    } catch (e) { /* dicoba lagi nanti */ } finally { sibuk = false; }
    return n;
  }

  /* ---------- Backend tiruan ---------- */
  function demo(action, p) {
    const K = "tarbiya_v3_demo_db";
    const d = JSON.parse(localStorage.getItem(K) || "null") || { anak: [
      { id: "anak_tk", nama: "Adik", jenisKelamin: "", jenjang: "TK", kelas: "B", status: "Aktif" }, { id: "anak_mi", nama: "Kakak", jenisKelamin: "", jenjang: "MI", kelas: "2", status: "Aktif" }], log: [], tiket: [], kiriman: [] };
    const ringkas = () => {
      const anak = {};
      d.anak.forEach((a) => {
        const l = d.log.filter((x) => x.idAnak === a.id), jml = (k) => l.reduce((n, x) => n + x[k], 0);
        const total = jml("bintang") + jml("sabar"), terpakai = d.tiket.filter((x) => x.idAnak === a.id).reduce((n, x) => n + x.bintang, 0);
        anak[a.id] = { ...a, sesi: l.length, bintangBelajar: jml("bintang"), bintangSabar: jml("sabar"), totalBintang: total, saldo: total - terpakai, tiket: Math.floor((total - terpakai) / 10) };
      });
      return { hargaTiket: 10, durasiMenit: 15, peringatanMenit: 2, anak };
    };
    const semula = JSON.stringify(d), beres = (o) => { const kini = JSON.stringify(d); if (kini !== semula || !localStorage.getItem(K)) localStorage.setItem(K, kini); return { ok: true, ...o }; };
    const hari = new Date().toDateString();
    const aksi = {
      ping: () => beres({ peran: "demo" }),
      summary: () => beres({ summary: ringkas() }),
      children_list: () => beres({ anak: d.anak, tahunAjaran: "", setuju: true, utama: true, pengelola: false }),
      children_save: () => {
        if (!p.nama || !["TK", "MI", "SDIT"].includes(p.jenjang) || !p.kelas || !["L", "P"].includes(p.jenisKelamin)) return { ok: false, kode: "DATA", error: "Lengkapi nama, kelas, dan jenis kelamin." };
        const isi = { nama: p.nama, jenjang: p.jenjang, kelas: p.kelas, izinRekam: Boolean(p.izinRekam), jenisKelamin: p.jenisKelamin, status: p.status || "Aktif" };
        const lama = d.anak.find((a) => a.id === p.idAnak);
        if (lama) Object.assign(lama, isi); else d.anak.push({ id: "anak_" + p.idKejadian, ...isi });
        return beres({ anak: d.anak });
      },
      questions: () => beres({ questions: T.SOAL_DEMO[p.jenjang] || T.SOAL_DEMO.MI, draf: [] }),
      question_status: () => beres({}), mulai_nol: () => { const n = d.log.length; d.log = []; d.tiket = []; return beres({ diarsipkan: n, summary: ringkas() }); }, suara_daftar: () => beres({ aktif: false, suara: [], kustom: [] }),
      kirim_rekaman: () => { d.rekaman = { [p.idKejadian]: p.audio }; return beres({ namaFile: "contoh-demo.webm" }); },
      rekaman_ambil: () => d.rekaman && d.rekaman[p.idRekaman] ? beres({ audio: d.rekaman[p.idRekaman], namaFile: "contoh-demo.webm" }) : { ok: false, error: "Rekaman tidak ada." },
      rekaman_hapus: () => { d.rekaman = {}; return beres({}); },
      log_jawaban: () => {
        const sama = d.log.find((x) => x.id === p.idKejadian); if (sama) return beres({ bintang: sama.bintang, summary: ringkas() });
        const ulang = d.log.some((x) => x.idAnak === p.idAnak && x.idSoal === p.idSoal && x.auto && x.bintang > 0 && x.hari === hari);
        const bintang = ulang ? 0 : p.percobaan === 1 ? 3 : p.percobaan === 2 ? 2 : 1;
        d.log.push({ id: p.idKejadian, idAnak: p.idAnak, idSoal: p.idSoal, bintang, sabar: 0, auto: true, hari });
        return beres({ bintang, latihanUlang: ulang, summary: ringkas() });
      },
      log_progress: () => { const l = d.log.find((x) => x.id === p.idKejadian); if (l) Object.assign(l, { bintang: p.bintang, sabar: p.bintangSabar ? 1 : 0 }); else d.log.push({ id: p.idKejadian, idAnak: p.idAnak, idSoal: p.idSoal, bintang: p.bintang, sabar: p.bintangSabar ? 1 : 0, hari }); return beres({ summary: ringkas() }); },
      ticket_use: () => {
        if (!d.tiket.some((x) => x.id === p.idKejadian)) {
          if (p.jenis === "PAKAI" && ringkas().anak[p.idAnak].tiket < 1) return { ok: false, kode: "TIKET_HABIS", error: "Tiket belum cukup." };
          d.tiket.push({ id: p.idKejadian, idAnak: p.idAnak, bintang: p.jenis === "PAKAI" ? 10 : 0 });
        }
        return beres({ durasiMenit: 15, peringatanMenit: 2, summary: ringkas() });
      },
      kirim_tulisan: () => { d.foto = { ...(d.foto || {}), [p.idKejadian]: p.gambar }; Object.keys(d.foto).slice(0, -3).forEach((k) => delete d.foto[k]); return beres({ namaFile: "contoh-demo.jpg" }); },
      foto_ambil: () => d.foto && d.foto[p.idFoto] ? beres({ gambar: d.foto[p.idFoto], namaFile: "contoh-demo.jpg" }) : { ok: false, error: "Foto tidak ada." },
      submission_save: () => { d.kiriman.push(p); return beres({}); }
    };
    return aksi[action] ? aksi[action]() : { ok: false, error: "Tidak ada di Mode Demo." };
  }

  return { panggil, catat, kirimAntrean, jumlahAntrean: () => baca().length };
})();
