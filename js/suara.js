/**
 * Suara maskot. Rekaman TTS yang sudah dibuat orang tua diputar lebih dulu.
 * Bila belum ada, dipakai suara browser berbahasa Indonesia.
 */
window.TarbiyaSuara = (function () {
  const T = window.TARBIYA, API = window.TarbiyaAPI, peta = new Map(), siapPutar = new Map();
  let giliran = 0, ctx = null, sumber = null, memuat = null;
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
    const c = await simpanan(), alamat = "./suara-maskot/" + id; let isi = c && await c.match(alamat);
    if (!isi) {
      const r = await API.panggil("suara_ambil", { id }); if (!r.ok) throw new Error(r.error);
      const b = Uint8Array.from(atob(r.audio), (x) => x.charCodeAt(0)); isi = new Response(b, { headers: { "Content-Type": "audio/wav" } });
      if (c) await c.put(alamat, isi.clone()).catch(() => {});
    }
    const data = await isi.arrayBuffer(); siapPutar.set(id, data); return data;
  }
  /** Mengunduh semua suara di belakang layar, satu per satu. */
  function muat() {
    if (memuat) return memuat;
    memuat = (async () => {
      try {
        const r = await API.panggil("suara_daftar"); if (!r.ok) return;
        peta.clear(); asli.clear(); r.suara.forEach((x) => { peta.set(kunci(x.maskot, x.teks), x.id); if (x.asli) asli.add(x.id); });
        for (const x of r.suara) await ambil(x.id).catch(() => {});
      } catch (e) { /* suara browser tetap dipakai */ } finally { memuat = null; }
    })();
    return memuat;
  }
  const tunggu = (p, ms) => Promise.race([p, new Promise((_, x) => setTimeout(() => x(new Error("lama")), ms))]);

  function diam() { giliran++; if (sumber) { try { sumber.stop(); } catch (e) { /* sudah selesai */ } sumber = null; } if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  async function putarRekaman(id, maskot) {
    const g = giliran, data = await tunggu(ambil(id), siapPutar.has(id) ? 3000 : 7000), b = await ctx.decodeAudioData(data.slice(0));
    if (g !== giliran) return;
    await new Promise((ok) => { sumber = ctx.createBufferSource(); sumber.buffer = b; sumber.playbackRate.value = asli.has(id) ? 1 : T.MASKOT[maskot].tinggi || 1; sumber.connect(ctx.destination); sumber.onended = ok; sumber.start(); setTimeout(ok, b.duration * 1000 + 1500); });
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
      await robot(teks, m); if (g !== giliran) return;
    }
    selesai && selesai();
  }
  /** Dipakai Remote untuk mendengar contoh suara. */
  async function contoh(id, maskot, manusia) { diam(); if (manusia) asli.add(id); await putarRekaman(id, maskot); }
  /** Mengubah rekaman apa pun menjadi WAV 24 kHz mono, memotong hening di ujung, dan menyamakan kerasnya. */
  async function keWav(blob) {
    siapkan(); let b; try { b = await ctx.decodeAudioData(await blob.arrayBuffer()); } catch (e) { throw new Error("File ini bukan audio yang bisa dibaca."); }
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
  return { keWav, contoh, ucapkan, diam, siapkan, muat };
})();
