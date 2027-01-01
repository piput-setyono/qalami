(function () {
  const T = window.TARBIYA, S = window.TarbiyaSinkron, API = window.TarbiyaAPI, P = window.TarbiyaPenjaga, SU = window.TarbiyaSuara, RK = window.TarbiyaRekam;
  const U = (k, m) => T.UCAPAN[k][m] || T.UCAPAN[k].lala || T.UCAPAN[k].mimi;
  const $ = (id) => document.getElementById(id);
  const tampil = (id, ya) => { $(id).hidden = !ya; };
  const ingat = (k, v) => v === undefined ? localStorage.getItem("tarbiya_v3_" + k) : localStorage.setItem("tarbiya_v3_" + k, v);
  const TJ = window.TarbiyaTanyaJawab;
  const PB = window.TarbiyaPembuka, B = window.TarbiyaBoneka;
  let state = {}, tab = "belajar", modeIdTerakhir = null, soalTampil = null, percobaan = 0, selesai = false, sesiWarna = null, sudahDiingatkan = null, sudahMulai = false, maskotKini = "lala", ucapanKini = null, minta = 0, rekaman = null;

  /* ================= Pemasangan ================= */
  function layarPasang(pesan) { tampil("layarPasang", true); tampil("aplikasi", false); if (pesan) $("pesanPasang").textContent = pesan; }

  async function buka() {
    if (T.demo) { $("labelDemo").hidden = false; return siap(); }
    const m = location.hash.match(/^#pasang=([a-z0-9]{3,40})\.([a-z0-9]{16,64})$/);
    S.pakaiRuang(m ? m[1] : ingat("ruang"));
    if (m) history.replaceState(null, "", location.pathname + location.search);
    S.mulai("anak");
    try {
      await new Promise((ok) => { let f = false; S.pantauMasuk(() => { if (!f) { f = true; ok(); } }); });
      await S.masukTablet();
      if (!(await S.tabletTerpasang())) {
        if (!m) return layarPasang();
        try { await S.daftarTablet(m[2]); } catch (e) { return layarPasang("Kode sudah tidak berlaku. Minta Ayah atau Bunda membuat QR baru."); }
      }
      ingat("ruang", S.ruang()); siap();
    } catch (e) { layarPasang("Belum tersambung ke internet. Coba muat ulang halaman ini."); }
  }

  function siap() {
    tampil("layarPasang", false); tampil("aplikasi", true);
    S.pantauState(terima, () => layarPasang("Tablet ini sudah dilepas. Minta Ayah atau Bunda membuat QR baru."));
    S.pantauTanyaJawab((d) => { jawabanSiap = Object.entries(d).filter(([, x]) => x.status === "aktif" && x.jawab).map(([id, x]) => ({ id, jawab: x.jawab, judul: x.tanya, tanya: [x.tanya].concat(TJ.lain(x), (TJ.BAWAAN.find((b) => b.id === id) || { tanya: [] }).tanya) })); });
    window.TarbiyaCatatan.mulai(pasangBintang, { jeda: 45000 });
    API.kirimAntrean().then(segarkanBintang);
    setInterval(() => { if (API.jumlahAntrean()) API.kirimAntrean().then((n) => n && segarkanBintang()); }, 30000);
    window.addEventListener("online", () => API.kirimAntrean().then(segarkanBintang));
    setInterval(detak, 1000); SU.muat();
    PB.muat(); B.hidupkan($("maskot"), SU.keras); B.hidupkan($("rayaMaskot"), SU.keras); B.hidupkan($("maskotTidur"));
  }

  /* ================= Menerima kendali dari Remote ================= */
  function terima(baru) {
    const anakLama = state.anakAktif && state.anakAktif.id;
    state = baru || {};
    const a = state.anakAktif;
    if (state.modeId !== modeIdTerakhir) { modeIdTerakhir = state.modeId; tab = ["belajar", "hijaiyah", "tanya", "baca", "koding"].includes(state.mode) ? state.mode : "belajar"; if (state.mode !== "baca") tutupBuku(); tutupKoding(); }
    gambarRak(); gambarKoding(); document.body.dataset.zona = a ? a.jenjang : "TK";
    $("namaAnak").textContent = a ? a.nama : "Menunggu giliran";
    $("zona").textContent = a ? a.jenjang + (a.kelas ? " " + a.kelas : "") : "-";
    $("tabTanya").textContent = "Tanya " + T.MASKOT[T.temanAnak(a)].nama;
    $("judulTanya").textContent = "Tanya " + T.MASKOT[T.temanAnak(a)].nama;
    if (a && a.id !== anakLama) { ubahMaskot(T.temanAnak(a), "idle"); $("gelembung").textContent = "Assalamu'alaikum, " + a.nama + "! Yuk belajar bersama!"; segarkanBintang(); tutupMaksud(); $("jawabanTanya").textContent = "Tulis pertanyaanmu di atas ya."; $("dengarJawaban").hidden = true; }
    $("tanyaSuara").hidden = !(Pengenal && state.tanyaSuara); const izin = Boolean(a && a.izinRekam); gambarSoal(state.soal || null);
    if (izin !== terima.izin) { terima.izin = izin; if (!RK.merekam() && !rekaman) siapkanRekam(); }
    SU.aturNada(state.nadaSuara);
    if (state.suaraVersi !== terima.suara) { terima.suara = state.suaraVersi; if (sudahMulai) SU.muat(); }
    gambarMode();
    if (sudahMulai) putarPesan();
  }

  /* ================= Koding ================= */
  const KD = window.TarbiyaKoding; let tingkat = null, program = [], tujuan = null, jalanKoding = 0, gagalKoding = 0, kodingTampil = "", ditolak = null;
  const BALOK = { U: ["atas", "Atas"], D: ["bawahPanah", "Bawah"], L: ["kiri", "Kiri"], R: ["kanan", "Kanan"], A: ["bunga", "Ambil"], J: ["bunga", "Jika ada, ambil"], X: ["putaran", "Ulangi"] };
  const KA = window.TarbiyaKodingAcak, kelasAngka = () => { const a = state.anakAktif; return a.jenjang === "TK" ? 0 : Number(a.kelas) || 1; }; let sesi = null;
  /** Kemajuan disimpan di perangkat dan dikirim ke Remote, yang menaruhnya di data keluarga. Jadi tetap ada bila ganti tablet. */
  function maju() { const a = state.anakAktif; if (!a) return KA.gabung(); let d = null; try { d = JSON.parse(ingat("koding2_" + a.id) || "null"); } catch (e) { /* mulai baru */ } return KA.gabung(state.kodingMaju && state.kodingMaju[a.id], d); }
  function catatMaju(ubah) { const a = state.anakAktif, d = maju(), b = JSON.stringify(d); ubah(d); const k = KA.gabung(d), n = JSON.stringify(k); if (n === b) return; ingat("koding2_" + a.id, n); S.kirimDariAnak({ jenis: "koding", idAnak: a.id, teks: n }).catch(() => {}); gambarKoding(); }
  function gambarKoding() {
    const a = state.anakAktif, tanpaK = state.koding === false, tanpaM = state.matematika === false, mati = !a || (tanpaK && tanpaM); $("tabKoding").hidden = mati; if (mati) { if (tab === "koding") tab = "belajar"; tutupKoding(); return; }
    if (sesi && ((tanpaK && !sesi.mtk) || (tanpaM && sesi.mtk))) tutupKoding(); const bagian = tanpaK ? "mat" : tanpaM ? "koding" : ingat("jelajah_" + a.id) || "mat"; $("segMat").hidden = tanpaM; $("segKoding").hidden = tanpaK; [["segMat", "mat", "daftarMat"], ["segKoding", "koding", "daftarKoding"]].forEach(([b, n, d]) => { $(b).classList.toggle("dipilih", bagian === n); $(b).setAttribute("aria-pressed", String(bagian === n)); $(d).hidden = bagian !== n; });
    const t = maju(), k = a.id + a.jenjang + a.kelas + JSON.stringify(t); if (k === kodingTampil) return; kodingTampil = k; gambarMat(t);
    const L = kartuLevel("Petualangan Mimi", t.l, t.l > 1 ? "Kamu sudah melewati " + (t.l - 1) + " level. Ayo lanjut dari tempat terakhir!" : "Mulai dari yang mudah, lalu makin menantang.", () => mulaiLevel(), "lanjutKoding");
    const B = el("div", undefined, "bebas"), kartu = (id, j, isi, f) => { const b = el("button"); b.type = "button"; b.id = id; b.append(el("span", j), el("small", isi)); b.onclick = f; B.append(b); }; kartu("mainPola", "Pola", "Tebak lanjutannya. Tingkat " + t.p, () => mulaiBebas("pola")); if (a.jenjang !== "TK") kartu("mainSandi", "Sandi", "Pecahkan kata rahasia. Tingkat " + t.s, () => mulaiBebas("sandi")); kartu("mainTaman", "Taman acak", "Selalu taman baru. Tingkat " + t.t, () => mulaiBebas("taman")); kartu("mainBuatan", "Taman buatanku", "Buat tamanmu sendiri", bukaBuatan);
    const D = el("details"), W = el("div"); D.append(el("summary", "Latihan per bab"), W); D.open = Boolean($("babKoding") && $("babKoding").open); D.id = "babKoding";
    W.append(...KD.babUntuk(a.jenjang, a.kelas).map((b) => { const c = el("section", undefined, "babKoding"), g = el("div", undefined, "tingkat"), lewat = t.b[b.id]; b.tingkat.forEach((x, i) => { const n = el("button", i < lewat ? "⭐" : x.no, i < lewat ? "selesai" : ""); n.type = "button"; n.disabled = i > lewat; n.setAttribute("aria-label", b.judul + " tingkat " + x.no + (i < lewat ? ", selesai" : n.disabled ? ", terkunci" : "")); n.onclick = () => { sesi = null; bukaTingkat(x); }; g.append(n); }); c.append(el("h3", b.judul), el("p", b.arti), g); return c; }));
    $("daftarKoding").replaceChildren(L, el("h3", "Main bebas"), B, D);
  }

  const el = (tag, isi, kelas) => { const e = document.createElement(tag); if (isi !== undefined) e.textContent = isi; if (kelas) e.className = kelas; return e; };
  ["segMat", "segKoding"].forEach((b) => { $(b).onclick = () => { ingat("jelajah_" + state.anakAktif.id, b === "segMat" ? "mat" : "koding"); gambarKoding(); $("vKoding").scrollTop = 0; }; });

  /* ---------- Petualangan Matematika ---------- */
  const MT = window.TarbiyaMatematika, kunciKelas = () => "k" + Math.min(6, kelasAngka()), sulitnya = () => { try { return JSON.parse(ingat("mtk_" + state.anakAktif.id) || "{}"); } catch (e) { return {}; } };
  function kartuLevel(judul, n, sub, f, id) { const L = el("section", undefined, "lanjutkan"), garis = el("div", undefined, "lintasan"), b = el("button", n > 1 ? "Lanjutkan level " + n : "Mulai level 1", "btn btn-madu besar"), awal = Math.max(1, n - 2); b.type = "button"; b.id = id; b.onclick = f; garis.setAttribute("aria-hidden", "true"); for (let i = awal; i < awal + 7; i++) garis.append(el("span", i < n ? "⭐" : i, i < n ? "lewat" : i === n ? "kini" : "")); L.append(el("h3", judul), el("p", sub), garis, b); return L; }
  function gambarMat(t) {
    const k = kelasAngka(), n = t.m[kunciKelas()] || 1, x = MT.level(n, k), B = el("div", undefined, "bebas");
    B.append(...MT.ahliKelas(k).map((id) => { const b = el("button", undefined, t.w.includes(id) ? "sulit" : ""); b.type = "button"; b.dataset.ahli = id; b.append(el("span", MT.AHLI[id].nama), el("small", t.w.includes(id) ? "Yuk latihan lagi" : "5 soal")); b.onclick = () => mulaiMat({ asal: "bebas", ahli: id, t: x.t, judul: MT.AHLI[id].nama }); return b; }));
    $("daftarMat").replaceChildren(kartuLevel("Petualangan Matematika", n, "Level ini tentang " + MT.AHLI[x.ahli].nama.toLowerCase() + ". Ada 5 soal.", () => mulaiLevelMat(), "lanjutMat"), el("h3", "Pilih latihan"), B);
  }
  function mulaiLevelMat() { const n = maju().m[kunciKelas()] || 1, x = MT.level(n, kelasAngka()); mulaiMat({ asal: "level", n, ahli: x.ahli, t: x.t, judul: "Level " + n }); }
  function mulaiMat(s) { sesi = { mtk: true, ronde: 1, total: 0, salah: 0, ...s }; tutupPapan(); tampil("main", true); $("mainJudul").textContent = s.judul; soalMat(); }
  /** Mencatat keahlian yang sering keliru. Keahlian itu muncul lagi di soal kelima level berikutnya sampai anak bisa. */
  function catatSulit(id, salah) { const w = sulitnya(); w[id] = Math.max(0, Math.min(5, (w[id] || 0) + (salah ? salah : -1))); if (!w[id]) delete w[id]; ingat("mtk_" + state.anakAktif.id, JSON.stringify(w)); return Object.entries(w).filter(([x, v]) => v >= 2 && MT.ahliKelas(kelasAngka()).includes(x)).sort((x, y) => y[1] - x[1]).map((x) => x[0]).slice(0, 4); }
  const SVG = (isi, w, h, vb) => '<svg viewBox="' + vb + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + isi + "</svg>";
  function gambarSoalMat(g) {
    const w = el("div", undefined, "gambar-mat"); if (g.j === "benda") { const rapat = g.n.length > 3; if (g.n.length === 2 && !g.tanda) w.classList.add("dua"); g.n.forEach((n, i) => { if (i && g.tanda) w.append(el("span", g.tanda, "tanda-mat")); const k = el("div", undefined, "kawanan" + (rapat ? " rapat" : "")); k.innerHTML = Array.from({ length: n }, (_, j) => '<svg viewBox="0 0 24 24" aria-hidden="true"' + (g.coret && j >= n - g.coret ? ' class="coret"' : "") + ">" + GAMBAR.bunga + "</svg>").join(""); w.append(k); }); }
    if (g.j === "uang") g.d.forEach((n) => w.append(el("span", "Rp" + String(n).replace(/\B(?=(\d{3})+$)/g, "."), n < 1000 ? "koin" : "lembar-uang")));
    if (g.j === "jam") { const garis = (s, p, b, c) => { const r = s * Math.PI / 180; return '<line x1="100" y1="100" x2="' + (100 + p * Math.sin(r)).toFixed(1) + '" y2="' + (100 - p * Math.cos(r)).toFixed(1) + '" stroke="' + c + '" stroke-width="' + b + '" stroke-linecap="round"/>'; }; let x = '<circle cx="100" cy="100" r="95" fill="#fffdf7" stroke="#256a99" stroke-width="7"/>'; for (let i = 1; i <= 12; i++) { const q = i * Math.PI / 6; x += '<text x="' + (100 + 76 * Math.sin(q)).toFixed(1) + '" y="' + (107 - 76 * Math.cos(q)).toFixed(1) + '" text-anchor="middle" font-size="20" font-weight="800" fill="#24384a">' + i + "</text>"; } for (let i = 0; i < 60; i++) { const q = i * Math.PI / 30, a = i % 5 ? 90 : 87; x += '<line x1="' + (100 + a * Math.sin(q)).toFixed(1) + '" y1="' + (100 - a * Math.cos(q)).toFixed(1) + '" x2="' + (100 + 92 * Math.sin(q)).toFixed(1) + '" y2="' + (100 - 92 * Math.cos(q)).toFixed(1) + '" stroke="#8a9dab" stroke-width="1.500"/>'; } w.innerHTML = SVG(x + garis((g.jam % 12) * 30 + g.menit / 2, 42, 9, "#b83f68") + garis(g.menit * 6, 62, 6, "#256a99") + '<circle cx="100" cy="100" r="6" fill="#24384a"/>', "min(230px,34vh)", "min(230px,34vh)", "0 0 200 200").replace(/width="min[^"]*" height="min[^"]*"/, 'style="width:min(230px,34vh);height:min(230px,34vh)"'); }
    if (g.j === "pecahan") { const l = 300 / g.b; w.innerHTML = '<svg viewBox="0 0 304 84" style="width:min(340px,76vw)" aria-hidden="true">' + Array.from({ length: g.b }, (_, i) => '<rect x="' + (2 + i * l).toFixed(1) + '" y="2" width="' + l.toFixed(1) + '" height="80" fill="' + (i < g.x ? "#f6b93b" : "#fff") + '" stroke="#24384a" stroke-width="3"/>').join("") + "</svg>"; }
    if (g.j === "persegi") { const k = Math.min(220 / g.p, 120 / g.l), p = g.p * k, l = Math.max(26, g.l * k); w.innerHTML = '<svg viewBox="0 0 300 ' + (l + 44).toFixed(0) + '" style="width:min(340px,76vw)" aria-hidden="true"><rect x="12" y="8" width="' + p.toFixed(1) + '" height="' + l.toFixed(1) + '" fill="#cfe6f5" stroke="#256a99" stroke-width="4"/><text x="' + (12 + p / 2).toFixed(1) + '" y="' + (l + 34).toFixed(1) + '" text-anchor="middle" font-size="20" font-weight="800" fill="#24384a">' + g.p + ' cm</text><text x="' + (p + 20).toFixed(1) + '" y="' + (l / 2 + 15).toFixed(1) + '" font-size="20" font-weight="800" fill="#24384a">' + g.l + " cm</text></svg>"; }
    if (g.j === "bentuk") { const n = { segitiga: 3, "segi lima": 5, "segi enam": 6 }[g.b], f = ' fill="#2f77bd"', t = g.b === "lingkaran" ? '<circle cx="70" cy="70" r="58"' + f + "/>" : g.b === "persegi" ? '<rect x="18" y="18" width="104" height="104"' + f + "/>" : g.b === "persegi panjang" ? '<rect x="4" y="36" width="132" height="68"' + f + "/>" : '<polygon points="' + Array.from({ length: n }, (_, i) => { const q = i * 2 * Math.PI / n; return (70 + 62 * Math.sin(q)).toFixed(1) + "," + ((n === 3 ? 82 : 70) - 62 * Math.cos(q)).toFixed(1); }).join(" ") + '"' + f + "/>"; w.innerHTML = SVG(t, 170, 170, "0 0 140 140"); } return w;
  }
  function soalMat() {
    const s = sesi, n = ++jalanKoding, k = kelasAngka(), w = maju().w.filter((x) => x !== s.ahli && MT.ahliKelas(k).includes(x)), ulang = s.asal === "level" && s.ronde === 5 && w.length ? w[Math.floor(Math.random() * w.length)] : null; let q, g = 0; do q = MT.buat(ulang || s.ahli, ulang ? Math.max(1, s.t - 1) : s.t, k); while (JSON.stringify([q.soal, q.gambar]) === s.lalu && g++ < 20); s.lalu = JSON.stringify([q.soal, q.gambar]); s.salah = 0;
    $("mainRonde").textContent = s.ronde + " dari 5"; $("mainKabar").textContent = ulang ? "Ingat-ingat lagi: " + q.nama.toLowerCase() : s.asal === "level" ? q.nama : q.isian ? "Ketuk angkanya, lalu tekan Cek." : "Pilih jawaban yang tepat."; const isi = [el("p", q.soal, "soal-mat" + (q.soal.length > 24 ? " panjang" : ""))]; if (q.kecil) isi.push(el("p", q.kecil, "kecil-mat")); if (q.gambar) isi.unshift(gambarSoalMat(q.gambar)); let tamat = false; const teman = T.temanAnak(state.anakAktif), baca = MT.lafal(q), bisa = baca && baca.every((u) => SU.punya(teman, T.bersihUcap(u))), otomatis = k <= 1; if (bisa) { const b = el("button", undefined, "btn btn-putih dengar-mat"); b.type = "button"; b.id = "dengarMat"; b.innerHTML = T.ikon("ulang") + "<span>Dengarkan</span>"; b.onclick = () => ucapPunya(baca); isi.push(b); if (otomatis) ucapPunya(baca); else SU.diam(); } const P = el("div"), kunciTombol = () => P.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    const beres = async (benar) => { tamat = true; kunciTombol(); s.total += s.salah; const sulit = catatSulit(q.ahli, s.salah); if (JSON.stringify(sulit) !== JSON.stringify(maju().w)) catatMaju((d) => { d.w = sulit; }); if (benar) { const puji = ucapBenar(), jeda = (ms) => new Promise((ok) => setTimeout(ok, ms)); $("mainKabar").textContent = "Benar! " + q.cara; await Promise.all([jeda(s.salah ? 2200 : 1500), otomatis ? Promise.race([puji, jeda(5000)]) : 0]); if (n === jalanKoding) lanjutMat(); return; }
      $("mainKabar").textContent = "Tidak apa-apa, kita lihat caranya."; const c = el("button", "Aku mengerti", "btn btn-utama besar"); c.id = "mengerti"; c.type = "button"; c.onclick = () => { if (n === jalanKoding) lanjutMat(); }; P.className = "isian-mat"; const ket = el("div", undefined, "cara-mat"); ket.append(el("p", "Jawabannya " + q.jawab), el("p", q.cara)); P.replaceChildren(ket, c); c.focus(); };
    const jawab = (x, b) => { if (tamat) return; if (x === q.jawab) { if (b) b.classList.add("benar"); return beres(true); } s.salah++; if (b) { b.classList.add("salah"); b.disabled = true; } if (s.salah >= 2) { SU.diam(); return beres(false); } $("mainKabar").textContent = "Belum tepat. " + q.petunjuk; if (otomatis) ucapPunya(U("salah", T.temanAnak(state.anakAktif))); };
    if (q.pilihan) { P.className = "pilihan-mat"; P.append(...q.pilihan.map((x) => { const b = keping(x, "button"); b.onclick = () => jawab(x, b); return b; })); }
    else { P.className = "isian-mat"; const o = el("output", ""), T2 = el("div", undefined, "tombol-angka"); o.id = "isianMat"; let v = ""; o.setAttribute("aria-label", "Jawabanmu"); const tulis = (x) => { v = x; o.textContent = v; }, tekan = (c) => { if (tamat) return; if (c === "hapus") tulis(v.slice(0, -1)); else if (c === "cek") { if (!v) { $("mainKabar").textContent = "Ketuk angkanya dulu."; return; } const x = Number(v); if (x !== q.jawab) tulis(""); jawab(x); } else if (v.length < 6) tulis(v === "0" ? c : v + c); }; P.tekan = tekan; T2.append(..."1234567890".split("").map((c) => { const b = el("button", c); b.type = "button"; b.onclick = () => tekan(c); return b; }), ...[["hapus", "Hapus"], ["cek", "Cek"]].map(([c, t]) => { const b = el("button", c === "cek" ? t : undefined, c); b.type = "button"; if (c === "hapus") b.innerHTML = T.ikon("kiri"); b.setAttribute("aria-label", t); b.onclick = () => tekan(c); return b; })); P.append(o, T2); }
    P.id = "jawabMat"; const kiri = el("div", undefined, "sisi-soal"), bungkus = el("div", undefined, "papan-mat"); kiri.append(...isi); bungkus.append(kiri, P); $("mainIsi").replaceChildren(bungkus); $("mainIsi").scrollTop = 0;
  }
  async function lanjutMat() {
    const s = sesi, n = jalanKoding; if (s.ronde < 5) { s.ronde++; return soalMat(); } const c = s.total ? (s.total > 2 ? 2 : 1) : 0, k = kunciKelas(), level = s.asal === "level", baru = level && s.n === (maju().m[k] || 1); if (level) catatMaju((d) => { d.m[k] = Math.max(d.m[k] || 1, s.n + 1); }); const b = !level || baru ? await beriBintang(level ? "MTK-" + k.toUpperCase() + "-LV" + s.n : "MTK-" + s.ahli.toUpperCase(), c, "Matematika " + (level ? "level " + s.n : s.judul) + " selesai", "Matematika") : 0; if (n !== jalanKoding) return;
    const P = el("div", undefined, "isian-mat"), i = el("img"), l = el("button", level ? "Level " + (s.n + 1) : "Main lagi", "btn btn-utama besar"), x = el("button", "Selesai dulu", "btn btn-putih besar"); i.src = T.gambarMaskot(T.temanAnak(state.anakAktif), "happy"); i.alt = ""; i.style.height = "min(230px, 34vh)"; l.type = x.type = "button"; l.id = "levelLanjut"; l.onclick = () => level ? mulaiLevelMat() : mulaiMat({ asal: s.asal, ahli: s.ahli, t: s.t, judul: s.judul }); x.onclick = () => tutupKoding(); const d = el("div", undefined, "alat-taman"); d.append(x, l); P.append(i, el("p", (level ? "Level " + s.n + " selesai!" : "5 soal selesai!") + (b ? " +" + b + " bintang" : ""), "soal-mat"), d); $("mainKabar").textContent = s.total ? "Bagus, kamu terus mencoba!" : "MasyaAllah, semuanya langsung benar!"; $("mainRonde").textContent = "Selesai"; $("mainIsi").replaceChildren(P);
  }
  document.addEventListener("keydown", (e) => { const P = $("jawabMat"); if (!sesi || !sesi.mtk || !P || !P.tekan || e.ctrlKey || e.metaKey) return; if (/^\d$/.test(e.key)) P.tekan(e.key); else if (e.key === "Backspace") P.tekan("hapus"); else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) P.tekan("cek"); });

  /* ---------- Petualangan dan main bebas ---------- */
  async function beriBintang(id, salah, teks, kategori = "Koding") { const a = state.anakAktif; try { const h = await API.catat("log_jawaban", { idKejadian: "pg-" + T.idBaru("k"), idAnak: a.id, idSoal: id, kategori, percobaan: salah + 1, waktu: S.sekarang() }); if (!h.ok) return 0; pasangBintang(h.summary); S.kirimDariAnak({ jenis: "hasil", idAnak: a.id, teks: teks + (h.bintang ? ", +" + h.bintang + " bintang" : "") }).catch(() => {}); return h.bintang || 0; } catch (e) { return 0; } } // tersimpan di antrean bila internet putus
  function mulaiLevel() { const a = state.anakAktif, n = maju().l, x = KA.level(n, a.jenjang, a.kelas); sesi = { asal: "level", n, jenis: x.jenis, t: x.t, salah: 0, judul: "Level " + n }; bukaJenis(x.tingkat); }
  function mulaiBebas(jenis) { sesi = { asal: "bebas", jenis, t: maju()[jenis[0]], ronde: 1, salah: 0, total: 0, judul: { pola: "Pola", sandi: "Sandi", taman: "Taman acak" }[jenis] }; bukaJenis(); }
  function bukaJenis(tingkatnya) { const s = sesi; if (s.jenis === "taman") { tampil("main", false); bukaTingkat(tingkatnya || KA.taman(s.t, kelasAngka())); return; } tutupPapan(); tampil("main", true); $("mainJudul").textContent = s.judul; $("mainRonde").textContent = s.asal === "level" ? { pola: "Pola", sandi: "Sandi" }[s.jenis] : s.ronde + " dari 5, tingkat " + s.t; s.jenis === "pola" ? gambarPolaMain() : gambarSandi(); }
  /** Dipanggil setelah satu soal selesai dengan benar. Mengembalikan kalimat kabar. */
  async function selesaiSatu() {
    const s = sesi, salah = s.salah; if (s.asal === "level") { const baru = s.n === maju().l; catatMaju((d) => { d.l = Math.max(d.l, s.n + 1); }); const b = baru ? await beriBintang("KOD-LV" + s.n, salah, "Koding level " + s.n + " selesai") : 0; s.lanjut = () => mulaiLevel(); return "Level " + s.n + " selesai!" + (b ? " +" + b + " bintang." : "") + " Lanjut ke level " + (s.n + 1) + "..."; }
    // Tingkat naik bila dua kali langsung benar, turun bila kesulitan. Yang tersimpan adalah tingkat tertinggi.
    s.total += salah; s.beruntun = salah ? 0 : (s.beruntun || 0) + 1; if (s.beruntun >= 2) { s.beruntun = 0; s.t = Math.min(10, s.t + 1); catatMaju((d) => { d[s.jenis[0]] = Math.max(d[s.jenis[0]], s.t); }); } else if (salah >= 2) s.t = Math.max(1, s.t - 1);
    s.salah = 0; if (s.ronde < 5) { s.ronde++; s.lanjut = () => bukaJenis(); return "Benar! Soal berikutnya..."; }
    const b = await beriBintang("KOD-" + s.jenis.toUpperCase(), s.total ? (s.total > 2 ? 2 : 1) : 0, "Koding " + s.judul + ": 5 soal selesai"); s.lanjut = null; return "Hebat, 5 soal selesai!" + (b ? " +" + b + " bintang." : "");
  }
  async function lanjutSesi(kabar, n) { kabar.textContent = await selesaiSatu(); const s = sesi; await new Promise((ok) => setTimeout(ok, 2300)); if (n !== jalanKoding || s !== sesi || !s) return; if (s.lanjut) s.lanjut(); else tutupKoding(); }
  const HEX = { merah: "#cf3d4f", biru: "#2f77bd", kuning: "#e9a713", hijau: "#2f8f55" }, GAMBAR = { lingkar: '<circle cx="12" cy="12" r="9"/>', kotak: '<rect x="3.500" y="3.500" width="17" height="17" rx="2"/>', segitiga: '<path d="M12 3 22 20.500H2z"/>', bintang: '<path d="m12 2 3 6.500 7 .900-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.900z"/>', bunga: '<circle cx="12" cy="6" r="4"/><circle cx="18" cy="12" r="4"/><circle cx="12" cy="18" r="4"/><circle cx="6" cy="12" r="4"/><circle cx="12" cy="12" r="3" fill="#fff"/>', sarang: '<path d="M12 2c6 0 9 5 9 10.500S18 22 12 22 3 18 3 12.500 6 2 12 2z"/><path d="M4 9h16M3.500 14h17" stroke="#fff" stroke-width="2"/>' };
  function keping(x, tag) { const e = document.createElement(tag || "span"); e.className = "keping"; if (typeof x === "object") { e.innerHTML = '<svg viewBox="0 0 24 24" fill="' + HEX[x.w] + '" aria-hidden="true">' + GAMBAR[x.b] + "</svg>"; e.setAttribute("aria-label", x.b + " " + x.w); } else e.textContent = x; if (tag === "button") e.type = "button"; return e; }
  function gambarPolaMain() {
    const n = ++jalanKoding, p = KA.pola(sesi.t, kelasAngka()), b = document.createElement("div"), g = document.createElement("div"); $("mainKabar").textContent = "Mana yang mengisi kotak kosong?"; b.className = "baris-pola"; g.className = "papan-tik"; b.append(...p.deret.map((x, i) => { const k = i === p.lubang ? keping("?") : keping(x); if (i === p.lubang) k.classList.add("lubang"); return k; }));
    g.append(...p.pilihan.map((x) => { const k = keping(x, "button"); k.onclick = () => { if (JSON.stringify(x) !== JSON.stringify(p.jawab)) { k.classList.add("salah"); k.disabled = true; sesi.salah++; $("mainKabar").textContent = "Belum tepat. Lihat lagi dari awal, apa yang berulang?"; if (typeof p.jawab === "number") $("mainKabar").textContent = "Belum tepat. Hitung selisih angka yang bersebelahan."; return; } k.classList.add("benar"); [...g.children].forEach((y) => { y.disabled = true; }); const isi = keping(x); isi.classList.add("benar"); b.querySelector(".lubang").replaceWith(isi); ucapBenar(); $("mainKabar").textContent = "Benar! " + p.aturan; setTimeout(() => { if (n === jalanKoding) lanjutSesi($("mainKabar"), n); }, 1500); }; return k; })); $("mainIsi").replaceChildren(b, g);
  }
  function gambarSandi() {
    const n = ++jalanKoding, p = KA.sandi(sesi.t, kelasAngka(), state.kataSandi && Object.values(state.kataSandi), null, sesi.kata), q = document.createElement("div"), w = document.createElement("div"), g = document.createElement("div"); sesi.kata = p.kata; let di = 0; q.className = "kunci-sandi"; w.className = "kata-sandi"; g.className = "papan-tik"; const teksnya = (x) => p.geser ? x : x + "\ufe0e";
    $("mainKabar").textContent = p.geser ? "Setiap huruf digeser. Kembalikan " + Math.abs(p.geser) + " huruf " + (p.geser > 0 ? "ke belakang" : "ke depan") + " menurut abjad!" : "Pakai kuncinya untuk membaca kata rahasia!";
    if (p.geser) { const s = document.createElement("span"), c = "D"; s.textContent = "Contoh: " + KA.geser(c, p.geser) + " dibaca " + c; q.append(s); const ab = document.createElement("span"); ab.textContent = "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z"; q.append(ab); } else q.append(...p.kunci.map(([x, h]) => { const s = document.createElement("span"); s.textContent = teksnya(x) + " = " + h; return s; }));
    const kotak = p.sandi.map((x) => { const d = document.createElement("div"), k = keping(""); d.append(teksnya(x), k); w.append(d); return k; }), giliran = () => kotak.forEach((k, i) => k.classList.toggle("giliran", i === di)); giliran();
    g.append(...p.huruf.map((h) => { const k = keping(h, "button"); k.onclick = () => { if (di >= p.kata.length) return; if (h !== p.kata[di]) { sesi.salah++; k.classList.add("salah"); setTimeout(() => k.classList.remove("salah"), 600); $("mainKabar").textContent = "Belum tepat. Cocokkan simbol ke-" + (di + 1) + " sekali lagi."; return; } kotak[di].textContent = h; kotak[di].classList.add("benar"); di++; giliran(); if (di === p.kata.length) { [...g.children].forEach((y) => { y.disabled = true; }); ucapBenar(); $("mainKabar").textContent = "Kata rahasianya " + p.kata + "!"; setTimeout(() => { if (n === jalanKoding) lanjutSesi($("mainKabar"), n); }, 1500); } }; return k; })); $("mainIsi").replaceChildren(q, w, g);
  }
  const ucapPunya = (d, m = T.temanAnak(state.anakAktif)) => { d = [].concat(d).map(T.bersihUcap); return d.every((u) => SU.punya(m, u)) ? SU.ucapkan(d, m) : Promise.resolve(); }, ucapBenar = () => ucapPunya(U("benar", T.temanAnak(state.anakAktif)));

  /* ---------- Taman buatan anak ---------- */
  function bukaBuatan() {
    const kunci = "taman_" + state.anakAktif.id; let d; try { d = JSON.parse(ingat(kunci) || "null"); } catch (e) { d = null; } let P = Array.isArray(d) && d.length === 5 ? d.map((x) => [...x]) : ["M....", ".....", ".....", ".....", "....H"].map((x) => [...x]), alat = "#"; sesi = null; tutupPapan(); jalanKoding++; tampil("main", true); $("mainJudul").textContent = "Taman buatanku"; $("mainRonde").textContent = "Bebas"; $("mainKabar").textContent = "Pilih benda, lalu ketuk petak. Setelah itu coba mainkan!";
    const g = document.createElement("div"), t = document.createElement("div"), b = document.createElement("div"), simpan = () => ingat(kunci, JSON.stringify(P.map((x) => x.join("")))); g.className = "buatan"; g.style.setProperty("--n", 5); t.className = b.className = "alat-taman"; const NAMA = { "#": "Semak", B: "Bunga", M: "Mimi", H: "Sarang", ".": "Hapus" };
    const gambar = () => { g.replaceChildren(...P.flatMap((x, i) => x.map((k, j) => { const e = document.createElement("button"); e.type = "button"; e.className = { "#": "semak", H: "sarangMimi", B: "kembang" }[k] || ""; e.setAttribute("aria-label", "Baris " + (i + 1) + " kolom " + (j + 1) + ", " + (k === "." ? "rumput" : NAMA[k])); if (k === "B") e.innerHTML = T.ikon("bunga"); if (k === "M") { const m = document.createElement("img"); m.src = T.gambarMaskot("mimi", "idle"); m.alt = ""; e.append(m); } if (k === "H") e.innerHTML = '<svg viewBox="0 0 24 24" fill="#d98e1f" aria-hidden="true">' + GAMBAR.sarang + "</svg>"; e.onclick = () => { if (alat === "B" && k !== "B" && P.flat().filter((y) => y === "B").length >= 5) { $("mainKabar").textContent = "Bunganya paling banyak lima."; return; } if (alat === "M" || alat === "H") P = P.map((y) => y.map((z) => z === alat ? "." : z)); P[i][j] = alat; simpan(); gambar(); }; return e; })));
      t.replaceChildren(...Object.keys(NAMA).map((k) => { const e = document.createElement("button"); e.type = "button"; e.className = "btn btn-putih" + (k === alat ? " dipilih" : ""); e.textContent = NAMA[k]; e.setAttribute("aria-pressed", String(k === alat)); e.onclick = () => { alat = k; gambar(); }; return e; })); };
    const coba = document.createElement("button"), acak = document.createElement("button"); coba.type = acak.type = "button"; coba.id = "cobaTaman"; coba.className = "btn btn-utama"; coba.textContent = "Mainkan tamanku"; acak.className = "btn btn-putih"; acak.textContent = "Kosongkan"; acak.onclick = () => { P = ["M....", ".....", ".....", ".....", "....H"].map((x) => [...x]); simpan(); gambar(); }; coba.onclick = () => { const h = KA.tamanAnak(P.map((x) => x.join(""))); if (h.salah) { $("mainKabar").textContent = h.salah; return; } sesi = { asal: "buatan", judul: "Taman buatanku" }; tampil("main", false); bukaTingkat(h.tingkat); }; b.append(acak, coba); gambar(); $("mainIsi").replaceChildren(t, g, b);
  }
  $("tutupMain").onclick = () => tutupKoding();
  function bukaTingkat(x) { tingkat = x; gagalKoding = 0; program = JSON.parse(JSON.stringify(x.mulai || [])); tujuan = null; ditolak = null; jalanKoding++; SU.diam(); $("kodingJudul").textContent = sesi ? sesi.judul + (sesi.asal === "bebas" ? ", " + sesi.ronde + " dari 5" : "") : x.bab.judul + " " + x.no; $("kodingKabar").textContent = x.bab.arti; tampil("koding", true); gambarPeta(); gambarProgram(); }
  function tutupPapan() { tingkat = null; tampil("koding", false); }
  function tutupKoding() { const buatan = sesi && sesi.asal === "buatan" && tingkat; if (!tingkat && $("main").hidden) return; tutupPapan(); jalanKoding++; sesi = null; tampil("main", false); SU.diam(); if (buatan && tab === "koding" && modeNyata() === "koding") bukaBuatan(); }
  function gambarPeta() {
    const P = tingkat.peta, g = document.createElement("div"), m = document.createElement("img"); g.className = "petak"; $("kodingPeta").style.setProperty("--n", P[0].length); $("kodingPeta").style.setProperty("--b", P.length);
    P.forEach((b, i) => [...b].forEach((k, j) => { const s = document.createElement("span"); if (k === "#") s.className = "semak"; if (k === "H") { s.className = "sarangMimi"; s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c5 0 7.500 4 8.500 8.500.800 4-1 10-8.500 10s-9.300-6-8.500-10C4.500 6.500 7 2.500 12 2.500z" fill="#d98e1f"/><path d="M5 8.500h14M3.800 13h16.400M5.200 17.500h13.600" stroke="#8a5510" stroke-width="1.600"/><circle cx="12" cy="15" r="2.600" fill="#5b3608"/></svg>'; } if (k === "B") { s.className = "kembang"; s.dataset.di = i + "," + j; s.innerHTML = T.ikon("bunga"); } if (k === "M") { m.style.setProperty("--r", i); m.style.setProperty("--c", j); } g.append(s); }));
    m.src = T.gambarMaskot("mimi", "idle"); m.alt = ""; m.id = "mimiKoding"; g.append(m); $("kodingPeta").setAttribute("aria-label", "Taman " + P.length + " baris " + P[0].length + " kolom. Mimi harus sampai ke sarang."); $("kodingPeta").replaceChildren(g);
  }
  const isiTujuan = () => tujuan === null ? program : program[tujuan].isi;
  function gambarProgram(kini, salah) {
    const buat = (k, kelas, f, label) => { const b = document.createElement("button"); b.type = "button"; b.className = "balok " + (k === "A" || k === "J" ? "ambil " : "") + kelas; b.innerHTML = T.ikon(BALOK[k][0]); if (k === "J" || k === "A") b.append(k === "J" ? "Jika" : "Ambil"); b.setAttribute("aria-label", label || BALOK[k][1]); b.onclick = f; return b; }, tanda = (i, j) => (kini && kini[0] === i && kini[1] === j ? (salah ? "keliru" : "jalan") : ditolak && !kini && ditolak[0] === i && ditolak[1] === j ? "keliru" : ""), hapus = (d, i, dalam) => (e) => { e.stopPropagation(); ditolak = null; d.splice(i, 1); if (dalam !== undefined) tujuan = dalam; else if (tujuan !== null && i < tujuan) tujuan--; gambarProgram(); };
    $("kodingProgram").replaceChildren(...program.map((k, i) => {
      if (!k.isi) return buat(k, tanda(i, -1), hapus(program, i), "Hapus " + BALOK[k][1]);
      const w = document.createElement("div"), n = document.createElement("button"), h = document.createElement("button"); w.className = "ulangan" + (tujuan === i ? " tujuan" : ""); n.type = h.type = "button"; n.className = "balok ulang"; n.innerHTML = T.ikon("putaran"); n.append(k.n + "×"); n.setAttribute("aria-label", "Ulangi " + k.n + " kali. Ketuk untuk mengganti jumlah"); n.onclick = (e) => { e.stopPropagation(); ditolak = null; k.n = k.n >= 5 ? 2 : k.n + 1; tujuan = i; gambarProgram(); };
      h.className = "balok hapusUlang"; h.innerHTML = T.ikon("hapus"); h.setAttribute("aria-label", "Hapus balok Ulangi"); h.onclick = (e) => { e.stopPropagation(); ditolak = null; program.splice(i, 1); tujuan = null; gambarProgram(); }; w.onclick = (e) => { e.stopPropagation(); tujuan = i; gambarProgram(); }; w.append(n, ...k.isi.map((y, j) => buat(y, tanda(i, j), hapus(k.isi, j, i), "Hapus " + BALOK[y][1])), h); return w; }));
    $("kodingProgram").classList.toggle("tujuan", tujuan === null && program.some((k) => k.isi)); const pakai = KD.jumlahBalok(program); $("kodingSisa").textContent = pakai + " dari " + tingkat.maks + " balok"; const jalan = Boolean(kini);
    $("kodingAlat").replaceChildren(...tingkat.bab.alat.map((k) => { const b = buat(k, k === "X" ? "ulang" : "", () => { ditolak = null; if (k === "X") { program.push({ n: 2, isi: [] }); tujuan = program.length - 1; $("kodingKabar").textContent = "Masukkan panah ke dalam balok kuning. Ketuk angkanya untuk mengganti jumlah ulangan."; } else isiTujuan().push(k); gambarProgram(); }); if (k === "X") b.append("Ulangi"); b.disabled = jalan || pakai >= tingkat.maks || (k === "X" && pakai + 2 > tingkat.maks); return b; }));
    $("kodingJalan").disabled = jalan || !pakai; $("kodingKosong").disabled = jalan || !program.length; document.querySelectorAll("#kodingProgram button").forEach((b) => { b.disabled = jalan; });
  }
  $("kodingProgram").onclick = () => { if (tujuan !== null) { tujuan = null; gambarProgram(); } };
  const ucapMimi = (k) => { const u = U(k, "mimi"); if (SU.punya("mimi", T.bersihUcap(u))) SU.ucapkan(u, "mimi"); };
  async function jalankanKoding() {
    const x = tingkat, n = ++jalanKoding, r = KD.jalankan(x, program), jeda = (ms) => new Promise((ok) => setTimeout(ok, ms)); ditolak = null; gambarPeta(); const m = $("mimiKoding"); SU.diam(); $("kodingKabar").textContent = "Mimi menjalankan perintahmu..."; gambarProgram([-1, -1]); await jeda(250);
    for (let i = 0; i < r.langkah.length; i++) {
      if (n !== jalanKoding) return; const s = r.langkah[i], akhir = i === r.langkah.length - 1, salah = akhir && ["semak", "keluar", "kosong"].includes(r.hasil); gambarProgram(s.balok, salah); if (salah) { ditolak = s.balok; m.classList.add("guncang"); } else { m.style.setProperty("--r", s.r); m.style.setProperty("--c", s.c); } await jeda(430);
      if (s.ambil) { const b = document.querySelector('#kodingPeta [data-di="' + s.ambil + '"]'); if (b) b.classList.add("diambil"); }
    }
    if (n !== jalanKoding) return; gambarProgram();
    if (r.hasil !== "sampai") { gagalKoding++; if (sesi) sesi.salah = gagalKoding; $("kodingKabar").textContent = KD.KABAR[r.hasil]; ucapMimi("kodingCoba"); return; }
    m.src = T.gambarMaskot("mimi", "happy"); ucapMimi("kodingHebat"); $("kodingJalan").disabled = true;
    if (sesi && sesi.asal === "buatan") { $("kodingKabar").textContent = "Hore! Tamanmu berhasil dimainkan. Kamu pembuat permainan!"; await jeda(2600); if (n === jalanKoding) tutupKoding(); return; }
    // Tingkat bab yang dilewati di Petualangan ikut tercatat selesai.
    const asli = KD.BAB.some((b) => b.tingkat.includes(x)), b = x.bab.tingkat, baru = asli && maju().b[x.bab.id] < x.no; if (baru) catatMaju((d) => { d.b[x.bab.id] = Math.max(d.b[x.bab.id], x.no); });
    if (sesi) return lanjutSesi($("kodingKabar"), n);
    const lanjut = b[b.indexOf(x) + 1]; $("kodingKabar").textContent = "Hore, Mimi sampai di sarang!" + (lanjut ? " Lanjut ke tingkat " + lanjut.no + "..." : " Bab " + x.bab.judul + " selesai!"); if (baru) { const q = await beriBintang(x.id, gagalKoding, "Koding " + x.bab.judul + " " + x.no + " selesai"); if (q) $("kodingKabar").textContent += " +" + q + " bintang"; }
    await jeda(2600); if (n !== jalanKoding) return; if (lanjut) bukaTingkat(lanjut); else tutupKoding();
  }
  $("kodingJalan").onclick = jalankanKoding; $("kodingKosong").onclick = () => { program = []; tujuan = null; ditolak = null; gambarPeta(); gambarProgram(); }; $("tutupKoding").onclick = tutupKoding;

  /* ================= Rak bacaan ================= */
  let bukuKini = null, lembarKini = 0, rakTampil = "";
  const WARNA_BUKU = ["#2c7a7b", "#b5487a", "#3f6fb5", "#a8642a", "#5b7d2f", "#7a559e"];
  const bacaanAnak = () => { const a = state.anakAktif; return a ? Object.entries(state.rak || {}).map(([id, x]) => ({ id, ...x, kelas: Object.values(x.kelas || {}), halaman: Object.values(x.halaman || {}) })).filter((x) => x.jenjang === a.jenjang && (!a.kelas || x.kelas.includes(a.kelas)) && x.halaman.length) : []; };
  function gambarRak() {
    const d = bacaanAnak(), kunci = JSON.stringify([state.anakAktif && state.anakAktif.id, d]); $("tabBaca").hidden = !d.length; if (!d.length && tab === "baca") tab = "belajar";
    if (kunci !== rakTampil) { rakTampil = kunci; $("rak").replaceChildren(...d.map((x) => { const b = document.createElement("button"), j = document.createElement("span"), k = document.createElement("small"); b.type = "button"; b.style.background = WARNA_BUKU[[...x.id].reduce((n, c) => n + c.charCodeAt(0), 0) % WARNA_BUKU.length]; j.textContent = x.judul; k.textContent = x.halaman.length + " halaman"; b.append(j, k); b.onclick = () => bukaBuku(x); return b; })); if (bukuKini && !d.some((x) => x.id === bukuKini.id)) tutupBuku(); }
    const m = state.bukaBacaan; if (m && state.mode === "baca" && m.kirimId !== terima.buku) { terima.buku = m.kirimId; const x = d.find((y) => y.id === m.id); if (x && ingat("buku") !== m.kirimId) bukaBuku(x, m.kirimId); }
  }
  function bukaBuku(x, kirimId) { bukuKini = x; lembarKini = 0; if (kirimId) ingat("buku", kirimId); $("bukuJudul").textContent = x.judul; tampil("buku", true); gambarLembar(); $("bukuMaju").focus(); }
  function tutupBuku() { if (!bukuKini) return; bukuKini = null; tampil("buku", false); SU.diam(); }
  const suaraLembar = () => T.bersihUcap(bukuKini.halaman[lembarKini].isi);
  function gambarLembar() {
    const h = bukuKini.halaman[lembarKini], akhir = lembarKini === bukuKini.halaman.length - 1; $("lembarJudul").textContent = h.judul || ""; $("lembarIsi").textContent = h.isi; $("lembarNomor").textContent = (lembarKini + 1) + " dari " + bukuKini.halaman.length; $("lembar").scrollTop = 0;
    $("bukuMundur").hidden = lembarKini === 0; $("bukuMaju").textContent = akhir ? "Selesai" : "Berikutnya"; $("bukuBaca").hidden = !SU.punya(T.temanAnak(state.anakAktif), suaraLembar());
  }
  let membalik = false;
  function balik(arah) {
    if (!bukuKini || membalik) return; const n = lembarKini + arah; if (n < 0) return; SU.diam(); if (n >= bukuKini.halaman.length) return selesaiBaca();
    const l = $("lembar"); if (matchMedia("(prefers-reduced-motion: reduce)").matches) { lembarKini = n; return gambarLembar(); }
    if (arah < 0) { lembarKini = n; gambarLembar(); l.classList.add("mundur"); setTimeout(() => l.classList.remove("mundur"), 370); return; }
    membalik = true; l.classList.add("maju"); setTimeout(() => { membalik = false; l.classList.remove("maju"); if (bukuKini) { lembarKini = n; gambarLembar(); } }, 320);
  }
  function selesaiBaca() {
    const x = bukuKini, a = state.anakAktif, m = T.temanAnak(a); tutupBuku(); bicara(m, U("selesaiBaca", m), "happy");
    S.kirimDariAnak({ jenis: "selesai_baca", idAnak: a.id, idBacaan: x.id, teks: x.judul.slice(0, 200) }).catch(() => { $("gelembung").textContent = "Kabar selesai membaca belum terkirim. Periksa internet ya."; });
  }
  $("bukuMaju").onclick = () => balik(1); $("bukuMundur").onclick = () => balik(-1); $("tutupBuku").onclick = tutupBuku;
  $("bukuBaca").onclick = () => SU.ucapkan(suaraLembar(), T.temanAnak(state.anakAktif));
  let geser = null; $("bukuPanggung").addEventListener("touchstart", (e) => { geser = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true }); $("bukuPanggung").addEventListener("touchend", (e) => { if (!geser) return; const x = e.changedTouches[0].clientX - geser[0], y = e.changedTouches[0].clientY - geser[1]; geser = null; if (Math.abs(x) > 60 && Math.abs(x) > 1.6 * Math.abs(y)) balik(x < 0 ? 1 : -1); });
  document.addEventListener("keydown", (e) => { if (!bukuKini) return; if (e.key === "ArrowRight") balik(1); if (e.key === "ArrowLeft") balik(-1); if (e.key === "Escape") tutupBuku(); });

  /** Pesan dan selebrasi diputar satu kali saja, juga setelah halaman dimuat ulang. */
  function putarPesan() {
    const p = state.pesanMaskot, c = state.selebrasi;
    if (p && p.id && String(p.id) !== ingat("pesan")) {
      ingat("pesan", p.id);
      if (p.jawaban) jawabTanya(p.teks);
      if (p.jawaban) tab = "tanya", gambarMode();
      bicara(p.maskot, p.teks, p.jawaban ? "happy" : "talk", p.ucap, p.suaraId);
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
    [["belajar", "vBelajar"], ["hijaiyah", "vHijaiyah"], ["tanya", "vTanya"], ["baca", "vBaca"], ["koding", "vKoding"], ["mewarnai", "vWarna"]].forEach(([k, v]) => tampil(v, m === k));
    document.querySelectorAll("[data-tab]").forEach((b) => { b.classList.toggle("aktif", b.dataset.tab === m); b.disabled = m === "mewarnai" || m === "istirahat"; });
    $("mintaWarna").disabled = m === "mewarnai" || m === "istirahat";
    if (m === "mewarnai" && sesiWarna !== state.mewarnai.sesiId) { sesiWarna = state.mewarnai.sesiId; gambarPola(); }
    if (m === "istirahat" || m === "mewarnai") { tutupBuku(); tutupKoding(); } if (m === "istirahat") { SU.diam(); $("murottal").pause(); RK.berhenti(); }
    if (m === "belajar") siapkanTulis();
    detak();
  }
  function detak() {
    if (state.mode !== "mewarnai" || !state.mewarnai) { tampil("ingatMimi", false); return; }
    const w = state.mewarnai, sisa = w.selesaiAt - S.sekarang();
    if (sisa <= 0) { if ($("istirahat").hidden) gambarMode(); tampil("ingatMimi", false); return; }
    const d = Math.ceil(sisa / 1000), teks = String(Math.floor(d / 60)).padStart(2, "0") + ":" + String(d % 60).padStart(2, "0");
    $("sisaWaktu").textContent = teks; $("sisaMimi").textContent = teks;
    const dekat = sisa <= w.peringatanMenit * 60000;
    tampil("ingatMimi", dekat);
    if (dekat && sudahMulai && sudahDiingatkan !== w.sesiId && ingat("mimi") !== w.sesiId) {
      sudahDiingatkan = w.sesiId; ingat("mimi", w.sesiId);
      bicara("mimi", U("waktuMimi", "mimi"), "talk");
    }
  }

  /* ================= Maskot ================= */
  function ubahMaskot(id, pose) { maskotKini = T.MASKOT[id] ? id : "lala"; $("maskot").src = T.gambarMaskot(maskotKini, pose); $("namaMaskot").textContent = T.MASKOT[maskotKini].nama; }
  /** ucap: kalimat yang dibacakan bila berbeda dari tulisan, misalnya tanpa nama anak. */
  function bicara(id, teks, pose, ucap, suaraId) {
    if (!teks) return;
    ucapanKini = [id, teks, pose, ucap, suaraId]; $("gelembung").textContent = teks;
    if (RK.merekam() || mendengar) return; // suara maskot tidak boleh ikut terekam
    ubahMaskot(id, B.poseBicara(T.MASKOT[id] ? id : "lala", pose || "talk")); $("maskot").classList.add("bicara"); $("murottal").pause();
    SU.ucapkan(ucap || teks, maskotKini, () => { $("maskot").classList.remove("bicara"); ubahMaskot(maskotKini, "idle"); }, suaraId);
  }

  /* ================= Soal ================= */
  function gambarSoal(q) {
    if ((q && q.kirimId) === (soalTampil && soalTampil.kirimId)) return;
    soalTampil = q; percobaan = 0; selesai = false;
    tampil("soalKosong", !q); tampil("soalIsi", Boolean(q));
    $("murottal").pause(); $("murottal").removeAttribute("src");
    if (!q) return;
    const tipe = String(q.Tipe_Soal || "pilihan_ganda").toLowerCase(), opsi = [q.Opsi_A, q.Opsi_B, q.Opsi_C].map((o) => o === undefined || o === null ? "" : String(o)).filter((o) => o !== "");
    $("soalLabel").textContent = String(q.Kategori || "Umum").replace(/_/g, " ") + ", level " + (q.Level || 1);
    $("soalTeks").textContent = q.Pertanyaan_Teks || "";
    // Teks Arab disembunyikan bila membocorkan jawaban.
    const bocor = tipe === "pilihan_ganda" && opsi.includes(String(q.Teks_Arab || "").trim());
    const arab = q.Teks_Arab && !tipe.startsWith("menulis") && String(q.Tampilkan_Arab || "Ya").toLowerCase() !== "tidak" && !bocor;
    $("soalArab").textContent = arab ? q.Teks_Arab : ""; tampil("soalArab", Boolean(arab));
    const g = $("soalGambar"); tampil("soalGambar", Boolean(q.Gambar_Ayat)); if (q.Gambar_Ayat) { g.onerror = () => { g.hidden = true; }; g.src = q.Gambar_Ayat; }
    const mp3 = /^https:\/\/.+\.mp3$/i.test(String(q.URL_Audio_Cache || "").trim());
    tampil("tombolMurottal", mp3); if (mp3) $("murottal").src = String(q.URL_Audio_Cache).trim();
    tampil("opsi", tipe === "pilihan_ganda"); tampil("setor", tipe === "suara_setor"); tampil("tulis", tipe.startsWith("menulis"));
    $("petunjuk").hidden = true; siapkanRekam();
    if (tipe === "pilihan_ganda") {
      $("opsi").replaceChildren(...opsi.map((o) => { const b = document.createElement("button"); b.type = "button"; b.className = "option-btn" + (/^[\u0600-\u06FF\s]+$/.test(o) ? " arab" + (o.trim().length < 4 ? " huruf" : "") : ""); b.textContent = o; b.onclick = () => jawab(b, o); return b; }));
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
      if (q.Petunjuk) { $("petunjuk").textContent = q.Petunjuk; $("petunjuk").hidden = false; }
      const c = U("salah", m); bicara(m, c + (q.Petunjuk ? " " + q.Petunjuk : ""), "encourage", q.Petunjuk && anak.jenjang === "TK" ? [c, q.Petunjuk] : c);
      return;
    }
    selesai = true; ingat("selesai", q.kirimId); tandaiBenar();
    bicara(m, U("benar", m), "happy");
    const isi = { idKejadian: "pg-" + q.kirimId, idAnak: anak.id, idSoal: q.ID, kategori: q.Kategori, percobaan, waktu: S.sekarang() };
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
  let hargaTiket = 10, saldo = 0;
  function pasangBintang(s) {
    const a = s && state.anakAktif && s.anak[state.anakAktif.id]; hargaTiket = (s && s.hargaTiket) || 10; saldo = a ? a.saldo : 0;
    $("bintang").textContent = "⭐ " + (a ? a.totalBintang : 0); $("tiket").textContent = "🎨 " + (a ? a.tiket : 0) + " tiket";
    $("sarang").innerHTML = $("rayaSarang").innerHTML = T.sarang(saldo % hargaTiket, hargaTiket);
  }
  function rayakan(n, sabar, catatan, diam) {
    const m = T.temanAnak(state.anakAktif), judul = U("bintang" + Math.max(0, Math.min(3, n)), m);
    $("rayaBintang").textContent = "⭐".repeat(Math.max(0, Math.min(3, n)));
    $("rayaJudul").textContent = judul; $("rayaCatatan").textContent = catatan || ""; tampil("rayaSabar", Boolean(sabar));
    $("rayaMaskot").src = T.gambarMaskot(m, "happy"); tampil("raya", true);
    if (!diam) bicara(m, judul + " " + (catatan || ""), "happy", judul);
  }

  /* ================= Tanya Qais / Lala ================= */
  function hitung(kategori) {
    const k = "tanya_" + state.anakAktif.id + "_" + kategori, hari = new Date(S.sekarang()).toDateString();
    let d = {}; try { d = JSON.parse(ingat(k) || "{}"); } catch (e) { /* mulai dari nol */ }
    const n = d.hari === hari ? d.n + 1 : 1; ingat(k, JSON.stringify({ hari, n })); return n;
  }
  let jawabanSiap = [];
  function jawabTanya(t) { $("jawabanTanya").textContent = t; $("dengarJawaban").hidden = false; }
  $("dengarJawaban").onclick = () => { if (ucapanKini) bicara(...ucapanKini); };
  /* Suara menjadi tulisan memakai pengenal suara bawaan browser, bukan AI aplikasi ini. Hanya tampil bila orang tua mengizinkan. */
  const Pengenal = window.SpeechRecognition || window.webkitSpeechRecognition;
  let mendengar = null;
  function berhentiDengar() { mendengar = null; $("tanyaSuara").classList.remove("merah"); $("tanyaSuara").querySelector("span").textContent = "Bicara"; $("isiTanya").placeholder = "Contoh: Kenapa kita harus berdoa?"; }
  $("tanyaSuara").onclick = () => {
    if (mendengar) { mendengar.stop(); return; }
    SU.diam(); $("murottal").pause(); $("isiTanya").value = ""; $("isiTanya").placeholder = "Aku mendengarkan...";
    const p = new Pengenal(); let akhir = "", galat = ""; p.lang = "id-ID"; p.interimResults = true; p.maxAlternatives = 1; mendengar = p;
    $("tanyaSuara").classList.add("merah"); $("tanyaSuara").querySelector("span").textContent = "Selesai";
    p.onresult = (e) => { if (mendengar !== p) return; const t = [...e.results].map((r) => r[0].transcript).join(" ").trim(); akhir = t.charAt(0).toUpperCase() + t.slice(1, 300); $("isiTanya").value = akhir; };
    p.onerror = (e) => { galat = e.error; };
    p.onend = () => {
      if (mendengar !== p) return; berhentiDengar();
      if (akhir) { setTimeout(() => { if ($("isiTanya").value === akhir && !$("tombolTanya").disabled) $("formTanya").requestSubmit(); }, 1200); return; } // sempat dibaca atau dibetulkan dulu
      $("jawabanTanya").textContent = /not-allowed|service/.test(galat) ? "Mikrofonnya belum diizinkan. Minta bantuan Ayah atau Bunda ya." : galat === "network" ? "Internetnya terputus. Coba lagi atau ketik pertanyaanmu ya." : "Suaramu belum terdengar. Coba tekan Bicara lagi, lalu ucapkan pelan-pelan ya.";
    };
    try { p.start(); } catch (e) { berhentiDengar(); }
  };
  async function tanya(ev) {
    ev.preventDefault(); if (mendengar) { const p = mendengar; berhentiDengar(); p.abort(); }
    const teks = $("isiTanya").value.trim().slice(0, 300); if (!teks) return;
    if (!state.anakAktif) { $("jawabanTanya").textContent = "Tunggu Ayah atau Bunda memilih namamu dulu ya."; return; }
    tutupMaksud(); const materi = P.klasifikasi(teks) === "materi", soalKini = state.mode === "belajar" ? soalTampil : null, boleh = jawabanSiap.filter((x) => !TJ.bocor(x.jawab, soalKini)), ketemu = materi ? TJ.cari(teks, boleh) : null;
    if (ketemu) return pakaiJawaban(teks, ketemu);
    const mirip = materi ? TJ.dekat(teks, boleh, 3) : []; if (mirip.length) return tanyaMaksud(teks, mirip);
    return titip(teks);
  }
  function pakaiJawaban(teks, x) {
    tutupMaksud(); $("isiTanya").value = ""; jawabTanya(x.jawab); bicara(T.temanAnak(state.anakAktif), x.jawab, "talk");
    S.kirimDariAnak({ jenis: "terjawab", idAnak: state.anakAktif.id, teks, idJawab: x.id }).catch(() => {});
  }
  function tutupMaksud() { $("pilihMaksud").hidden = true; $("pilihMaksud").replaceChildren(); }
  /** Tidak ada yang persis sama: anak memilih pertanyaan yang ia maksud, atau menitipkannya ke orang tua. */
  function tanyaMaksud(teks, daftar) {
    const m = T.temanAnak(state.anakAktif), u = U("maksud", m), b = (isi, kelas, f) => { const x = document.createElement("button"); x.type = "button"; x.className = "btn " + kelas; x.textContent = isi; x.onclick = f; return x; };
    $("pilihMaksud").replaceChildren(...daftar.map((x) => b(x.judul, "btn-putih", () => pakaiJawaban(teks, x))), b("Bukan, tanyakan ke Ayah Bunda", "btn-madu", () => { tutupMaksud(); titip(teks); })); $("pilihMaksud").hidden = false; $("isiTanya").value = "";
    $("jawabanTanya").textContent = u; $("dengarJawaban").hidden = true; bicara(m, u, "talk");
  }
  async function titip(teks) {
    const n = hitung(P.klasifikasi(teks)), r = P.tanggapi(teks, n, state.mode === "belajar" || tab === "tanya" ? soalTampil : null, T.LAPOR_MULAI_PERCOBAAN);
    $("tombolTanya").disabled = true;
    try {
      if (r.lapor) await S.kirimDariAnak({ jenis: "tanya", idAnak: state.anakAktif.id, teks, kategori: r.kategori, percobaan: n, idSoal: r.kategori === "minta_jawaban" && soalTampil ? String(soalTampil.ID) : "" });
      $("isiTanya").value = ""; jawabTanya(r.ucapan); bicara(T.temanAnak(state.anakAktif), r.ucapan, r.pose, r.bagian);
    } catch (e) { $("isiTanya").value = teks; $("jawabanTanya").textContent = "Pertanyaanmu belum terkirim karena internet terputus. Coba tekan lagi ya."; }
    finally { $("tombolTanya").disabled = false; }
  }
  async function mintaMewarnai() {
    if (!state.anakAktif || Date.now() - minta < 30000) { $("gelembung").textContent = "Permintaanmu sudah dikirim. Tunggu Ayah atau Bunda ya."; return; }
    minta = Date.now();
    try { await S.kirimDariAnak({ jenis: "minta_mewarnai", idAnak: state.anakAktif.id }); const m = T.temanAnak(state.anakAktif); bicara(m, U("mintaWarna", m), "happy"); }
    catch (e) { minta = 0; $("gelembung").textContent = "Belum terkirim. Coba lagi ya."; }
  }

  /* ================= Hijaiyah ================= */
  T.HIJAIYAH.forEach((h) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "hijaiyah-tile";
    const x = document.createElement("span"), y = document.createElement("span"); x.className = "arab"; x.textContent = h.arab; y.className = "latin"; y.textContent = h.latin; b.append(x, y);
    b.onclick = () => { document.querySelectorAll(".hijaiyah-tile.active").forEach((e) => e.classList.remove("active")); b.classList.add("active"); $("hurufBesar").textContent = h.arab; $("hurufNama").textContent = h.latin; $("hurufMakhraj").textContent = "Tempat keluar: " + h.makhraj; SU.siapkan(); SU.putarHuruf(h.latin); };
    $("papanHuruf").append(b);
  });

  /* ================= Kanvas ================= */
  let warna = "#f0819b";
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
      $("kabarTulis").textContent = "Tulisanmu sudah terkirim!"; bicara(T.temanAnak(a), U("tulisanTerkirim", T.temanAnak(a)), "happy");
    } catch (e) { $("kabarTulis").textContent = "Belum terkirim. Tulisanmu masih ada, coba tekan lagi ya."; }
    finally { t.disabled = $("pilihFoto").disabled = false; }
  }
  $("kirimTulis").onclick = () => { const c = $("kanvasTulis"); if (!c.dataset.isi) { $("kabarTulis").textContent = "Kanvasnya masih kosong. Yuk menulis dulu!"; return; } kirimTulisan(keJpeg(c, c.width, c.height)); };
  $("pilihFoto").onclick = () => $("fotoBuku").click();
  $("fotoBuku").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const b = await createImageBitmap(f, { imageOrientation: "from-image" }); kirimTulisan(keJpeg(b, b.width, b.height)); } catch (x) { $("kabarTulis").textContent = "Foto itu tidak bisa dibuka. Coba foto lagi ya."; } };

  /* ================= Rekam hafalan ================= */
  const layarRekam = (n) => ["rekamAwal", "rekamJalan", "rekamCek"].forEach((k) => tampil(k, k === n));
  function siapkanRekam() {
    RK.berhenti(); rekaman = null; $("kabarRekam").textContent = "";
    const boleh = Boolean(state.anakAktif && state.anakAktif.izinRekam && RK.didukung());
    tampil("kotakRekam", boleh); tampil("setorBiasa", !boleh);
    if (soalTampil && ingat("rekam") === soalTampil.kirimId) { layarRekam(""); $("kabarRekam").textContent = "Bacaanmu sudah terkirim!"; } else layarRekam("rekamAwal");
  }
  async function mulaiRekam() {
    const q = soalTampil; SU.diam(); $("murottal").pause(); $("kabarRekam").textContent = "";
    try {
      const janji = RK.mulai((d) => { $("detikRekam").textContent = Math.floor(d / 60) + ":" + String(d % 60).padStart(2, "0"); });
      layarRekam("rekamJalan"); const h = await janji; if (q !== soalTampil) return;
      if (h.durasi < 1) { layarRekam("rekamAwal"); $("kabarRekam").textContent = "Terlalu sebentar. Coba rekam lagi ya."; return; }
      rekaman = { ...h, id: T.idBaru("r"), q }; if ($("dengarRekam").src) URL.revokeObjectURL($("dengarRekam").src); $("dengarRekam").src = URL.createObjectURL(h.blob); layarRekam("rekamCek");
    } catch (e) { RK.berhenti(); layarRekam("rekamAwal"); $("kabarRekam").textContent = "Mikrofon belum diizinkan. Minta Ayah atau Bunda membantu, atau bacakan langsung."; }
  }
  async function kirimRekaman() {
    const r = rekaman, a = state.anakAktif; if (!r || !a) return;
    $("kirimRekam").disabled = $("ulangRekam").disabled = true; $("kabarRekam").textContent = "Sedang mengirim...";
    try {
      const q = r.q, h = await API.panggil("kirim_rekaman", { idKejadian: r.id, idKirim: q.kirimId, idAnak: a.id, idSoal: String(q.ID), kategori: String(q.Kategori || "Umum"), tugas: String(q.Pertanyaan_Teks || "").slice(0, 300), durasi: r.durasi, audio: await RK.keDataUrl(r.blob) });
      if (!h.ok) throw new Error(h.error);
      await S.kirimDariAnak({ jenis: "rekaman", idAnak: a.id, idRekaman: r.id, idKirim: q.kirimId, idSoal: String(q.ID), kategori: String(q.Kategori || "Umum"), durasi: Math.round(r.durasi), teks: String(q.Pertanyaan_Teks || "").slice(0, 300) });
      ingat("rekam", q.kirimId); $("dengarRekam").pause(); siapkanRekam(); bicara(T.temanAnak(a), U("rekamanTerkirim", T.temanAnak(a)), "happy");
    } catch (e) { $("kabarRekam").textContent = "Belum terkirim. Rekamanmu masih ada, coba tekan Kirim lagi ya."; }
    finally { $("kirimRekam").disabled = $("ulangRekam").disabled = false; }
  }
  $("mulaiRekam").onclick = mulaiRekam; $("stopRekam").onclick = RK.berhenti; $("ulangRekam").onclick = () => { $("dengarRekam").pause(); siapkanRekam(); }; $("kirimRekam").onclick = kirimRekaman;
  const mur = $("murottal"), labelMur = () => { $("tombolMurottal").querySelector("span").textContent = mur.paused ? "Dengar ayat" : "Berhenti"; };
  $("tombolMurottal").onclick = () => { if (mur.paused) { SU.diam(); mur.currentTime = 0; mur.play().catch(() => { $("gelembung").textContent = "Suara ayat belum bisa diputar. Periksa internet ya."; }); } else mur.pause(); };
  ["play", "pause", "ended"].forEach((n) => mur.addEventListener(n, labelMur));

  /* ================= Tombol ================= */
  document.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { if (modeNyata() === "mewarnai") return; tab = b.dataset.tab; gambarMode(); }; });
  $("mintaWarna").onclick = mintaMewarnai;
  $("formTanya").onsubmit = tanya;
  $("ulangi").onclick = () => { if (ucapanKini) bicara(...ucapanKini); };
  $("tutupRaya").onclick = () => tampil("raya", false);
  $("hapusTulis").onclick = () => siapkanTulis(true);
  $("ulangWarna").onclick = gambarPola;
  document.querySelectorAll(".color-dot").forEach((d) => { d.style.background = d.dataset.warna; d.onclick = () => { warna = d.dataset.warna; document.querySelectorAll(".color-dot").forEach((e) => e.classList.toggle("active", e === d)); }; });
  pena($("kanvasTulis"), () => ["#2b4c63", 9]); pena($("kanvasWarna"), () => [warna, 18]);
  // Browser hanya mengizinkan suara setelah layar disentuh.
  $("tombolMulai").onclick = async () => {
    SU.siapkan(); const b = $("tombolMulai"); if (b.disabled) return; b.disabled = true;
    try { if (document.documentElement.requestFullscreen && !T.demo) await document.documentElement.requestFullscreen(); } catch (e) { /* tidak didukung */ }
    b.textContent = "Menyiapkan suara..."; await SU.siapPembuka(45000); b.textContent = "Mulai"; b.disabled = false;
    tampil("layarPembuka", true); tampil("layarMulai", false); await pembuka(); sudahMulai = true; tampil("layarPembuka", false);
    kunciLayar(); gambarMode(); putarPesan();
  };
  /** Obrolan lengkap sekali sehari, sesudahnya cukup sapaan pendek. Bisa dilewati kapan saja. */
  function pembuka() {
    return new Promise((ok) => {
      let usai = false; const hari = new Date(S.sekarang()).toDateString(), lengkap = ingat("pembuka") !== hari, tutup = () => { if (usai) return; usai = true; PB.henti(); ok(); };
      $("lewati").onclick = tutup; setTimeout(tutup, 30000); ingat("pembuka", hari); $("logoPembuka").hidden = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      PB.putar($("filmPembuka"), lengkap).then(tutup, tutup);
    });
  }
  async function kunciLayar() { try { if (navigator.wakeLock && sudahMulai) await navigator.wakeLock.request("screen"); } catch (e) { /* tidak didukung */ } }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kunciLayar(); });
  buka();
})();
