/**
 * Suara maskot. Rekaman TTS yang sudah dibuat orang tua diputar lebih dulu.
 * Bila belum ada, dipakai suara browser berbahasa Indonesia.
 */
window.TarbiyaSuara = (function () {
  const T = window.TARBIYA, API = window.TarbiyaAPI, peta = new Map(), siapPutar = new Map();
  let giliran = 0, ctx = null, sumber = null, memuat = null;
  const versi = new Map(); // berubah bila ucapan dibuat ulang, supaya rekaman lama di perangkat tidak dipakai
  let huruf = {}; // rekaman manusia untuk nama huruf hijaiyah
  const asli = new Set(); // rekaman manusia diputar tanpa mengubah tinggi nada
  const kunci = (maskot, teks) => maskot + "|" + teks;

  /** Dipanggil dari sentuhan pertama, karena browser menahan suara sebelum itu. */
  function siapkan() {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { /* tidak didukung */ }
    if ("speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(" "));
  }
  async function simpanan() { try { return await caches.open("tarbiya-suara-v1"); } catch (e) { return null; } }
  async function ambil(id) {
    if (siapPutar.has(id)) return siapPutar.get(id);
    const c = await simpanan(), alamat = "./suara-maskot/" + id + (versi.get(id) ? "-" + versi.get(id) : ""); let isi = c && await c.match(alamat);
    if (!isi) {
      const r = await API.panggil("suara_ambil", { id }); if (!r.ok) throw new Error(r.error);
      const b = Uint8Array.from(atob(r.audio), (x) => x.charCodeAt(0)); isi = new Response(b, { headers: { "Content-Type": "audio/wav" } });
      if (c) await c.put(alamat, isi.clone()).catch(() => {});
    }
    const data = await isi.arrayBuffer(); siapPutar.set(id, data); return data;
  }
  /* Daftar suara terakhir disimpan di perangkat, karena server butuh belasan detik untuk mengirimkannya. */
  const DAFTAR = "qalami_suara_daftar", ruangKini = () => (window.TarbiyaSinkron && window.TarbiyaSinkron.ruang()) || "";
  function pasangDaftar(r) {
    peta.clear(); asli.clear(); r.suara.forEach((x) => { if (versi.get(x.id) !== x.v) { versi.set(x.id, x.v); siapPutar.delete(x.id); [...olahan.keys()].forEach((k) => { if (k.startsWith(x.id + "|")) olahan.delete(k); }); } peta.set(kunci(x.maskot, x.teks), x.id); if (x.asli) asli.add(x.id); }); huruf = r.huruf || {};
  }
  const sebaris = async (ids, n) => { const a = [...new Set(ids)]; await Promise.all(Array.from({ length: n }, async () => { while (a.length) await ambil(a.shift()).catch(() => {}); })); };
  const idPembuka = () => Object.keys(T.UCAPAN).filter((k) => /^buka/.test(k)).sort((a, b) => /[56]$/.test(b) - /[56]$/.test(a)).flatMap((k) => Object.entries(T.UCAPAN[k]).map(([m, t]) => peta.get(kunci(m, T.bersihUcap(t))))).filter(Boolean);
  let pembukaSiap = null;
  /** Selesai saat semua suara pembuka yang ada sudah terunduh, atau saat waktunya habis. */
  function siapPembuka(ms) { return Promise.race([pembukaSiap || Promise.resolve(), new Promise((ok) => setTimeout(ok, ms))]); }
  /** Mengunduh semua suara di belakang layar. Suara pembuka didahulukan. */
  function muat() {
    if (memuat) return memuat;
    if (!peta.size) try { const s = JSON.parse(localStorage.getItem(DAFTAR) || "null"); if (s && s.ruang === ruangKini()) pasangDaftar(s); } catch (e) { /* daftar lama rusak */ }
    const daftar = API.panggil("suara_daftar").catch(() => ({ ok: false })), lama = idPembuka();
    pembukaSiap = (async () => { if (lama.length) await sebaris(lama, 4); else { const r = await daftar; if (r.ok) { pasangDaftar(r); await sebaris(idPembuka(), 4); } } })();
    memuat = (async () => {
      try {
        const r = await daftar; if (!r.ok) return;
        pasangDaftar(r); try { localStorage.setItem(DAFTAR, JSON.stringify({ ruang: ruangKini(), suara: r.suara, huruf: r.huruf })); } catch (e) { /* penyimpanan penuh */ }
        await sebaris(idPembuka(), 4); await sebaris(r.suara.map((x) => x.id).concat(Object.values(huruf)), 2);
      } catch (e) { /* suara browser tetap dipakai */ } finally { memuat = null; }
    })();
    return memuat;
  }
  const tunggu = (p, ms) => Promise.race([p, new Promise((_, x) => setTimeout(() => x(new Error("lama")), ms))]);

  function diam() { giliran++; robotBicara = null; naskahBerjalan.forEach((s) => { try { s.stop(); } catch (e) { /* selesai */ } }); naskahBerjalan = []; if (sumber) { try { sumber.stop(); } catch (e) { /* sudah selesai */ } sumber = null; } if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  /* ---------- Suara kecil: nada dan warna suara TTS dinaikkan di perangkat, lamanya tetap ---------- */
  let nada = {}; const olahan = new Map();
  const tinggiNada = (maskot) => Math.max(1, Math.min(1.6, Number(nada[maskot]) || T.MASKOT[maskot]?.tinggi || 1));
  function aturNada(n) { nada = n || {}; }
  /** Memanjangkan suara k kali tanpa mengubah nada (WSOLA), lalu dibaca k kali lebih cepat sehingga nadanya naik. */
  function kecilkan(d, L, k) {
    const N = Math.round(L * 0.03) * 2, H = N / 2, cari = Math.round(L * 0.009), luar = new Float32Array(Math.ceil(d.length * k) + N), jendela = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); let lalu = 0;
    for (let o = 0; o < d.length * k; o += H) {
      const pas = Math.round(o / k); let p = pas;
      if (o) { // geser sedikit agar gelombangnya menyambung mulus dengan potongan sebelumnya
        const sambung = lalu + H; let baik = -Infinity;
        for (let g = -cari; g <= cari; g += 2) { const a = pas + g; if (a < 0) continue; let s = 0, e = 1e-6; for (let i = 0; i < H; i += 4) { const x = d[a + i] || 0; s += x * (d[sambung + i] || 0); e += x * x; } s /= Math.sqrt(e); if (s > baik) { baik = s; p = a; } }
      }
      for (let i = 0; i < N; i++) luar[o + i] += (d[p + i] || 0) * (o || i >= H ? jendela[i] : 1); lalu = p;
    }
    const n = Math.floor((d.length * k) / k), hasil = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * k, j = Math.floor(x), f = x - j; hasil[i] = luar[j] * (1 - f) + (luar[j + 1] || 0) * f; }
    return hasil;
  }
  async function siapBuffer(id, maskot) {
    const k = asli.has(id) ? 1 : tinggiNada(maskot), nama = id + "|" + k; if (olahan.has(nama)) return olahan.get(nama);
    const b = await ctx.decodeAudioData((await ambil(id)).slice(0)); if (k === 1) return b;
    const d = kecilkan(b.getChannelData(0), b.sampleRate, k), h = ctx.createBuffer(1, d.length, b.sampleRate); h.copyToChannel(d, 0);
    olahan.set(nama, h); if (olahan.size > 30) olahan.delete(olahan.keys().next().value); return h;
  }
  async function putarRekaman(id, maskot) {
    const g = giliran, b = await tunggu(siapBuffer(id, maskot), siapPutar.has(id) ? 3000 : 7000);
    if (g !== giliran) return;
    await new Promise((ok) => { sumber = ctx.createBufferSource(); sumber.buffer = b; sumber.connect(pengukur(maskot)); sumber.onended = ok; sumber.start(); setTimeout(ok, b.duration * 1000 + 1500); });
  }
  /* ---------- Keras suara tiap maskot, dipakai menggerakkan mulutnya ---------- */
  const ukur = new Map(); let robotBicara = null;
  function pengukur(maskot) {
    if (!ukur.has(maskot)) { const a = ctx.createAnalyser(); a.fftSize = 512; a.smoothingTimeConstant = 0.2; a.connect(ctx.destination); ukur.set(maskot, { a, d: new Float32Array(512), akhir: 0 }); }
    return ukur.get(maskot).a;
  }
  /** 0 sampai 1 saat bicara, -1 saat diam. */
  function keras(maskot) {
    if (robotBicara === maskot) { const t = performance.now() / 1000; return 0.45 + 0.4 * Math.sin(t * 21) * Math.sin(t * 7.3); }
    const u = ukur.get(maskot); if (!u) return -1; u.a.getFloatTimeDomainData(u.d); let n = 0; for (const x of u.d) n += x * x; n = Math.sqrt(n / u.d.length);
    const t = performance.now(); if (n > 0.008) u.akhir = t; return t - u.akhir > 260 ? -1 : Math.min(1, n * 5.5);
  }
  /**
   * Obrolan beberapa maskot dengan waktu yang pasti. Setiap baris: b = [[maskot, kalimat], ...] dimulai serentak,
   * jeda negatif berarti menyela akhir baris sebelumnya. Mengembalikan null bila ada suara yang belum dibuat.
   */
  let naskahBerjalan = [];
  async function dialog(baris) {
    diam(); if (!ctx) return null; const g = giliran;
    try {
      const isi = await tunggu(Promise.all(baris.map((x) => Promise.all(x.b.map(async ([m, t]) => { const id = peta.get(kunci(m, T.bersihUcap(t))); if (!id) return null; try { return { m, buf: await siapBuffer(id, m) }; } catch (e) { return null; } })))).then((x) => x.map((y) => y.filter(Boolean))), 9000);
      if (!isi.some((x) => x.length)) return null; // ucapan yang belum dibuat dilewati, tidak diganti suara browser
      if (g !== giliran) return null; const t0 = ctx.currentTime + 0.25, mulai = []; let akhir = 0;
      isi.forEach((x, i) => {
        // Saat bersama-sama, kecepatan disamakan sedikit supaya selesai hampir bersamaan.
        const d = x.map((y) => y.buf.duration).sort((a, b) => a - b), tengah = d[Math.floor(d.length / 2)] || 1, w = Math.max(0, akhir + (i ? baris[i].jeda || 0 : 0)); mulai.push(w); let ujung = w + (x.length ? 0 : baris[i].judul ? 1.5 : 0);
        x.forEach((y) => { const s = ctx.createBufferSource(), v = ctx.createGain(), laju = x.length > 1 ? Math.max(0.9, Math.min(1.12, y.buf.duration / tengah)) : 1; s.buffer = y.buf; s.playbackRate.value = laju; v.gain.value = x.length > 1 ? 0.62 : 1; s.connect(v); v.connect(pengukur(y.m)); s.start(t0 + w); naskahBerjalan.push(s); ujung = Math.max(ujung, w + y.buf.duration / laju); });
        akhir = ujung;
      });
      return { mulai, judul: baris.findIndex((x) => x.judul), detik: () => ctx.currentTime - t0, selesai: new Promise((ok) => setTimeout(ok, (akhir + 0.25) * 1000)) };
    } catch (e) { return null; }
  }
  function suaraIndonesia() {
    const v = speechSynthesis.getVoices().filter((x) => /^id([-_]|$)/i.test(x.lang));
    return v.find((x) => /natural|online|google/i.test(x.name)) || v[0];
  }
  function robot(teks, maskot) {
    return new Promise((ok) => {
      setTimeout(ok, Math.min(20000, 1800 + teks.length * 85)); // cadangan bila browser tidak memberi tahu saat selesai
      if (!("speechSynthesis" in window)) return;
      const m = T.MASKOT[maskot], u = new SpeechSynthesisUtterance(teks), v = suaraIndonesia();
      if (v) u.voice = v; u.lang = "id-ID"; u.rate = m.laju; u.pitch = m.nada; u.onend = ok; speechSynthesis.speak(u);
    });
  }
  /** ucapan: satu kalimat atau beberapa kalimat berurutan. suaraId dipakai untuk pesan yang baru dibuat. */
  async function ucapkan(ucapan, maskot, selesai, suaraId) {
    diam(); const g = giliran, m = T.MASKOT[maskot] ? maskot : "lala";
    for (const u of [].concat(ucapan)) {
      const teks = T.bersihUcap(u); if (!teks) continue;
      const id = suaraId || peta.get(kunci(m, teks));
      if (id && ctx) { try { await putarRekaman(id, m); if (g !== giliran) return; continue; } catch (e) { if (g !== giliran) return; } }
      robotBicara = m; await robot(teks, m); if (g !== giliran) return; robotBicara = null;
    }
    selesai && selesai();
  }
  /** Dipakai Remote untuk mendengar contoh suara. */
  async function contoh(id, maskot, manusia, v) { diam(); if (v && versi.get(id) !== v) { versi.set(id, v); siapPutar.delete(id); [...olahan.keys()].forEach((k) => { if (k.startsWith(id + "|")) olahan.delete(k); }); } if (manusia) asli.add(id); await putarRekaman(id, maskot); }
  async function putarHuruf(latin) { diam(); const id = huruf[latin]; if (!id || !ctx) return false; asli.add(id); try { await putarRekaman(id, "huruf"); return true; } catch (e) { return false; } }
  /** Memotong satu rekaman panjang menjadi n bagian menurut jeda hening. Mengembalikan potongan sebagai WAV. */
  async function potong(blob, n) {
    siapkan(); let b; try { b = await ctx.decodeAudioData(await blob.arrayBuffer()); } catch (e) { throw new Error("File ini bukan audio yang bisa dibaca."); }
    if (b.duration > 300) throw new Error("Rekaman paling lama 5 menit.");
    const d = b.getChannelData(0), L = b.sampleRate, w = Math.round(L * 0.01), e = []; for (let i = 0; i < d.length; i += w) { let s = 0; const z = Math.min(d.length, i + w); for (let j = i; j < z; j++) s += d[j] * d[j]; e.push(Math.sqrt(s / (z - i))); }
    const urut = [...e].sort((x, y) => x - y), derau = urut[Math.floor(urut.length * 0.1)], puncak = urut[Math.floor(urut.length * 0.98)]; let hasil = null, hitung = 0;
    cari: for (const k of [0.06, 0.1, 0.15, 0.2, 0.04]) for (const jeda of [35, 25, 50, 18]) {
      const batas = Math.max(derau * 2.5, derau + (puncak - derau) * k), o = []; let m = -1, q = 0; e.forEach((x, i) => { if (x > batas) { if (m < 0) m = i; q = i; } else if (m >= 0 && i - q > jeda) { if (q - m > 10) o.push([m, q]); m = -1; } }); if (m >= 0 && q - m > 10) o.push([m, q]);
      if (!hitung) hitung = o.length; if (o.length === n) { hasil = o; break cari; }
    }
    if (!hasil) throw new Error("Terdengar " + hitung + " bagian, seharusnya " + n + ". Rekam ulang dengan jeda satu detik di antara huruf.");
    return Promise.all(hasil.map(async ([m, q]) => { const a = Math.max(0, (m - 8) * w), z = Math.min(d.length, (q + 15) * w), c = new OfflineAudioContext(1, z - a, L), x = c.createBuffer(1, z - a, L); x.copyToChannel(d.slice(a, z), 0); return keWav(x); }));
  }
  /** Mengubah rekaman apa pun menjadi WAV 24 kHz mono, memotong hening di ujung, dan menyamakan kerasnya. */
  async function keWav(blob) {
    siapkan(); let b = blob; if (!blob.getChannelData) try { b = await ctx.decodeAudioData(await blob.arrayBuffer()); } catch (e) { throw new Error("File ini bukan audio yang bisa dibaca."); }
    if (b.duration > 60) throw new Error("Rekaman terlalu panjang. Satu kalimat paling lama 30 detik.");
    const L = 24000, o = new OfflineAudioContext(1, Math.max(1, Math.ceil(b.duration * L)), L), n = o.createBufferSource(); n.buffer = b; n.connect(o.destination); n.start();
    let d = (await o.startRendering()).getChannelData(0), puncak = 0; for (const x of d) puncak = Math.max(puncak, Math.abs(x));
    if (puncak < 0.01) throw new Error("Rekaman tidak terdengar. Coba lagi lebih dekat ke mikrofon.");
    const batas = puncak * 0.04, awal = d.findIndex((x) => Math.abs(x) > batas); let akhir = d.length - 1; while (akhir > awal && Math.abs(d[akhir]) <= batas) akhir--;
    d = d.subarray(Math.max(0, awal - L * 0.08), Math.min(d.length, akhir + L * 0.2)); if (d.length > 30 * L) throw new Error("Satu kalimat paling lama 30 detik.");
    const v = new DataView(new ArrayBuffer(44 + d.length * 2)), tulis = (p, t) => [...t].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0))), k = 0.89 / puncak;
    tulis(0, "RIFF"); v.setUint32(4, 36 + d.length * 2, true); tulis(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, L, true); v.setUint32(28, L * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); tulis(36, "data"); v.setUint32(40, d.length * 2, true);
    d.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x * k)) * 32767, true));
    return new Blob([v], { type: "audio/wav" });
  }
  /** Denting lembut buatan browser: [detik, jenis]. Jenis 0 saat huruf muncul, 1 saat judul muncul. */
  let dentingan = [];
  function denting(d) {
    if (!ctx) return; const t0 = ctx.currentTime;
    d.forEach(([t, j]) => (j ? [523, 659, 784, 1047] : [784, 988, 1175, 1568, 1976]).forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), w = t0 + t + i * (j ? 0.07 : 0.13); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(j ? 0.07 : 0.045, w + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, w + (j ? 1.6 : 0.7));
      o.connect(g); g.connect(ctx.destination); o.start(w); o.stop(w + 1.8); dentingan.push(o);
    }));
  }
  return { punya: (m, t) => peta.has(kunci(m, t)), siapPembuka, adaRekaman: () => peta.size > 0, aturNada, kecilkan, putarHuruf, potong, dialog, keras, denting, diam: () => { diam(); dentingan.forEach((o) => { try { o.stop(); } catch (e) { /* selesai */ } }); dentingan = []; }, keWav, contoh, ucapkan, siapkan, muat };
})();
