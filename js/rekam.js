/** Perekam hafalan di tablet. Suara baru dikirim setelah anak menekan Kirim. */
window.TarbiyaRekam = (function () {
  const BATAS = 180;
  let perekam = null, aliran = null, potongan = [], mulaiAt = 0, jam = null;
  const didukung = () => Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const tipe = () => ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
  function lepas() { clearInterval(jam); if (aliran) aliran.getTracks().forEach((t) => t.stop()); aliran = null; }
  /** Penyaring suara dimatikan supaya rekaman mendekati bacaan asli. */
  async function mulai(detik) {
    aliran = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true, channelCount: 1 } });
    potongan = []; const t = tipe(); perekam = new MediaRecorder(aliran, { ...(t ? { mimeType: t } : {}), audioBitsPerSecond: 64000 });
    const hasil = new Promise((ok) => { perekam.ondataavailable = (e) => e.data.size && potongan.push(e.data); perekam.onstop = () => { const durasi = (Date.now() - mulaiAt) / 1000; lepas(); ok({ blob: new Blob(potongan, { type: perekam.mimeType || t }), durasi }); }; });
    mulaiAt = Date.now(); perekam.start(1000); detik(0);
    jam = setInterval(() => { const d = Math.floor((Date.now() - mulaiAt) / 1000); detik(d); if (d >= BATAS) berhenti(); }, 250);
    return hasil;
  }
  function berhenti() { if (perekam && perekam.state !== "inactive") perekam.stop(); else lepas(); }
  const keDataUrl = (b) => new Promise((ok, x) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = x; f.readAsDataURL(b); });
  return { didukung, mulai, berhenti, keDataUrl, merekam: () => Boolean(perekam && perekam.state === "recording") };
})();
