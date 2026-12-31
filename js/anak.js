(function () {
  const T = window.TARBIYA, S = window.TarbiyaSinkron, API = window.TarbiyaAPI, P = window.TarbiyaPenjaga;
  const $ = (id) => document.getElementById(id);
  const tampil = (id, ya) => { $(id).hidden = !ya; };
  const ingat = (k, v) => v === undefined ? localStorage.getItem("tarbiya_v3_" + k) : localStorage.setItem("tarbiya_v3_" + k, v);
  let state = {}, tab = "belajar", modeIdTerakhir = null, soalTampil = null, percobaan = 0, selesai = false, sesiWarna = null, sudahDiingatkan = null, sudahMulai = false, maskotKini = "yasiro", ucapanKini = null, minta = 0;

  /* ================= Pemasangan ================= */
  function layarPasang(pesan) { tampil("layarPasang", true); tampil("aplikasi", false); if (pesan) $("pesanPasang").textContent = pesan; }

  async function buka() {
    if (T.demo) { $("labelDemo").hidden = false; return siap(); }
    const m = location.hash.match(/^#pasang=([a-z0-9]{16,64})$/);
    if (m) history.replaceState(null, "", location.pathname + location.search);
    S.mulai("anak");
    try {
      await new Promise((ok) => { let f = false; S.pantauMasuk(() => { if (!f) { f = true; ok(); } }); });
      await S.masukTablet();
      if (!(await S.tabletTerpasang())) {
        if (!m) return layarPasang();
        try { await S.daftarTablet(m[1]); } catch (e) { return layarPasang("Kode sudah tidak berlaku. Minta Ayah atau Bunda membuat QR baru."); }
      }
      siap();
    } catch (e) { layarPasang("Belum tersambung ke internet. Coba muat ulang halaman ini."); }
  }

  function siap() {
    tampil("layarPasang", false); tampil("aplikasi", true);
    S.pantauState(terima, () => layarPasang("Tablet ini sudah dilepas. Minta Ayah atau Bunda membuat QR baru."));
    API.kirimAntrean().then(segarkanBintang);
    setInterval(() => { if (API.jumlahAntrean()) API.kirimAntrean().then((n) => n && segarkanBintang()); }, 30000);
    window.addEventListener("online", () => API.kirimAntrean().then(segarkanBintang));
    setInterval(detak, 1000);
  }

  /* ================= Menerima kendali dari Remote ================= */
  function terima(baru) {
    const anakLama = state.anakAktif && state.anakAktif.id;
    state = baru || {};
    const a = state.anakAktif;
    if (state.modeId !== modeIdTerakhir) { modeIdTerakhir = state.modeId; tab = ["belajar", "hijaiyah", "tanya"].includes(state.mode) ? state.mode : "belajar"; }
    document.body.dataset.zona = a ? a.jenjang : "TK";
    $("namaAnak").textContent = a ? a.nama : "Menunggu giliran";
    $("zona").textContent = a ? a.jenjang : "-";
    $("tabTanya").textContent = "💬 Tanya " + T.MASKOT[T.temanAnak(a)].nama;
    $("judulTanya").textContent = "Tanya " + T.MASKOT[T.temanAnak(a)].nama;
    if (a && a.id !== anakLama) { ubahMaskot(T.temanAnak(a), "idle"); $("gelembung").textContent = "Assalamu'alaikum, " + a.nama + "! Yuk belajar bersama!"; segarkanBintang(); $("jawabanTanya").textContent = "Tulis pertanyaanmu di atas ya."; }
    gambarSoal(state.soal || null);
    gambarMode();
    if (sudahMulai) putarPesan();
  }

  /** Pesan dan selebrasi diputar satu kali saja, juga setelah halaman dimuat ulang. */
  function putarPesan() {
    const p = state.pesanMaskot, c = state.selebrasi;
    if (p && p.id && String(p.id) !== ingat("pesan")) {
      ingat("pesan", p.id);
      if (p.jawaban) $("jawabanTanya").textContent = p.teks;
      bicara(p.maskot, p.teks, p.jawaban ? "happy" : "talk");
    }
    if (c && c.id && String(c.id) !== ingat("selebrasi")) { ingat("selebrasi", c.id); rayakan(c.bintang, c.bintangSabar, c.catatan); segarkanBintang(); }
  }

  /** Istirahat ditentukan jam server. Tidak ada tombol tablet yang bisa memperpanjangnya. */
  function modeNyata() {
    if (state.mode === "mewarnai" && state.mewarnai) return S.sekarang() >= state.mewarnai.selesaiAt ? "istirahat" : "mewarnai";
    return state.mode === "istirahat" ? "istirahat" : tab;
  }
  function gambarMode() {
    const m = modeNyata();
    tampil("istirahat", m === "istirahat");
    [["belajar", "vBelajar"], ["hijaiyah", "vHijaiyah"], ["tanya", "vTanya"], ["mewarnai", "vWarna"]].forEach(([k, v]) => tampil(v, m === k));
    document.querySelectorAll("[data-tab]").forEach((b) => { b.classList.toggle("aktif", b.dataset.tab === m); b.disabled = m === "mewarnai" || m === "istirahat"; });
    $("mintaWarna").disabled = m === "mewarnai" || m === "istirahat";
    if (m === "mewarnai" && sesiWarna !== state.mewarnai.sesiId) { sesiWarna = state.mewarnai.sesiId; gambarPola(); }
    if (m === "istirahat") { window.TarbiyaSuara.diam(); $("murottal").pause(); }
    if (m === "belajar") siapkanTulis();
    detak();
  }
  function detak() {
    if (state.mode !== "mewarnai" || !state.mewarnai) { tampil("ingatBibi", false); return; }
    const w = state.mewarnai, sisa = w.selesaiAt - S.sekarang();
    if (sisa <= 0) { if ($("istirahat").hidden) gambarMode(); tampil("ingatBibi", false); return; }
    const d = Math.ceil(sisa / 1000), teks = String(Math.floor(d / 60)).padStart(2, "0") + ":" + String(d % 60).padStart(2, "0");
    $("sisaWaktu").textContent = teks; $("sisaBibi").textContent = teks;
    const dekat = sisa <= w.peringatanMenit * 60000;
    tampil("ingatBibi", dekat);
    if (dekat && sudahMulai && sudahDiingatkan !== w.sesiId && ingat("bibi") !== w.sesiId) {
      sudahDiingatkan = w.sesiId; ingat("bibi", w.sesiId);
      bicara("bibi", "Bzzz! Waktu mewarnai tinggal sebentar lagi. Yuk selesaikan warna terakhirnya!", "talk");
    }
  }

  /* ================= Maskot ================= */
  function ubahMaskot(id, pose) { maskotKini = T.MASKOT[id] ? id : "yasiro"; $("maskot").src = T.gambarMaskot(maskotKini, pose); $("namaMaskot").textContent = T.MASKOT[maskotKini].nama; $("sifatMaskot").textContent = T.MASKOT[maskotKini].sifat; }
  function bicara(id, teks, pose) {
    if (!teks) return;
    ucapanKini = [id, teks, pose]; $("gelembung").textContent = teks;
    ubahMaskot(id, pose || "talk"); $("maskot").classList.add("bicara");
    window.TarbiyaSuara.ucapkan(teks, maskotKini, () => { $("maskot").classList.remove("bicara"); ubahMaskot(maskotKini, "idle"); });
  }

  /* ================= Soal ================= */
  function gambarSoal(q) {
    if ((q && q.kirimId) === (soalTampil && soalTampil.kirimId)) return;
    soalTampil = q; percobaan = 0; selesai = false;
    tampil("soalKosong", !q); tampil("soalIsi", Boolean(q));
    $("murottal").pause(); $("murottal").removeAttribute("src");
    if (!q) return;
    const tipe = String(q.Tipe_Soal || "pilihan_ganda").toLowerCase(), opsi = [q.Opsi_A, q.Opsi_B, q.Opsi_C].map((o) => o === undefined || o === null ? "" : String(o)).filter((o) => o !== "");
    $("soalLabel").textContent = String(q.Kategori || "Umum").replace(/_/g, " ") + " • Level " + (q.Level || 1);
    $("soalTeks").textContent = q.Pertanyaan_Teks || "";
    // Teks Arab disembunyikan bila membocorkan jawaban.
    const bocor = tipe === "pilihan_ganda" && opsi.includes(String(q.Teks_Arab || "").trim());
    const arab = q.Teks_Arab && !tipe.startsWith("menulis") && String(q.Tampilkan_Arab || "Ya").toLowerCase() !== "tidak" && !bocor;
    $("soalArab").textContent = arab ? q.Teks_Arab : ""; tampil("soalArab", Boolean(arab));
    const g = $("soalGambar"); tampil("soalGambar", Boolean(q.Gambar_Ayat)); if (q.Gambar_Ayat) { g.onerror = () => { g.hidden = true; }; g.src = q.Gambar_Ayat; }
    const mp3 = /^https:\/\/.+\.mp3$/i.test(String(q.URL_Audio_Cache || "").trim());
    tampil("kotakMurottal", mp3); if (mp3) $("murottal").src = String(q.URL_Audio_Cache).trim();
    tampil("opsi", tipe === "pilihan_ganda"); tampil("setor", tipe === "suara_setor"); tampil("tulis", tipe.startsWith("menulis"));
    $("petunjuk").hidden = true;
    if (tipe === "pilihan_ganda") {
      $("opsi").replaceChildren(...opsi.map((o) => { const b = document.createElement("button"); b.type = "button"; b.className = "option-btn"; b.textContent = o; b.onclick = () => jawab(b, o); return b; }));
      if (ingat("selesai") === q.kirimId) { selesai = true; tandaiBenar(); }
    }
    if (tipe.startsWith("menulis")) { $("contohTulis").textContent = q.Teks_Arab || ""; siapkanTulis(true); }
    if (sudahMulai && q.Instruksi_Suara) bicara(q.Maskot || T.temanAnak(state.anakAktif), q.Instruksi_Suara, "talk");
  }
  const kunci = () => String(soalTampil.Jawaban_Benar).trim();
  function tandaiBenar() { [...$("opsi").children].forEach((b) => { b.disabled = true; if (b.textContent.trim() === kunci()) b.classList.add("correct"); }); }

  async function jawab(tombol, pilihan) {
    if (selesai || !state.anakAktif) return;
    const q = soalTampil, anak = state.anakAktif, m = q.Maskot || T.temanAnak(anak);
    percobaan++;
    if (pilihan.trim() !== kunci()) {
      tombol.classList.add("wrong"); tombol.disabled = true;
      if (q.Petunjuk) { $("petunjuk").textContent = "💡 " + q.Petunjuk; $("petunjuk").hidden = false; }
      bicara(m, (m === "thoriq" ? "Tidak apa-apa, kamu sudah berani mencoba! Yuk coba lagi dengan semangat!" : m === "bibi" ? "Bzzz, hampir! Yuk coba pilihan lain!" : "Pelan-pelan saja ya, insyaAllah dimudahkan. Yuk coba lagi.") + (q.Petunjuk ? " " + q.Petunjuk : ""), "encourage");
      return;
    }
    selesai = true; ingat("selesai", q.kirimId); tandaiBenar();
    bicara(m, "MasyaAllah, jawabanmu benar!", "happy");
    const isi = { idKejadian: "pg-" + q.kirimId, idAnak: anak.id, idSoal: q.ID, percobaan };
    try {
      const r = await API.catat("log_jawaban", isi);
      if (r.ok) {
        if (r.bintang > 0) rayakan(r.bintang, false, "", true);
        pasangBintang(r.summary);
        S.kirimDariAnak({ jenis: "hasil", idAnak: anak.id, teks: String(q.ID) + " benar, +" + r.bintang + " bintang" }).catch(() => {});
      }
    } catch (e) { $("gelembung").textContent = "Jawabanmu benar! Bintangnya disimpan dulu dan dikirim saat internet tersambung."; }
  }

  /* ================= Bintang ================= */
  async function segarkanBintang() { try { const r = await API.panggil("summary"); if (r.ok) pasangBintang(r.summary); } catch (e) { /* tampilan lama dipertahankan */ } }
  function pasangBintang(s) { const a = s && state.anakAktif && s.anak[state.anakAktif.id]; $("bintang").textContent = "⭐ " + (a ? a.totalBintang : 0); $("tiket").textContent = "🎨 " + (a ? a.tiket : 0) + " tiket"; }
  function rayakan(n, sabar, catatan, diam) {
    $("rayaBintang").textContent = "⭐".repeat(Math.max(0, Math.min(3, n)));
    const judul = n === 0 ? "Terima kasih sudah bersabar!" : n >= 3 ? "MasyaAllah, hebat sekali!" : n === 2 ? "Bagus sekali, terus semangat!" : "Hebat, sudah berani mencoba!";
    $("rayaJudul").textContent = judul; $("rayaCatatan").textContent = catatan || ""; tampil("rayaSabar", Boolean(sabar));
    $("rayaMaskot").src = T.gambarMaskot(T.temanAnak(state.anakAktif), "happy"); tampil("raya", true);
    if (!diam) bicara(T.temanAnak(state.anakAktif), judul + " " + (catatan || ""), "happy");
  }

  /* ================= Tanya Thoriq / Yasiro ================= */
  function hitung(kategori) {
    const k = "tanya_" + state.anakAktif.id + "_" + kategori, hari = new Date(S.sekarang()).toDateString();
    let d = {}; try { d = JSON.parse(ingat(k) || "{}"); } catch (e) { /* mulai dari nol */ }
    const n = d.hari === hari ? d.n + 1 : 1; ingat(k, JSON.stringify({ hari, n })); return n;
  }
  async function tanya(ev) {
    ev.preventDefault();
    const teks = $("isiTanya").value.trim().slice(0, 300); if (!teks) return;
    if (!state.anakAktif) { $("jawabanTanya").textContent = "Tunggu Ayah atau Bunda memilih namamu dulu ya."; return; }
    const n = hitung(P.klasifikasi(teks)), r = P.tanggapi(teks, n, state.mode === "belajar" || tab === "tanya" ? soalTampil : null, T.LAPOR_MULAI_PERCOBAAN);
    $("tombolTanya").disabled = true;
    try {
      if (r.lapor) await S.kirimDariAnak({ jenis: "tanya", idAnak: state.anakAktif.id, teks, kategori: r.kategori, percobaan: n, idSoal: r.kategori === "minta_jawaban" && soalTampil ? String(soalTampil.ID) : "" });
      $("isiTanya").value = ""; $("jawabanTanya").textContent = r.ucapan; bicara(T.temanAnak(state.anakAktif), r.ucapan, r.pose);
    } catch (e) { $("jawabanTanya").textContent = "Pertanyaanmu belum terkirim karena internet terputus. Coba tekan lagi ya."; }
    finally { $("tombolTanya").disabled = false; }
  }
  async function mintaMewarnai() {
    if (!state.anakAktif || Date.now() - minta < 30000) { $("gelembung").textContent = "Permintaanmu sudah dikirim. Tunggu Ayah atau Bunda ya."; return; }
    minta = Date.now();
    try { await S.kirimDariAnak({ jenis: "minta_mewarnai", idAnak: state.anakAktif.id }); bicara(T.temanAnak(state.anakAktif), "Aku sudah minta izin ke Ayah dan Bunda. Tunggu sebentar ya!", "happy"); }
    catch (e) { minta = 0; $("gelembung").textContent = "Belum terkirim. Coba lagi ya."; }
  }

  /* ================= Hijaiyah ================= */
  T.HIJAIYAH.forEach((h) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "hijaiyah-tile";
    const x = document.createElement("span"), y = document.createElement("span"); x.className = "arab"; x.textContent = h.arab; y.className = "latin"; y.textContent = h.latin; b.append(x, y);
    b.onclick = () => { document.querySelectorAll(".hijaiyah-tile.active").forEach((e) => e.classList.remove("active")); b.classList.add("active"); $("hurufBesar").textContent = h.arab; $("hurufNama").textContent = h.latin; $("hurufMakhraj").textContent = "Tempat keluar: " + h.makhraj; };
    $("papanHuruf").append(b);
  });

  /* ================= Kanvas ================= */
  let warna = "#f4a7b9";
  function pena(c, gaya) {
    const x = c.getContext("2d"); let aktif = null, lama = null;
    const titik = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
    c.addEventListener("pointerdown", (e) => { if (aktif !== null) return; aktif = e.pointerId; c.setPointerCapture(e.pointerId); lama = titik(e); c.dataset.isi = "1"; garis(lama); });
    c.addEventListener("pointermove", (e) => { if (e.pointerId === aktif) garis(titik(e)); });
    ["pointerup", "pointercancel"].forEach((n) => c.addEventListener(n, (e) => { if (e.pointerId === aktif) aktif = null; }));
    function garis(p) { const [w, t] = gaya(), k = c.width / c.clientWidth; x.strokeStyle = w; x.lineWidth = t * k; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(...lama); x.lineTo(...p); x.stroke(); lama = p; if (c.id === "kanvasWarna") pola(); }
  }
  function ukur(c) { const k = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(c.clientWidth * k); c.height = Math.round(c.clientHeight * k); }
  function siapkanTulis(baru) { const c = $("kanvasTulis"); requestAnimationFrame(() => { if (c.clientWidth && (baru || c.dataset.siap !== (soalTampil && soalTampil.kirimId))) { ukur(c); c.dataset.siap = soalTampil && soalTampil.kirimId; c.dataset.isi = ""; $("kabarTulis").textContent = ""; } }); }
  function gambarPola() { const c = $("kanvasWarna"); requestAnimationFrame(() => { if (!c.clientWidth) return; ukur(c); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); pola(); }); }
  /** Garis masjid digambar ulang di atas warna agar tidak tertutup. */
  function pola() {
    const c = $("kanvasWarna"), x = c.getContext("2d"), u = Math.min(c.width / 760, c.height / 300);
    x.save(); x.translate((c.width - 760 * u) / 2, (c.height - 300 * u) / 2); x.scale(u, u); x.strokeStyle = "#3d2e24"; x.lineWidth = 4; x.lineJoin = "round";
    x.beginPath();
    x.rect(250, 170, 260, 110); x.moveTo(290, 170); x.bezierCurveTo(285, 95, 360, 85, 380, 50); x.bezierCurveTo(400, 85, 475, 95, 470, 170);
    x.moveTo(350, 280); x.lineTo(350, 225); x.quadraticCurveTo(380, 180, 410, 225); x.lineTo(410, 280);
    [[190, 110], [530, 110]].forEach(([a, b]) => { x.rect(a, b, 40, 170); x.moveTo(a - 6, b); x.lineTo(a + 20, b - 50); x.lineTo(a + 46, b); x.closePath(); });
    x.moveTo(40, 280); x.lineTo(720, 280); x.moveTo(672, 60); x.arc(645, 60, 27, 0, Math.PI * 2);
    x.stroke(); x.restore();
  }

  /* ================= Kirim tulisan ================= */
  function keJpeg(sumber, w, h, isi) { const k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); if (isi) isi(x, c); x.drawImage(sumber, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.82); }
  async function kirimTulisan(gambar) {
    if (!state.anakAktif || !soalTampil) return;
    const t = $("kirimTulis"); t.disabled = $("pilihFoto").disabled = true; $("kabarTulis").textContent = "Sedang mengirim...";
    const id = T.idBaru("f"), a = state.anakAktif, q = soalTampil;
    try {
      const r = await API.panggil("kirim_tulisan", { idKejadian: id, idAnak: a.id, idSoal: q.ID, gambar }); if (!r.ok) throw new Error(r.error);
      await S.kirimDariAnak({ jenis: "tulisan", idAnak: a.id, idFoto: id, idSoal: String(q.ID), kategori: String(q.Kategori || "Umum"), teks: String(q.Pertanyaan_Teks || "").slice(0, 300) });
      $("kabarTulis").textContent = "Tulisanmu sudah terkirim!"; bicara(T.temanAnak(a), "Tulisanmu sudah kukirim ke Ayah dan Bunda. Hebat!", "happy");
    } catch (e) { $("kabarTulis").textContent = "Belum terkirim. Tulisanmu masih ada, coba tekan lagi ya."; }
    finally { t.disabled = $("pilihFoto").disabled = false; }
  }
  $("kirimTulis").onclick = () => { const c = $("kanvasTulis"); if (!c.dataset.isi) { $("kabarTulis").textContent = "Kanvasnya masih kosong. Yuk menulis dulu!"; return; } kirimTulisan(keJpeg(c, c.width, c.height)); };
  $("pilihFoto").onclick = () => $("fotoBuku").click();
  $("fotoBuku").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const b = await createImageBitmap(f, { imageOrientation: "from-image" }); kirimTulisan(keJpeg(b, b.width, b.height)); } catch (x) { $("kabarTulis").textContent = "Foto itu tidak bisa dibuka. Coba foto lagi ya."; } };

  /* ================= Tombol ================= */
  document.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { tab = b.dataset.tab; gambarMode(); }; });
  $("mintaWarna").onclick = mintaMewarnai;
  $("formTanya").onsubmit = tanya;
  $("ulangi").onclick = () => ucapanKini && bicara(...ucapanKini);
  $("tutupRaya").onclick = () => tampil("raya", false);
  $("hapusTulis").onclick = () => siapkanTulis(true);
  $("ulangWarna").onclick = gambarPola;
  document.querySelectorAll(".color-dot").forEach((d) => { d.style.background = d.dataset.warna; d.onclick = () => { warna = d.dataset.warna; document.querySelectorAll(".color-dot").forEach((e) => e.classList.toggle("active", e === d)); }; });
  pena($("kanvasTulis"), () => ["#2b4c63", 9]); pena($("kanvasWarna"), () => [warna, 18]);
  // Browser hanya mengizinkan suara setelah layar disentuh.
  $("tombolMulai").onclick = async () => {
    sudahMulai = true; tampil("layarMulai", false);
    if ("speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(" "));
    try { if (document.documentElement.requestFullscreen && !T.demo) await document.documentElement.requestFullscreen(); } catch (e) { /* tidak didukung */ }
    kunciLayar(); gambarMode(); putarPesan();
  };
  async function kunciLayar() { try { if (navigator.wakeLock && sudahMulai) await navigator.wakeLock.request("screen"); } catch (e) { /* tidak didukung */ } }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kunciLayar(); });
  buka();
})();
