/**
 * Suara maskot. Rekaman TTS yang sudah dibuat orang tua diputar lebih dulu.
 * Bila belum ada, dipakai suara browser berbahasa Indonesia.
 */
window.TarbiyaSuara = (function () {
  const T = window.TARBIYA, API = window.TarbiyaAPI, peta = new Map(), siapPutar = new Map();
  let giliran = 0, ctx = null, sumber = null, memuat = null;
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
        peta.clear(); r.suara.forEach((x) => peta.set(kunci(x.maskot, x.teks), x.id));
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
    await new Promise((ok) => { sumber = ctx.createBufferSource(); sumber.buffer = b; sumber.playbackRate.value = T.MASKOT[maskot].tinggi || 1; sumber.connect(ctx.destination); sumber.onended = ok; sumber.start(); setTimeout(ok, b.duration * 1000 + 1500); });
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
    diam(); const g = giliran, m = T.MASKOT[maskot] ? maskot : "yasiro";
    for (const u of [].concat(ucapan)) {
      const teks = T.bersihUcap(u); if (!teks) continue;
      const id = suaraId || peta.get(kunci(m, teks));
      if (id && ctx) { try { await putarRekaman(id, m); if (g !== giliran) return; continue; } catch (e) { if (g !== giliran) return; } }
      await robot(teks, m); if (g !== giliran) return;
    }
    selesai && selesai();
  }
  /** Dipakai Remote untuk mendengar contoh suara. */
  async function contoh(id, maskot) { diam(); await putarRekaman(id, maskot); }
  return { contoh, ucapkan, diam, siapkan, muat };
})();
