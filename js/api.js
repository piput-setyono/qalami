/** Permintaan ke Apps Script, antrean luring tablet, dan backend tiruan untuk Mode Demo. */
window.TarbiyaAPI = (function () {
  const T = window.TARBIYA;

  const C = window.TarbiyaCatatan;

  async function panggil(action, isi) {
    if (Object.prototype.hasOwnProperty.call(C.aksi, action)) return C.aksi[action](isi || {}); // nilai dan tiket langsung ke Firebase
    const r = T.demo ? demo(action, isi || {}) : await minta(action, isi); if (r.ok && r.anak) C.kenali(r.anak); return r;
  }
  async function minta(action, isi) {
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
    if (r.tunggu) r.tunggu.then(() => buang(isi.idKejadian), () => {}); // bintang tampil dulu, antrean dihapus setelah Firebase menerima
    else if (r.ok || r.kode === "DATA") buang(isi.idKejadian);
    return r;
  }
  async function kirimAntrean() {
    if (sibuk) return 0;
    sibuk = true; let n = 0;
    try {
      for (const x of baca()) { const r = await panggil(x.action, x.isi); if (r.tunggu) await Promise.race([r.tunggu, new Promise((_, x) => setTimeout(x, 10000))]); else if (!r.ok && r.kode !== "DATA") break; buang(x.isi.idKejadian); n++; }
    } catch (e) { /* dicoba lagi nanti */ } finally { sibuk = false; }
    return n;
  }

  /* ---------- Backend tiruan ---------- */
  function demo(action, p) {
    const K = "tarbiya_v3_demo_db";
    const d = JSON.parse(localStorage.getItem(K) || "null") || { anak: [
      { id: "anak_tk", nama: "Adik", jenisKelamin: "", jenjang: "TK", kelas: "B", status: "Aktif" }, { id: "anak_mi", nama: "Kakak", jenisKelamin: "", jenjang: "MI", kelas: "2", status: "Aktif" }], kiriman: [] };
    const semula = JSON.stringify(d), beres = (o) => { const kini = JSON.stringify(d); if (kini !== semula || !localStorage.getItem(K)) localStorage.setItem(K, kini); return { ok: true, ...o }; };
    const aksi = {
      ping: () => beres({ peran: "demo" }),
      children_list: () => beres({ anak: d.anak, tahunAjaran: "", setuju: true, utama: true, pengelola: false }),
      children_save: () => {
        if (!p.nama || !["TK", "MI", "SDIT"].includes(p.jenjang) || !p.kelas || !["L", "P"].includes(p.jenisKelamin)) return { ok: false, kode: "DATA", error: "Lengkapi nama, kelas, dan jenis kelamin." };
        const isi = { nama: p.nama, jenjang: p.jenjang, kelas: p.kelas, izinRekam: Boolean(p.izinRekam), jenisKelamin: p.jenisKelamin, status: p.status || "Aktif" };
        const lama = d.anak.find((a) => a.id === p.idAnak);
        if (lama) Object.assign(lama, isi); else d.anak.push({ id: "anak_" + p.idKejadian, ...isi });
        return beres({ anak: d.anak });
      },
      questions: () => beres({ questions: T.SOAL_DEMO[p.jenjang] || T.SOAL_DEMO.MI, draf: [] }),
      question_status: () => beres({}), soal_simpan: () => ({ ok: false, kode: "DATA", error: "Mode Demo tidak menyimpan soal." }), mulai_nol: () => { return beres({ diarsipkan: window.TarbiyaSinkron.kosongkanLogDemo() }); }, suara_daftar: () => beres({ aktif: false, suara: [], kustom: [], huruf: {} }),
      kirim_rekaman: () => { d.rekaman = { [p.idKejadian]: p.audio }; return beres({ namaFile: "contoh-demo.webm" }); },
      rekaman_ambil: () => d.rekaman && d.rekaman[p.idRekaman] ? beres({ audio: d.rekaman[p.idRekaman], namaFile: "contoh-demo.webm" }) : { ok: false, error: "Rekaman tidak ada." },
      rekaman_hapus: () => { d.rekaman = {}; return beres({}); },
      kirim_tulisan: () => { d.foto = { ...(d.foto || {}), [p.idKejadian]: p.gambar }; Object.keys(d.foto).slice(0, -3).forEach((k) => delete d.foto[k]); return beres({ namaFile: "contoh-demo.jpg" }); },
      foto_ambil: () => d.foto && d.foto[p.idFoto] ? beres({ gambar: d.foto[p.idFoto], namaFile: "contoh-demo.jpg" }) : { ok: false, error: "Foto tidak ada." },
      tj_draf: () => beres({ bisa: true, jawaban: "Contoh draf di Mode Demo. Periksa dan ubah dulu sebelum dikirim." }),
      submission_save: () => { d.kiriman.push(p); return beres({}); }
    };
    return aksi[action] ? aksi[action]() : { ok: false, error: "Tidak ada di Mode Demo." };
  }

  return { panggil, catat, kirimAntrean, jumlahAntrean: () => baca().length };
})();
