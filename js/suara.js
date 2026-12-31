/**
 * Suara maskot. Tahap 1 memakai suara browser berbahasa Indonesia.
 * Tulisan Arab tidak pernah dibacakan suara robot.
 */
window.TarbiyaSuara = (function () {
  const ARAB = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/g;
  let giliran = 0;
  function diam() { giliran++; if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  function ucapkan(teks, maskot, selesai) {
    diam();
    const g = giliran, bersih = String(teks || "").replace(ARAB, " ").replace(/\s+/g, " ").trim();
    let sudah = false;
    const tutup = () => { if (!sudah && g === giliran) { sudah = true; selesai && selesai(); } };
    // Cadangan bila browser tidak punya suara atau tidak memberi tahu saat selesai.
    setTimeout(tutup, Math.min(20000, 1800 + bersih.length * 85));
    if (!bersih || !("speechSynthesis" in window)) return;
    const m = window.TARBIYA.MASKOT[maskot] || window.TARBIYA.MASKOT.yasiro;
    const u = new SpeechSynthesisUtterance(bersih);
    u.lang = "id-ID"; u.rate = m.laju; u.pitch = m.nada; u.onend = tutup;
    speechSynthesis.speak(u);
  }
  return { ucapkan, diam };
})();
