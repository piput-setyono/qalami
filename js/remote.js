(function () {
  const T = window.TARBIYA, S = window.TarbiyaSinkron, API = window.TarbiyaAPI, SU = window.TarbiyaSuara;
  const $ = (id) => document.getElementById(id);
  const el = (tag, isi, kelas) => { const e = document.createElement(tag); if (isi !== undefined) e.textContent = isi; if (kelas) e.className = kelas; return e; };
  const tombol = (isi, kelas, f) => { const b = el("button", isi, "btn " + kelas); b.type = "button"; b.onclick = () => jalankan(b, f); return b; };
  let state = {}, anak = [], ringkas = null, soal = [], jenjangSoal = "", jenjangDaftar = "TK", kategoriPilih = "", suaraAda = new Set(), suaraAktif = false, draf = [], nonaktif = [], pengelola = false, tahunAjaran = "", tundaNaik = new Set(), kodeAktif = null, kiriman = {}, diproses = new Set(), dibuka = false;

  function kabar(t) { const k = $("kabar"); k.textContent = t; k.classList.add("show"); clearTimeout(kabar.t); kabar.t = setTimeout(() => k.classList.remove("show"), 3200); }
  /** Tombol dimatikan selama proses, sehingga ketukan ganda tidak mengirim dua kali. */
  async function jalankan(b, f) { if (b.disabled) return; b.disabled = true; try { await f(); } catch (e) { kabar("Gagal: " + (e.message || e)); } finally { b.disabled = false; } }
  async function api(aksi, isi) { const r = await API.panggil(aksi, isi); if (!r.ok) { const e = new Error(r.error || "Permintaan ditolak."); e.kode = r.kode; throw e; } if (r.summary) { ringkas = r.summary; gambarAnak(); } return r; }
  const aktif = () => anak.find((a) => state.anakAktif && a.id === state.anakAktif.id);
  function wajibAnak() { const a = aktif(); if (!a) throw new Error("Pilih anak dulu."); return a; }

  /* ================= Masuk ================= */
  function layar(nama) { ["muat", "masuk", "belumTerdaftar", "setuju", "utama"].forEach((n) => { $(n).hidden = n !== nama; }); }
  S.mulai("ortu");
  if (T.demo) { $("labelDemo").hidden = false; $("kartuPerangkat").hidden = true; $("keluar").hidden = true; }
  S.pantauMasuk(async (u) => {
    if (!u) return layar("masuk");
    try {
      if (!(await S.adalahOrangTua())) { $("uid").textContent = S.email(); return layar("belumTerdaftar"); }
      const d = await API.panggil("children_list");
      if (d.ok && !d.setuju) return layar("setuju");
      layar("utama"); pengelola = Boolean(d.pengelola || T.demo); $("tambahSoal").hidden = !pengelola; $("kartuKeluarga").hidden = $("barisUmum").hidden = !d.pengelola; if (d.pengelola) muatKeluarga(); if (!dibuka) { dibuka = true; buka(); }
    } catch (e) { layar("masuk"); kabar("Gagal memeriksa akun: " + e.message); }
  });
  $("tombolMasuk").onclick = (e) => jalankan(e.currentTarget, S.masukGoogle);
  $("salinUid").onclick = () => navigator.clipboard.writeText($("uid").textContent).then(() => kabar("Email disalin"));
  $("tombolSetuju").onclick = (e) => jalankan(e.currentTarget, async () => { const r = await API.panggil("persetujuan"); if (!r.ok) throw new Error(r.error); location.reload(); });
  $("cobaLagi").onclick = () => location.reload();
  document.querySelectorAll("[data-keluar]").forEach((b) => { b.onclick = async () => { await S.keluar(); location.reload(); }; });

  async function buka() {
    S.pantauState((s) => { state = s; SU.aturNada(s.nadaSuara); document.querySelectorAll("#pilihSuara [data-nada]").forEach((x) => { x.value = nilaiNada(x.dataset.nada); }); $("izinSuara").checked = Boolean(s.tanyaSuara); $("izinKoding").checked = s.koding !== false; $("izinMat").checked = s.matematika !== false; gambarMajuKoding(); gambarAnak(); gambarTampil(); muatSoal(); });
    S.pantauDariAnak((k) => { kiriman = k; gambarKotak(); });
    S.pantauPerangkat(gambarPerangkat); muatSuara();
    S.pantauTanyaJawab((d) => { tj = d; tjSiap = true; gambarJawaban(); hitungSuara(); gambarKotak(); });
    window.TarbiyaCatatan.mulai((r) => { ringkas = r; gambarAnak(); }, { jeda: 12000, salin: (r) => { $("infoSalin").textContent = r ? "Salinan terakhir pukul " + new Date(S.sekarang()).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + "." : "Salinan tertunda, akan dicoba lagi otomatis."; } });
    try { const d = await api("children_list"); anak = d.anak; tahunAjaran = d.tahunAjaran || ""; await api("summary"); } catch (e) { kabar("Data belum termuat: " + e.message); }
    gambarAnak(); gambarKotak(); muatSoal();
    if (!anak.length && tahunAjaran) { ke("anak"); kabar("Mulai dengan mengisi data anak"); }
  }

  /* ================= Anak ================= */
  function gambarAnak() {
    const hidup = anak.filter((a) => a.status !== "Nonaktif");
    $("daftarAnak").replaceChildren(...hidup.map((a) => {
      const r = ringkas && ringkas.anak[a.id], ya = state.anakAktif && state.anakAktif.id === a.id, b = el("button", undefined, "kartu-anak " + (a.jenjang === "TK" ? "tk" : a.jenjang === "MI" ? "mi" : "sdit") + (ya ? " aktif" : ""));
      b.type = "button"; b.setAttribute("aria-pressed", String(Boolean(ya))); const g = el("img"); g.src = T.gambarMaskot(T.temanAnak(a), ya ? "happy" : "idle"); g.alt = ""; const d = el("div");
      d.append(el("strong", a.nama), el("span", ya ? "Sedang belajar" : kelasnya(a))); b.append(g, d); b.onclick = () => jalankan(b, () => pilihAnak(a)); return b;
    }));
    $("ringkasAnak").replaceChildren(...hidup.map((a) => {
      const r = ringkas && ringkas.anak[a.id], h = (ringkas && ringkas.hargaTiket) || 10, k = el("section", undefined, "panel ringkas"), g = el("img"), d = el("div"), m = el("div");
      g.src = T.gambarMaskot(T.temanAnak(a), "idle"); g.alt = ""; m.innerHTML = T.sarang(r ? r.saldo % h : 0, h);
      d.append(el("strong", a.nama), el("span", kelasnya(a) + (r ? ", ⭐ " + r.totalBintang + ", 💛 " + r.bintangSabar + ", 🎨 " + r.tiket + " tiket" : "")), m);
      if (!a.jenisKelamin || !a.kelas) d.append(el("span", !a.kelas ? "Kelas belum diisi" : "Jenis kelamin belum diisi", "perlu")); if (a.izinRekam) d.append(el("span", "Rekam hafalan diizinkan", "ket"));
      const u = tombol("Ubah", "btn-putih", async () => { $("pilihUbah").value = a.id; $("pilihUbah").onchange(); $("judulUbah").scrollIntoView({ behavior: "smooth" }); }); k.append(g, d, u); return k;
    }));
    $("pilihUbah").replaceChildren(new Option("Anak baru", ""), ...anak.map((a) => new Option(a.nama + " (" + kelasnya(a) + ")" + (a.status === "Nonaktif" ? ", nonaktif" : ""), a.id)));
    $("pilihUbah").value = $("pilihUbah").dataset.pilih || ""; gambarNaik();
  }
  const kelasnya = (a) => a.jenjang + (a.kelas ? " " + a.kelas : "");
  const KELAS = { TK: ["A", "B"], MI: ["1", "2", "3", "4", "5", "6"], SDIT: ["1", "2", "3", "4", "5", "6"] };
  function isiKelas(pilih) { $("anakKelas").replaceChildren(new Option("Pilih", ""), ...KELAS[$("anakJenjang").value].map((k) => new Option(($("anakJenjang").value === "TK" ? "TK " : "Kelas ") + k, k))); $("anakKelas").value = pilih || ""; }
  $("anakJenjang").onchange = () => isiKelas(); isiKelas();
  const simpanAnak = (a, ubah) => api("children_save", { idAnak: a.id, nama: a.nama, jenjang: a.jenjang, kelas: a.kelas, jenisKelamin: a.jenisKelamin, status: a.status, izinRekam: a.izinRekam, ...ubah });
  /** Muncul saat tahun ajaran berganti. Kelas tidak pernah berubah tanpa persetujuan orang tua. */
  function gambarNaik() {
    $("naikKelas").replaceChildren(...anak.filter((a) => a.status !== "Nonaktif" && a.kelas && a.jenisKelamin && tahunAjaran && a.tahunAjaran && a.tahunAjaran !== tahunAjaran && !tundaNaik.has(a.id)).map((a) => {
      const d = KELAS[a.jenjang], lanjut = d[d.indexOf(a.kelas) + 1], c = el("section", undefined, "panel naik"), g = el("div", undefined, "dua");
      c.append(el("strong", "Tahun ajaran " + tahunAjaran + " sudah mulai"), el("p", lanjut ? a.nama + " naik dari " + kelasnya(a) + " ke " + a.jenjang + " " + lanjut + "?" : a.nama + " sudah selesai di " + kelasnya(a) + ". Pilih sekolah dan kelas barunya."));
      const pakai = async (ubah, t) => { const r = await simpanAnak(a, ubah); anak = r.anak; const b = aktif(); if (b && b.id === a.id) await S.ubahState({ anakAktif: ringkasAktif(b) }); gambarAnak(); muatSoal(); kabar(t); };
      g.append(lanjut ? tombol("Ya, naik kelas", "btn-utama", () => pakai({ kelas: lanjut }, a.nama + " sekarang " + a.jenjang + " " + lanjut)) : tombol("Pilih sekolah baru", "btn-utama", async () => { ke("anak"); $("pilihUbah").value = a.id; $("pilihUbah").onchange(); $("judulUbah").scrollIntoView(); }),
        tombol("Tetap " + kelasnya(a), "btn-putih", () => pakai({}, a.nama + " tetap di " + kelasnya(a))));
      c.append(g, tombol("Ingatkan nanti", "tautan", async () => { tundaNaik.add(a.id); gambarNaik(); })); return c;
    }));
  }
  const ringkasAktif = (a) => ({ id: a.id, nama: a.nama, jenjang: a.jenjang, kelas: a.kelas || "", jenisKelamin: a.jenisKelamin || "", izinRekam: Boolean(a.izinRekam) });
  /** Mengganti anak mengosongkan soal anak sebelumnya. */
  async function pilihAnak(a) {
    const m = T.temanAnak(a), sapa = T.UCAPAN.giliran[m];
    await S.ubahState({ anakAktif: ringkasAktif(a), mode: "belajar", modeId: S.sekarang(), soal: null, nilai: null, mewarnai: null, selebrasi: null,
      pesanMaskot: { id: T.idBaru("m"), maskot: m, teks: a.nama + ", " + sapa.charAt(0).toLowerCase() + sapa.slice(1), ucap: sapa } });
    kabar("Giliran " + a.nama);
  }
  $("pilihUbah").onchange = () => { const s = $("pilihUbah"), a = anak.find((x) => x.id === s.value); s.dataset.pilih = s.value; $("anakNama").value = a ? a.nama : ""; $("anakJenjang").value = a ? a.jenjang : "TK"; isiKelas(a && a.kelas); $("anakJk").value = a ? a.jenisKelamin : ""; $("anakStatus").value = a ? a.status : "Aktif"; $("anakRekam").checked = Boolean(a && a.izinRekam); $("barisStatus").hidden = !a; };
  let idAnakBaru = null;
  $("simpanAnak").onclick = (e) => jalankan(e.currentTarget, async () => {
    idAnakBaru = idAnakBaru || T.idBaru("c");
    const id = $("pilihUbah").value;
    const r = await api("children_save", { idKejadian: idAnakBaru, idAnak: id || undefined, nama: $("anakNama").value.trim(), jenjang: $("anakJenjang").value, kelas: $("anakKelas").value, jenisKelamin: $("anakJk").value, status: $("anakStatus").value, izinRekam: $("anakRekam").checked });
    anak = r.anak; idAnakBaru = null; $("pilihUbah").dataset.pilih = ""; gambarAnak(); $("pilihUbah").onchange();
    const a = aktif(); if (a && a.id === id) await S.ubahState(a.status === "Nonaktif" ? { anakAktif: null, soal: null } : { anakAktif: ringkasAktif(a) });
    kabar("Data anak tersimpan"); muatSoal(); await api("summary");
  });

  /* ================= Kendali layar ================= */
  document.querySelectorAll("[data-mode]").forEach((b) => { b.onclick = () => jalankan(b, async () => { await S.ubahState({ mode: b.dataset.mode, modeId: S.sekarang(), mewarnai: null }); kabar("Layar anak: " + b.textContent.trim()); }); });
  async function bukaMewarnai(jenis, idKejadian, idAnak) {
    const r = await api("ticket_use", { idKejadian, idAnak, jenis });
    const mulai = S.sekarang();
    await S.ubahState({ mode: "mewarnai", modeId: mulai, mewarnai: { sesiId: idKejadian, mulaiAt: mulai, selesaiAt: mulai + r.durasiMenit * 60000, peringatanMenit: r.peringatanMenit } });
    $("pilihWarna").hidden = true; kabar("Mewarnai dibuka " + r.durasiMenit + " menit" + (jenis === "HADIAH" ? " sebagai hadiah." : "."));
  }
  $("bukaWarna").onclick = () => { $("pilihWarna").hidden = !$("pilihWarna").hidden; };
  $("warnaTiket").onclick = (e) => jalankan(e.currentTarget, () => bukaMewarnai("PAKAI", T.idBaru("t"), wajibAnak().id));
  $("warnaHadiah").onclick = (e) => jalankan(e.currentTarget, () => bukaMewarnai("HADIAH", T.idBaru("t"), wajibAnak().id));

  function gambarTampil() {
    const q = state.soal, m = state.mode === "mewarnai" && state.mewarnai && S.sekarang() >= state.mewarnai.selesaiAt ? "istirahat" : state.mode;
    const label = { belajar: "Belajar", hijaiyah: "Hijaiyah", tanya: "Tanya", mewarnai: "Mewarnai", istirahat: "Istirahat" };
    $("modeKini").textContent = label[m] || "-";
    document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("dipilih", b.dataset.mode === m));
    $("bukaWarna").classList.toggle("dipilih", m === "mewarnai");
    $("dinilai").replaceChildren(...(q ? [el("span", String(q.Kategori || "Umum").replace(/_/g, " "), "lencana"), el("p", q.Pertanyaan_Teks), el("small", q.ID)] : [el("p", state.anakAktif ? "Belum ada soal. Pilih dari daftar di bawah." : "Pilih anak di atas untuk mulai.")]));
    const pg = q && String(q.Tipe_Soal).toLowerCase() === "pilihan_ganda", n = q && state.nilai && state.nilai.kirimId === q.kirimId ? state.nilai : null;
    $("kotakNilai").hidden = !q; $("infoPg").hidden = !pg; $("beriNilai").hidden = Boolean(pg); $("soalLanjut").hidden = !state.anakAktif;
    document.querySelectorAll("[data-bintang]").forEach((b) => b.classList.toggle("isi", Boolean(n && Number(b.dataset.bintang) <= n.bintang)));
    $("ketNilai").textContent = n ? "Dinilai " + n.bintang + " bintang" + (n.sabar ? " dan Bintang Sabar" : "") + ". Ketuk bintang lain untuk mengubah." : "Ketuk bintang untuk memberi nilai";
    if (q && gambarTampil.q !== q.kirimId) { $("catatan").value = ""; $("catatan").hidden = true; $("sabar").checked = Boolean(n && n.sabar); }
    if (gambarTampil.q !== (q && q.kirimId)) { gambarTampil.q = q && q.kirimId; gambarDaftar(); gambarKotak(); }
  }

  /* ================= Soal ================= */
  async function muatSoal(paksa) {
    const a = aktif() || state.anakAktif || { jenjang: "TK", kelas: "" }, j = kelasnya(a);
    if (j === jenjangSoal && !paksa) return; jenjangSoal = j; jenjangDaftar = a.jenjang; $("jenjangSoal").textContent = j;
    try { const r = await api("questions", { jenjang: a.jenjang, kelas: a.kelas }); if (jenjangSoal !== j) return; soal = r.questions; draf = r.draf || []; nonaktif = r.nonaktif || []; $("susunSoal").hidden = !r.susun; $("bukaPustaka").hidden = !r.pustaka; bisaSusun = Boolean(r.susun); } catch (e) { soal = []; draf = []; nonaktif = []; jenjangSoal = ""; kabar("Bank soal belum termuat: " + e.message); }
    kategoriPilih = ""; gambarDaftar(); hitungSuara();
  }
  const rapi = (k) => String(k || "Umum").replace(/_/g, " ");
  async function putuskan(ids, status) {
    await api("question_status", { ids, status }); const kena = (q) => ids.includes(q.ID), sisa = (q) => !kena(q), pindah = [...draf, ...soal, ...nonaktif].filter(kena).map((q) => ({ ...q, Status: status })); draf = draf.filter(sisa); soal = soal.filter(sisa); nonaktif = nonaktif.filter(sisa); if (status === "Aktif") soal = [...soal, ...pindah]; else nonaktif = [...nonaktif, ...pindah];
    soalSemua = null; gambarDaftar(); hitungSuara(); kabar(ids.length + " soal " + (status === "Aktif" ? "dipakai" : "dinonaktifkan"));
  }
  function gambarDraf() {
    $("kotakDraf").hidden = !draf.length; $("judulDraf").textContent = draf.length + " soal baru untuk " + $("jenjangSoal").textContent + " perlu diperiksa";
    if (!$("kotakDraf").open) return;
    $("daftarDraf").replaceChildren(...[...draf].sort((a, b) => Boolean(b.Dasar) - Boolean(a.Dasar)).map((q) => {
      const c = el("article", undefined, "butir draf"), d = el("div"), o = [q.Opsi_A, q.Opsi_B, q.Opsi_C].filter((x) => x !== "" && x !== undefined), g = el("div", undefined, "dua");
      d.append(el("span", rapi(q.Kategori), "ket"), el("p", q.Pertanyaan_Teks + (q.Teks_Arab ? " " + q.Teks_Arab : "")));
      if (o.length) { const u = el("ul"); o.forEach((x) => u.append(el("li", x, String(x) === String(q.Jawaban_Benar) ? "benar" : ""))); d.append(u); } if (q.Petunjuk) d.append(el("small", "Petunjuk: " + q.Petunjuk)); if (q.Dasar) d.append(el("small", "Dasar di materi: \u201c" + q.Dasar + "\u201d", "dasar"));
      g.append(tombol("Pakai", "btn-utama", () => putuskan([q.ID], "Aktif")), tombol("Tolak", "btn-putih", () => putuskan([q.ID], "Nonaktif"))); d.append(tautUbah(q)); c.append(d, g); return c;
    }));
  }
  $("kotakDraf").ontoggle = gambarDraf;
  $("pakaiSemua").onclick = (e) => jalankan(e.currentTarget, () => putuskan(draf.map((q) => q.ID), "Aktif"));
  const judulKuis = (q) => q.Bacaan && state.rak && state.rak[q.Bacaan] ? "Kuis: " + state.rak[q.Bacaan].judul : "", cocokSaring = (q) => !kategoriPilih || rapi(q.Kategori) === kategoriPilih || judulKuis(q) === kategoriPilih;
  const tautUbah = (q) => { const b = el("button", "Ubah", "tautan rataKiri"); b.type = "button"; b.setAttribute("aria-label", "Ubah soal " + q.ID); b.onclick = () => bukaSoal(q); return b; };
  function gambarNonaktif() {
    $("kotakNonaktif").hidden = !nonaktif.length; $("judulNonaktif").textContent = nonaktif.length + " soal nonaktif"; if (!$("kotakNonaktif").open) return;
    $("daftarNonaktif").replaceChildren(...nonaktif.map((q) => { const c = el("article", undefined, "butir"), d = el("div"); d.append(el("span", rapi(q.Kategori), "ket"), el("p", q.Pertanyaan_Teks), tautUbah(q)); c.append(d, tombol("Pakai lagi", "btn-putih", () => putuskan([q.ID], "Aktif"))); return c; }));
  }
  $("kotakNonaktif").ontoggle = gambarNonaktif;

  /* ---------- Formulir soal ---------- */
  let soalKini = null, bisaSusun = false; const radio = (n) => (document.querySelector('input[name="' + n + '"]:checked') || {}).value, pilihRadio = (n, v) => document.querySelectorAll('input[name="' + n + '"]').forEach((x) => { x.checked = x.value === String(v); }), opsiIsi = [...document.querySelectorAll("[data-opsi]")];
  T.SURAT.forEach((s) => $("soalSurat").append(new Option(s.num + ". " + s.name, s.num)));
  function isiAyatSoal(a) { const s = T.SURAT.find((x) => x.num === Number($("soalSurat").value)); $("soalAyat").replaceChildren(...(s ? Array.from({ length: s.ayat }, (_, i) => new Option("Ayat " + (i + 1), i + 1)) : [new Option("-", "")])); $("soalAyat").disabled = !s; if (s && a) $("soalAyat").value = a; }
  function isiKelasSoal(d, awal = "soal") { const j = $(awal + "Jenjang").value; $(awal + "Kelas").replaceChildren(...KELAS[j].map((k) => { const l = el("label"), i = el("input"); i.type = "checkbox"; i.value = k; i.checked = d.includes(k); l.append(i, el("span", (j === "TK" ? "TK " : "Kelas ") + k)); return l; })); }
  function sesuaikanTipe() { const t = radio("tipeSoal"); $("isianOpsi").hidden = t !== "pilihan_ganda"; $("isianSetor").hidden = t !== "suara_setor"; $("lblArab").textContent = t === "menulis_kanvas" ? "Contoh yang ditulis anak" : "Tulisan Arab (boleh kosong)"; }
  document.querySelectorAll('input[name="tipeSoal"]').forEach((x) => { x.onchange = sesuaikanTipe; }); $("soalSurat").onchange = () => isiAyatSoal(1); $("soalJenjang").onchange = () => isiKelasSoal([]);
  const isiKategori = () => $("daftarKategori").replaceChildren(...[...new Set([...soal, ...draf, ...nonaktif].map((x) => rapi(x.Kategori)))].map((k) => new Option(k)));
  /* ---------- Soal dari materi ---------- */
  let berkasMateri = [];
  const infoBerkas = () => { $("infoBerkas").textContent = berkasMateri.length ? berkasMateri.length + " file dipilih: " + berkasMateri.map((x) => x.nama).join(", ") : "Paling banyak 4 file. Jangan sertakan foto anak atau data pribadi."; };
  /** Foto diperkecil di HP supaya cepat terkirim. PDF dikirim apa adanya. */
  async function siapkanBerkas(f) {
    if (f.type === "application/pdf") { if (f.size > 8e6) throw new Error(f.name + " lebih dari 8 MB."); return RKR.keDataUrl(f); }
    let g; try { g = await createImageBitmap(f); } catch (e) { throw new Error(f.name + " bukan foto yang bisa dibaca."); }
    const k = Math.min(1, 1800 / Math.max(g.width, g.height)), c = el("canvas"); c.width = Math.round(g.width * k); c.height = Math.round(g.height * k); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.85);
  }
  $("susunSoal").onclick = () => { const a = aktif() || { jenjang: "TK", kelas: "" }; $("susunJenjang").value = a.jenjang; isiKelasSoal([a.kelas], "susun"); isiKategori(); ke("susun"); scrollTo(0, 0); };
  $("kembaliSusun").onclick = () => ke("belajar"); $("susunJenjang").onchange = () => isiKelasSoal([], "susun");
  $("pilihBerkas").onclick = () => { $("berkasMateri").value = ""; $("berkasMateri").click(); };
  $("berkasMateri").onchange = () => jalankan($("pilihBerkas"), async () => { const f = [...$("berkasMateri").files]; if (f.length > 4) throw new Error("Paling banyak 4 file."); berkasMateri = []; for (const x of f) berkasMateri.push({ nama: x.name, isi: await siapkanBerkas(x) }); infoBerkas(); });
  $("formSusun").onsubmit = (e) => { e.preventDefault(); jalankan($("mulaiSusun"), async () => {
    const materi = $("susunMateri").value.trim(), kelas = [...$("susunKelas").querySelectorAll("input:checked")].map((x) => x.value), kategori = $("susunKategori").value.trim();
    if (!suaraAktif) throw new Error("Isi kunci Gemini dulu di Lainnya."); if (materi.length < 40 && !berkasMateri.length) throw new Error("Tempel materinya dulu, atau pilih foto."); if (!kelas.length) throw new Error("Pilih minimal satu kelas."); if (!kategori) throw new Error("Isi kategorinya.");
    $("mulaiSusun").textContent = "Gemini sedang menyusun..."; try {
      const r = await api("soal_susun", { jenjang: $("susunJenjang").value, kelas, kategori, jumlah: Number($("susunJumlah").value), materi, berkas: berkasMateri.map((x) => x.isi) });
      if (!r.soal.length) throw new Error("Soal dari materi ini sudah pernah dibuat.");
      $("susunMateri").value = ""; berkasMateri = []; infoBerkas(); await muatSoal(true); ke("belajar"); $("kotakDraf").open = true; gambarDraf(); $("kotakDraf").scrollIntoView();
      const a = aktif(), tampil = a && a.jenjang === $("susunJenjang").value && kelas.includes(a.kelas); kabar(r.soal.length + " soal siap diperiksa" + (r.buang ? ", " + r.buang + " dibuang karena tidak terbukti di materi" : "") + (tampil ? "" : ". Pilih anak dari kelas itu untuk melihatnya"));
    } finally { $("mulaiSusun").textContent = "Susun soal"; }
  }); };
  /* ================= Perpustakaan materi ================= */
  const D = window.TarbiyaDokumen; let pustaka = { materi: [], bacaan: [] }, pustakaSiap = false, materiPilih = null, saringPustaka = "", bacaanKini = null;
  const lencana = (isi) => { const d = el("div", undefined, "deret"); isi.forEach((x) => d.append(el("span", x, "badge"))); return d; }, namaKelas = (x) => x.jenjang + " " + x.kelas.join(", ");
  async function muatPustaka() { const r = await api("pustaka_daftar"); pustaka = { materi: r.materi, bacaan: r.bacaan }; pustakaSiap = true; gambarPustaka(); }
  async function mulaiKuis(id) {
    wajibAnak(); await muatSoal(true); const d = soal.filter((q) => q.Bacaan === id); if (!d.length) throw new Error(draf.some((q) => q.Bacaan === id) ? "Kuisnya masih perlu diperiksa di Belajar." : "Bacaan ini belum punya kuis. Buat dulu di Perpustakaan.");
    kategoriPilih = judulKuis(d[0]); gambarDaftar(); ke("belajar"); await kirimSoal(d[0]);
  }
  async function susunKuis(isi, x) {
    kabar("Gemini menyusun soal..."); const r = await api("soal_susun", { jenjang: x.jenjang, kelas: x.kelas, kategori: [].concat(x.kategori)[0] || "Umum", jumlah: 5, ...isi }); if (!r.soal.length) throw new Error("Soal yang sama sudah pernah dibuat.");
    $("materiKabar").textContent = r.soal.length + " soal dari \u201c" + x.judul + "\u201d siap diperiksa. Pilih anak " + namaKelas(x) + " di atas, lalu buka Belajar."; $("materiKabar").hidden = false; const a = aktif(), lihat = a && a.jenjang === x.jenjang && x.kelas.includes(a.kelas); await muatSoal(true); kabar(r.soal.length + " soal siap diperiksa" + (lihat ? "" : ". Pilih anak " + namaKelas(x) + " untuk melihatnya")); if (lihat) { ke("belajar"); $("kotakDraf").open = true; gambarDraf(); $("kotakDraf").scrollIntoView(); }
  }
  function gambarPustaka() {
    const kat = [...new Set(pustaka.materi.flatMap((m) => m.kategori))].sort(); if (!kat.includes(saringPustaka)) saringPustaka = "";
    $("saringMateri").replaceChildren(...(kat.length > 1 ? ["", ...kat] : []).map((k) => { const b = el("button", k || "Semua", k === saringPustaka ? "dipilih" : ""); b.type = "button"; b.onclick = () => { saringPustaka = k; gambarPustaka(); }; return b; })); $("materiKosong").hidden = pustaka.materi.length > 0;
    $("bagianBacaan").hidden = !pustaka.bacaan.length; $("daftarBacaan").replaceChildren(...pustaka.bacaan.map((b) => {
      const c = el("article", undefined, "panel materi"), g = el("div", undefined, "dua"), siap = b.status === "Aktif"; c.append(el("strong", b.judul), lencana([namaKelas(b), b.halaman.length + " halaman", siap ? "Di rak anak" : "Perlu diperiksa"]));
      if (!siap) g.append(tombol("Periksa", "btn-utama", async () => bukaBacaan(b)));
      else { g.append(tombol("Buka di tablet", "btn-utama", async () => { const a = wajibAnak(); if (a.jenjang !== b.jenjang || !b.kelas.includes(a.kelas)) throw new Error("Bacaan ini untuk " + namaKelas(b) + "."); await S.ubahState({ mode: "baca", modeId: S.sekarang(), mewarnai: null, bukaBacaan: { id: b.id, kirimId: T.idBaru("b") } }); kabar("Terbuka di tablet"); }), tombol("Ubah", "btn-putih", async () => bukaBacaan(b)));
        if (bisaSusun) g.append(tombol("Buat kuis", "btn-madu", () => susunKuis({ idBacaan: b.id }, b))); g.append(tombol("Beri kuis", "btn-putih", () => mulaiKuis(b.id))); } c.append(g); return c; }));
    $("daftarMateri").replaceChildren(...pustaka.materi.filter((m) => !saringPustaka || m.kategori.includes(saringPustaka)).map((m) => {
      const c = el("article", undefined, "panel materi"), w = el("div", undefined, "input-group"), l = el("label", "Topik"), p = el("select"), g = el("div", undefined, "dua"); p.append(new Option("Semua isi", "")); m.topik.forEach((t) => p.append(new Option(t, t))); l.append(p); w.append(l);
      c.append(el("strong", m.judul), lencana([namaKelas(m), ...m.kategori]), el("p", m.ringkasan, "ket"), w);
      g.append(tombol("Buat bacaan", "btn-utama", async () => { kabar("Gemini menyusun bacaan, tunggu sebentar..."); const r = await api("bacaan_susun", { idMateri: m.id, topik: p.value }); pustaka.bacaan.unshift(r.bacaan); gambarPustaka(); bukaBacaan(r.bacaan); }));
      if (bisaSusun) g.append(tombol("Buat soal", "btn-madu", () => susunKuis({ idMateri: m.id, topik: p.value }, m)));
      g.append(tombol("Ubah", "btn-putih", async () => ubahMateri(c, m)), tombol("Hapus", "btn-putih", async () => { if (!confirm("Hapus " + m.judul + "? Filenya dipindahkan ke Sampah Google Drive. Bacaan dan soalnya tetap ada.")) return; await api("pustaka_hapus", { id: m.id }); pustaka.materi = pustaka.materi.filter((x) => x !== m); gambarPustaka(); kabar("Materi dihapus"); })); c.append(g); return c; }));
  }
  function ubahMateri(c, m) {
    const f = el("div", undefined, "tumpuk"), isi = (t, v) => { const w = el("div", undefined, "input-group"), l = el("label", t), i = el("input"); i.type = "text"; i.maxLength = 100; i.value = v; l.append(i); w.append(l); f.append(w); return i; }, j = isi("Judul", m.judul), k = isi("Kategori, pisahkan dengan koma", m.kategori.join(", ")), kl = el("div", undefined, "saring bungkus"), g = el("div", undefined, "dua");
    KELAS[m.jenjang].forEach((x) => { const l = el("label"), i = el("input"); i.type = "checkbox"; i.value = x; i.checked = m.kelas.includes(x); l.append(i, el("span", x)); kl.append(l); });
    g.append(tombol("Simpan", "btn-utama", async () => { await api("pustaka_ubah", { id: m.id, judul: j.value, kategori: k.value, kelas: [...kl.querySelectorAll("input:checked")].map((x) => x.value) }); await muatPustaka(); kabar("Materi tersimpan"); }), tombol("Batal", "btn-putih", async () => gambarPustaka())); f.append(kl, g); c.replaceChildren(f);
  }
  function bukaBacaan(b) {
    bacaanKini = b; $("bacaanJudul").value = b.judul; $("bacaanHalaman").replaceChildren(...b.halaman.map((h, i) => {
      const c = el("section", undefined, "panel tumpuk" + (h.cek ? " perlu-cek" : "")), a = el("input"), t = el("textarea"), x = el("button", "Hapus halaman ini", "tautan rataKiri"); a.type = "text"; a.maxLength = 80; a.value = h.judul; a.setAttribute("aria-label", "Judul halaman " + (i + 1)); t.rows = 5; t.maxLength = 390; t.value = h.isi; t.setAttribute("aria-label", "Isi halaman " + (i + 1)); x.type = "button"; x.onclick = () => c.remove(); c.dataset.dasar = h.dasar || "";
      c.append(el("strong", "Halaman " + (i + 1)), a, t); if (h.cek) c.append(el("p", "Kutipannya tidak ditemukan di materi. Periksa halaman ini dengan teliti.", "perlu")); if (h.dasar) c.append(el("small", "Dasar di materi: \u201c" + h.dasar + "\u201d")); c.append(x); return c; })); ke("bacaan"); scrollTo(0, 0);
  }
  $("formBacaan").onsubmit = (e) => { e.preventDefault(); jalankan($("setujuBacaan"), async () => {
    const halaman = [...$("bacaanHalaman").children].map((c) => ({ judul: c.querySelector("input").value, isi: c.querySelector("textarea").value, dasar: c.dataset.dasar })), r = await api("bacaan_simpan", { id: bacaanKini.id, judul: $("bacaanJudul").value, halaman }), b = r.bacaan;
    await S.ubahState({ rak: { ...(state.rak || {}), [b.id]: { judul: b.judul, jenjang: b.jenjang, kelas: b.kelas, kategori: b.kategori, halaman: b.halaman.map((h) => ({ judul: h.judul, isi: h.isi })) } } });
    const i = pustaka.bacaan.findIndex((x) => x.id === b.id); if (i >= 0) pustaka.bacaan[i] = b; gambarPustaka(); hitungSuara(); ke("pustaka"); kabar("Bacaan ada di rak anak. Tekan Buat suara di Lainnya agar bisa dibacakan");
  }); };
  $("hapusBacaan").onclick = (e) => jalankan(e.currentTarget, async () => { if (!confirm("Hapus bacaan ini dari rak anak?")) return; await api("bacaan_simpan", { id: bacaanKini.id, status: "Dihapus" }); const rak = { ...(state.rak || {}) }; delete rak[bacaanKini.id]; await S.ubahState({ rak: Object.keys(rak).length ? rak : null }); pustaka.bacaan = pustaka.bacaan.filter((x) => x.id !== bacaanKini.id); gambarPustaka(); ke("pustaka"); kabar("Bacaan dihapus"); });
  $("bukaPustaka").onclick = (e) => jalankan(e.currentTarget, async () => { const a = aktif() || { jenjang: "TK", kelas: "" }; $("pustakaJenjang").value = a.jenjang; isiKelasSoal([a.kelas], "pustaka"); ke("pustaka"); scrollTo(0, 0); if (!pustakaSiap) { kabar("Membuka perpustakaan..."); await muatPustaka(); } if (!pustaka.materi.length) $("kotakUnggah").open = true; });
  $("kembaliPustaka").onclick = () => ke("belajar"); $("kembaliBacaan").onclick = () => ke("pustaka"); $("pustakaJenjang").onchange = () => isiKelasSoal([], "pustaka");
  $("pilihMateri").onclick = () => { $("fileMateri").value = ""; $("fileMateri").click(); };
  $("fileMateri").onchange = () => jalankan($("pilihMateri"), async () => {
    const f = $("fileMateri").files[0]; materiPilih = null; $("infoMateri").textContent = "Belum ada file."; if (!f) return; const t = D.tipe(f); if (!t) throw new Error(/\.(ppt|doc)$/i.test(f.name) ? "File model lama belum bisa dibaca. Simpan dulu sebagai PPTX, DOCX, atau PDF." : "Jenis file ini belum didukung."); if (f.size > 8e6 && t !== "image/jpeg") throw new Error("File ini lebih dari 8 MB. Pecah per bab dulu.");
    $("infoMateri").textContent = "Membaca file..."; try { const tulis = D.berupaTulisan(t) ? await D.tulisan(f, t) : ""; if (D.berupaTulisan(t) && tulis.length < 40) throw new Error("Tidak ada tulisan yang bisa dibaca. Simpan sebagai PDF, lalu coba lagi."); const isi = t === "image/jpeg" ? await siapkanBerkas(f) : (await RKR.keDataUrl(f)).replace(/^data:[^,]*,/, "data:" + t + ";base64,"); materiPilih = { nama: f.name, isi, teks: tulis }; $("infoMateri").textContent = f.name + " siap diunggah" + (tulis ? ", " + tulis.length + " huruf terbaca." : "."); } catch (e) { $("infoMateri").textContent = "Belum ada file."; throw e; }
  });
  $("formPustaka").onsubmit = (e) => { e.preventDefault(); jalankan($("unggahMateri"), async () => {
    const kelas = [...$("pustakaKelas").querySelectorAll("input:checked")].map((x) => x.value); if (!materiPilih) throw new Error("Pilih filenya dulu."); if (!kelas.length) throw new Error("Pilih minimal satu kelas."); if (!suaraAktif) throw new Error("Isi kunci Gemini dulu di Lainnya.");
    $("unggahMateri").textContent = "Mengunggah dan memilah..."; try { const r = await api("pustaka_unggah", { nama: materiPilih.nama, jenjang: $("pustakaJenjang").value, kelas, berkas: materiPilih.isi, teks: materiPilih.teks }); materiPilih = null; $("infoMateri").textContent = "Belum ada file."; pustaka.materi.unshift(r.materi); saringPustaka = ""; gambarPustaka(); $("kotakUnggah").open = false; kabar(r.pribadi ? "Tersimpan, tetapi isinya tampak memuat data pribadi. Sebaiknya dihapus." : "Masuk ke " + r.materi.kategori.join(", ")); } finally { $("unggahMateri").textContent = "Unggah dan pilah"; }
  }); };
  function bukaSoal(q) {
    soalKini = q || null; const a = aktif() || { jenjang: "TK", kelas: "" }, v = (k) => q && q[k] !== undefined && q[k] !== null ? String(q[k]) : "", tipe = q ? (v("Tipe_Soal") || "pilihan_ganda").toLowerCase() : "pilihan_ganda", m = /(\d{3})(\d{3})\.mp3$/.exec(v("URL_Audio_Cache"));
    $("judulSoal").textContent = q ? "Ubah soal" : "Tambah soal"; pilihRadio("tipeSoal", tipe.startsWith("menulis") ? "menulis_kanvas" : tipe); $("soalJenjang").value = q ? jenjangDaftar : a.jenjang; $("soalJenjang").disabled = Boolean(q);
    isiKelasSoal(q ? (v("Kelas") ? v("Kelas").split(/[,;.\s]+/) : KELAS[jenjangDaftar]) : [a.kelas]); $("soalKategori").value = rapi(v("Kategori") || (q ? "" : " ")).trim(); isiKategori();
    $("soalTeks").value = v("Pertanyaan_Teks"); $("soalArab").value = v("Teks_Arab"); $("soalPetunjuk").value = v("Petunjuk"); $("soalInstruksi").value = v("Instruksi_Suara") === v("Pertanyaan_Teks") ? "" : v("Instruksi_Suara");
    const o = [v("Opsi_A"), v("Opsi_B"), v("Opsi_C")]; opsiIsi.forEach((x, i) => { x.value = o[i]; }); pilihRadio("opsiBenar", q ? o.findIndex((x) => x && x.trim() === v("Jawaban_Benar").trim()) : -1);
    $("soalSurat").value = m ? Number(m[1]) : ""; if ($("soalSurat").selectedIndex < 0) $("soalSurat").value = ""; isiAyatSoal(m ? Number(m[2]) : 1); $("matikanSoal").hidden = !q || String(q.Status).toLowerCase() !== "aktif"; sesuaikanTipe(); ke("soal"); scrollTo(0, 0);
  }
  $("tambahSoal").onclick = () => bukaSoal(); $("kembaliSoal").onclick = () => ke("belajar");
  $("formSoal").onsubmit = (e) => { e.preventDefault(); jalankan($("simpanSoal"), async () => {
    const tipe = radio("tipeSoal"), j = $("soalJenjang").value, isi = { tipe, jenjang: j, kelas: [...$("soalKelas").querySelectorAll("input:checked")].map((x) => x.value), kategori: $("soalKategori").value, pertanyaan: $("soalTeks").value, arab: $("soalArab").value, petunjuk: $("soalPetunjuk").value, instruksi: $("soalInstruksi").value, level: soalKini ? soalKini.Level : 1, opsi: opsiIsi.map((x) => x.value), benar: radio("opsiBenar"), surat: $("soalSurat").value, ayat: $("soalAyat").value };
    if (!isi.kelas.length) throw new Error("Pilih minimal satu kelas."); if (!isi.pertanyaan.trim()) throw new Error("Tulis soalnya dulu."); if (tipe === "pilihan_ganda" && (isi.benar === undefined || !opsiIsi[isi.benar].value.trim())) throw new Error("Ketuk bulatan pada jawaban yang benar.");
    kabar("Menyimpan soal..."); const r = await api("soal_simpan", { id: soalKini ? soalKini.ID : "", soal: isi }); soalSemua = null; await muatSoal(true); kabar("Soal " + r.soal.ID + " tersimpan"); ke("belajar");
  }); };
  $("matikanSoal").onclick = (e) => jalankan(e.currentTarget, async () => { await putuskan([soalKini.ID], "Nonaktif"); ke("belajar"); });
  function gambarDaftar() {
    gambarDraf(); gambarNonaktif();
    const kat = [...new Set([...soal.map(judulKuis).filter(Boolean), ...soal.map((q) => rapi(q.Kategori))])], kini = state.soal && state.soal.ID;
    $("saring").replaceChildren(...["", ...kat].map((k) => { const b = el("button", k || "Semua", k === kategoriPilih ? "dipilih" : ""); b.type = "button"; b.onclick = () => { kategoriPilih = k; gambarDaftar(); }; return b; }));
    $("daftarSoal").replaceChildren(...soal.filter(cocokSaring).map((q) => {
      const c = el("article", undefined, "butir" + (q.ID === kini ? " tampil" : "")), d = el("div"), k = q.Jawaban_Benar; c.dataset.id = q.ID;
      d.append(el("span", rapi(q.Kategori), "ket"), el("p", q.Pertanyaan_Teks)); if (k !== "" && k !== undefined && !/^(setor|koreksi)/i.test(k)) d.append(el("small", "Kunci: " + k)); if (pengelola) d.append(tautUbah(q));
      c.append(d, tombol(q.ID === kini ? "Ulangi" : "Tampilkan", q.ID === kini ? "btn-putih" : "btn-utama", () => kirimSoal(q))); return c;
    }));
    if (!soal.length) $("daftarSoal").replaceChildren(el("p", draf.length ? "Belum ada soal yang dipakai. Periksa soal baru di atas dulu." : "Belum ada soal untuk kelas ini. Tekan Tambah soal untuk membuatnya.", "ket"));
  }
  $("muatSoal").onclick = (e) => jalankan(e.currentTarget, () => muatSoal(true));
  function pilah(ayat) { $("bagianSoal").hidden = ayat; $("bagianAyat").hidden = !ayat; $("pilahSoal").classList.toggle("dipilih", !ayat); $("pilahAyat").classList.toggle("dipilih", ayat); $("pilahSoal").setAttribute("aria-selected", String(!ayat)); $("pilahAyat").setAttribute("aria-selected", String(ayat)); }
  $("pilahSoal").onclick = () => pilah(false); $("pilahAyat").onclick = () => pilah(true);
  /** Kunci hanya ikut terkirim untuk pilihan ganda, karena tablet perlu memeriksanya. */
  async function kirimSoal(q) {
    wajibAnak();
    const k = ["ID", "Kategori", "Level", "Maskot", "Tipe_Soal", "Pertanyaan_Teks", "Teks_Arab", "Tampilkan_Arab", "Gambar_Ayat", "Opsi_A", "Opsi_B", "Opsi_C", "Instruksi_Suara", "Petunjuk", "URL_Audio_Cache"], isi = { kirimId: T.idBaru("q") };
    k.forEach((n) => { if (q[n] !== undefined && q[n] !== null && q[n] !== "") isi[n] = q[n]; });
    if (String(q.Tipe_Soal).toLowerCase() === "pilihan_ganda") isi.Jawaban_Benar = q.Jawaban_Benar;
    await S.ubahState({ mode: "belajar", modeId: S.sekarang(), soal: isi, nilai: null, mewarnai: null }); kabar("Tampil di tablet"); scrollTo({ top: 0, behavior: "smooth" });
  }
  $("soalLanjut").onclick = (e) => jalankan(e.currentTarget, () => {
    const d = soal.filter(cocokSaring); if (!d.length) throw new Error("Bank soal kosong.");
    return kirimSoal(d[(d.findIndex((q) => state.soal && q.ID === state.soal.ID) + 1) % d.length]);
  });

  /* ================= Sambung ayat ================= */
  T.EVERYAYAH.qari.forEach((q) => $("qari").append(new Option(q.name, q.id)));
  T.SURAT.forEach((s) => $("surat").append(new Option(s.num + ". " + s.name, s.num)));
  function isiAyat() { const s = T.SURAT.find((x) => x.num === Number($("surat").value)); $("ayat").replaceChildren(...Array.from({ length: s.ayat - 1 }, (_, i) => new Option("Ayat " + (i + 1), i + 1))); return s; }
  $("surat").onchange = isiAyat; $("surat").value = "112"; isiAyat();
  $("kirimAyat").onclick = (e) => jalankan(e.currentTarget, () => {
    const a = wajibAnak(), s = T.SURAT.find((x) => x.num === Number($("surat").value)), n = Number($("ayat").value);
    return kirimSoal({ ID: "EA-" + s.num + "-" + n, Kategori: "Sambung_Ayat", Level: 1, Maskot: T.temanAnak(a), Tipe_Soal: "suara_setor", Pertanyaan_Teks: "Dengarkan QS. " + s.name + " ayat " + n + ", lalu lanjutkan ayat berikutnya!", Gambar_Ayat: T.gambarAyat(s.num, n), URL_Audio_Cache: T.audioAyat(s.num, n, $("qari").value), Instruksi_Suara: T.UCAPAN.ayat[T.temanAnak(a)] });
  });
  $("dengarLanjutan").onclick = () => { const p = $("putarAyat"), n = Number($("ayat").value) + 1; p.src = T.audioAyat($("surat").value, n, $("qari").value); p.hidden = false; p.play().catch(() => {}); $("infoAyat").textContent = "Kunci: ayat " + n; };

  /* ================= Penilaian: satu soal satu nilai, dan boleh diubah ================= */
  const tipeAktivitas = (t) => t === "suara_setor" ? "Hafalan" : String(t).startsWith("menulis") ? "Menulis" : "Penilaian";
  async function nilai({ idAnak, idKirim, idSoal, kategori, tipe, bintang, sabar, catatan }) {
    await api("log_progress", { idKejadian: "n-" + idKirim, idKirim, idAnak, idSoal, kategori, bintang, bintangSabar: sabar, catatan, tipeAktivitas: tipe });
    const kini = state.soal && state.soal.kirimId === idKirim, dulu = kini && state.nilai && state.nilai.kirimId === idKirim, p = {};
    if (kini) p.nilai = { kirimId: idKirim, bintang, sabar };
    if (!dulu && state.anakAktif && state.anakAktif.id === idAnak) p.selebrasi = { id: T.idBaru("s"), idAnak, bintang, bintangSabar: sabar, catatan };
    if (Object.keys(p).length) await S.ubahState(p);
    kabar((dulu ? "Nilai diubah menjadi " : "Tersimpan: ") + bintang + " bintang");
  }
  document.querySelectorAll("[data-bintang]").forEach((b) => { b.innerHTML = T.ikon("bintang"); b.onclick = () => jalankan(b, async () => {
    const a = wajibAnak(), q = state.soal; if (!q) throw new Error("Belum ada soal di tablet.");
    await nilai({ idAnak: a.id, idKirim: q.kirimId, idSoal: q.ID, kategori: q.Kategori || "Umum", tipe: tipeAktivitas(String(q.Tipe_Soal).toLowerCase()), bintang: Number(b.dataset.bintang), sabar: $("sabar").checked, catatan: $("catatan").value.trim() });
    for (const [id, k] of Object.entries(kiriman)) if (k.jenis === "rekaman" && k.idKirim === q.kirimId) { rekamanDinilai.set(q.kirimId, k); await S.hapusDariAnak(id); }
    gambarTampil(); gambarKotak();
  }); });
  $("bukaCatatan").onclick = () => { $("catatan").hidden = !$("catatan").hidden; if (!$("catatan").hidden) $("catatan").focus(); };
  $("mulaiNol").onclick = (e) => jalankan(e.currentTarget, async () => { if (!confirm("Bintang dan tiket semua anak kembali ke nol. Catatan lama dipindahkan ke tab Arsip_Log. Lanjutkan?")) return; const r = await api("mulai_nol"); await S.ubahState({ nilai: null, suaraVersi: S.sekarang() }); kabar(r.diarsipkan + " catatan diarsipkan"); });
  let idSabar = null;
  $("sabarSaja").onclick = (e) => jalankan(e.currentTarget, async () => {
    const a = wajibAnak(); idSabar = idSabar || T.idBaru("n");
    await api("log_progress", { idKejadian: idSabar, idAnak: a.id, idSoal: "-", kategori: "Adab", bintang: 0, bintangSabar: true, catatan: "", tipeAktivitas: "Bintang Sabar" }); idSabar = null;
    await S.ubahState({ selebrasi: { id: T.idBaru("s"), idAnak: a.id, bintang: 0, bintangSabar: true, catatan: "" } }); kabar("Bintang Sabar untuk " + a.nama + " tersimpan");
  });

  /* ================= Rekaman ================= */
  const rekamanDinilai = new Map();
  function pemutar(idRekaman) {
    const w = el("div", undefined, "pemutar"), au = el("audio"), info = el("small"); au.controls = true; au.hidden = true;
    const b = tombol("Putar rekaman", "btn-madu", async () => { info.textContent = "Mengambil rekaman..."; const r = await API.panggil("rekaman_ambil", { idRekaman }); if (!r.ok) { info.textContent = ""; throw new Error(r.error); } au.src = r.audio; au.hidden = false; b.hidden = true; info.textContent = "File di Drive: " + r.namaFile; au.play().catch(() => {}); });
    w.append(b, au, info); return w;
  }
  function gambarRekamanKini() {
    const q = state.soal, k = q && (Object.values(kiriman).find((x) => x.jenis === "rekaman" && x.idKirim === q.kirimId) || rekamanDinilai.get(q.kirimId)), w = $("rekamanKini"), id = k ? k.idRekaman : "";
    if (w.dataset.id === id) return; w.dataset.id = id; w.replaceChildren(...(k ? [el("p", "Rekaman bacaan, " + k.durasi + " detik", "ket"), pemutar(id)] : []));
  }

  /* ================= Tanya-jawab ================= */
  const TJ = window.TarbiyaTanyaJawab; let tj = {}, tjSiap = false;
  const tanpaSapaan = (t) => String(t).replace(/\s+/g, " ").trim().slice(0, 200);
  const jawabAktif = () => Object.entries(tj).filter(([, x]) => x.status === "aktif" && x.jawab);
  const jadi = (e, jawab) => ({ tanya: [].concat(e.tanya)[0], jawab: jawab || e.jawab, kategori: e.kategori, sumber: e.sumber, status: "aktif" });
  function gambarJawaban() {
    const usul = TJ.BAWAAN.filter((e) => !tj[e.id]), aktif = jawabAktif(); $("usulanJawab").hidden = !usul.length; $("judulUsulan").textContent = usul.length + " usulan jawaban perlu diperiksa"; $("judulAktif").textContent = aktif.length + " jawaban dipakai"; $("infoJawab").textContent = aktif.length + " jawaban dipakai" + (usul.length ? ", " + usul.length + " usulan menunggu diperiksa." : ".");
    const kartuJawab = (e, tombolnya) => { const c = el("article", undefined, "butir kalimat"), g = el("div", undefined, "dua"), d = el("div"); d.append(el("strong", [].concat(e.tanya)[0]), el("p", e.jawab)); if (TJ.lain(e).length) { const v = el("details"); v.append(el("summary", TJ.lain(e).length + " cara bertanya lain", "kecil"), el("small", TJ.lain(e).join(" / "))); d.append(v); } g.append(...tombolnya(c, d, g)); c.append(d, g); return c; };
    const ubah = (c, d, g, isi, simpan) => { const x = el("textarea"); x.rows = 3; x.maxLength = 350; x.value = isi; x.setAttribute("aria-label", "Ubah jawaban"); d.querySelector("p").replaceWith(x); g.replaceChildren(tombol("Simpan", "btn-utama", async () => { const t = x.value.trim(); if (!t) throw new Error("Jawabannya kosong."); await simpan(t); kabar("Jawaban tersimpan"); }), tombol("Batal", "btn-putih", async () => gambarJawaban())); x.focus(); };
    const kurang = aktif.filter(([, x]) => !x.lain); $("kotakVariasi").hidden = !kurang.length; $("buatVariasi").textContent = "Kenali lebih banyak cara bertanya (" + kurang.length + ")";
    $("daftarUsulan").replaceChildren(...usul.map((e) => kartuJawab(e, (c, d, g) => { g.className = "tiga"; return [tombol("Pakai", "btn-utama", () => S.ubahTanyaJawab({ [e.id]: jadi(e) })), tombol("Ubah", "btn-putih", async () => ubah(c, d, g, e.jawab, (t) => S.ubahTanyaJawab({ [e.id]: jadi(e, t) }))), tombol("Tolak", "btn-putih", () => S.ubahTanyaJawab({ [e.id]: { status: "tolak" } }))]; })));
    $("daftarAktif").replaceChildren(...aktif.map(([id, x]) => kartuJawab(x, (c, d, g) => [tombol("Ubah", "btn-putih", async () => ubah(c, d, g, x.jawab, (t) => S.ubahTanyaJawab({ [id]: { ...x, jawab: t } }))), tombol("Hapus", "btn-putih", async () => { if (confirm("Hapus jawaban ini?")) await S.ubahTanyaJawab({ [id]: TJ.BAWAAN.some((e) => e.id === id) ? { status: "tolak" } : null }); })])));
  }
  $("buatVariasi").onclick = (e) => jalankan(e.currentTarget, async () => {
    if (!suaraAktif) throw new Error("Isi kunci Gemini dulu di Suara maskot."); const antre = jawabAktif().filter(([, x]) => !x.lain); let n = 0;
    while (antre.length) {
      const k = antre.splice(0, 12); kabar("Gemini menyusun cara bertanya, sisa " + (k.length + antre.length) + "..."); const r = await api("tj_variasi", { daftar: k.map(([, x]) => T.tanpaNama(x.tanya, anak)) }), ubahan = {};
      k.forEach(([id, x], i) => { const lain = (r.variasi[i] || []).filter((v) => { const y = TJ.cari(v, jawabAktif().map(([a, b]) => ({ id: a, tanya: [b.tanya].concat(TJ.lain(b), (TJ.BAWAAN.find((c) => c.id === a) || { tanya: [] }).tanya) }))); return !y || y.id === id; }); if (!lain.length) return; ubahan[id] = { ...x, lain }; n++; }); // kalimat yang sudah milik jawaban lain dibuang
      if (!Object.keys(ubahan).length) throw new Error("Gemini belum memberi hasil. Coba lagi nanti."); await S.ubahTanyaJawab(ubahan);
    }
    kabar(n + " jawaban kini dikenali dari lebih banyak cara bertanya");
  });
  $("pakaiSemuaJawab").onclick = (e) => jalankan(e.currentTarget, async () => { const u = TJ.BAWAAN.filter((x) => !tj[x.id]); if (!confirm("Pakai " + u.length + " jawaban sekaligus? Sebaiknya dibaca dulu.")) return; await S.ubahTanyaJawab(Object.fromEntries(u.map((x) => [x.id, jadi(x)]))); kabar(u.length + " jawaban dipakai"); });
  $("formJawab").onsubmit = (e) => { e.preventDefault(); jalankan(e.submitter || $("formJawab").querySelector("button"), async () => { const t = $("tanyaBaru").value.trim(), j = $("jawabBaru").value.trim(); if (!t || !j) throw new Error("Isi pertanyaan dan jawabannya."); await S.ubahTanyaJawab({ [T.idBaru("j")]: { tanya: t, jawab: j, kategori: "Tambahan", sumber: "orang tua", status: "aktif" } }); $("formJawab").reset(); kabar("Jawaban tersimpan"); }); };
  $("izinSuara").onchange = async () => { const c = $("izinSuara"); try { await S.ubahState({ tanyaSuara: c.checked }); kabar(c.checked ? "Tombol Bicara tampil di tablet" : "Tombol Bicara disembunyikan"); } catch (e) { c.checked = !c.checked; kabar("Gagal: " + e.message); } };
  const KA = window.TarbiyaKodingAcak; let sandiTampil = null;
  function gambarMajuKoding() {
    $("majuKoding").replaceChildren(...anak.filter((a) => a.status !== "Nonaktif").map((a) => { const d = KA.gabung(state.kodingMaju && state.kodingMaju[a.id]), c = el("div", undefined, "maju-anak"), k = a.jenjang === "TK" ? 0 : Math.min(6, Number(a.kelas) || 1), M = window.TarbiyaMatematika, sulit = d.w.filter((x) => M.AHLI[x]).map((x) => M.AHLI[x].nama.toLowerCase()); c.append(el("strong", a.nama), el("span", "Matematika level " + (d.m["k" + k] || 1)), el("span", "Koding level " + d.l)); if (sulit.length) c.append(el("small", "Masih perlu latihan: " + sulit.join(", "))); return c; }));
    const k = Object.values(state.kataSandi || {}).join(", ") || KA.KATA.join(", "); if (k !== sandiTampil) { sandiTampil = k; $("kataSandi").value = k.toLowerCase(); }
  }
  $("formSandi").onsubmit = (e) => { e.preventDefault(); jalankan($("formSandi").querySelector("button"), async () => { const d = KA.rapikanKata($("kataSandi").value); if (d.length < 3) throw new Error("Isi minimal tiga kata, masing-masing 3 sampai 8 huruf."); await S.ubahState({ kataSandi: d }); sandiTampil = null; gambarMajuKoding(); kabar(d.length + " kata tersimpan"); }); };
  $("izinMat").onchange = async () => { const c = $("izinMat"); try { await S.ubahState({ matematika: c.checked }); kabar(c.checked ? "Matematika tampil di layar anak" : "Matematika disembunyikan"); } catch (e) { c.checked = !c.checked; kabar("Gagal: " + e.message); } };
  $("izinKoding").onchange = async () => { const c = $("izinKoding"); try { await S.ubahState({ koding: c.checked }); kabar(c.checked ? "Koding tampil di layar anak" : "Koding disembunyikan"); } catch (e) { c.checked = !c.checked; kabar("Gagal: " + e.message); } };
  $("bukaJawab").onclick = () => ke("jawab"); $("kembaliJawab").onclick = () => ke("lain");

  /* ================= Kotak masuk ================= */
  const LABEL = { materi: ["Pertanyaan", "gold"], minta_jawaban: ["Butuh bantuan", "mi"], luar_materi: ["Di luar materi", ""], tidak_pantas: ["Kata kurang baik", "tk"], penting: ["PENTING", "penting"] };
  function gambarKotak() {
    const urut = Object.entries(kiriman).sort((a, b) => ((b[1].kategori === "penting") - (a[1].kategori === "penting")) || (a[1].waktu - b[1].waktu));
    urut.filter(([, k]) => k.jenis === "hasil").forEach(([id, k]) => { if (diproses.has(id)) return; diproses.add(id); S.hapusDariAnak(id).catch(() => diproses.delete(id)); kabar(k.teks); api("summary").catch(() => {}); });
    const koding = urut.filter(([id, k]) => k.jenis === "koding" && !diproses.has(id)); if (koding.length) { // posisi level dari tablet disimpan ke data keluarga
      const m = { ...(state.kodingMaju || {}) }; koding.forEach(([id, k]) => { diproses.add(id); let d = null; try { d = JSON.parse(k.teks); } catch (e) { /* diabaikan */ } if (anak.some((a) => a.id === k.idAnak)) m[k.idAnak] = KA.gabung(m[k.idAnak], d); });
      S.ubahState({ kodingMaju: m }).then(() => Promise.all(koding.map(([id]) => S.hapusDariAnak(id)))).catch(() => koding.forEach(([id]) => diproses.delete(id))); }
    urut.filter(([, k]) => k.jenis === "terjawab").forEach(([id, k]) => { // sudah dijawab maskot: dicatat ke Spreadsheet, tidak perlu ditangani
      if (diproses.has(id) || !tjSiap) return; diproses.add(id); const x = tj[k.idJawab], a = anak.find((y) => y.id === k.idAnak); kabar((a ? a.nama : "Anak") + " bertanya: " + k.teks);
      api("submission_save", { idKiriman: id, idAnak: k.idAnak, jenis: "terjawab", teks: k.teks, kategori: "materi", percobaan: 1, jawaban: x ? x.jawab : "(" + k.idJawab + ")" }).then(() => S.hapusDariAnak(id)).catch(() => diproses.delete(id));
    });
    gambarRekamanKini();
    const isi = urut.filter(([, k]) => k.jenis !== "hasil" && k.jenis !== "koding" && k.jenis !== "terjawab" && !(k.jenis === "rekaman" && state.soal && k.idKirim === state.soal.kirimId)); $("jumlahKotak").textContent = isi.length; $("jumlahKotak").hidden = !isi.length; $("kotakKosong").hidden = isi.length > 0;
    const wadah = $("kotak"), ada = new Set(isi.map(([id]) => id));
    [...wadah.children].forEach((c) => { if (!ada.has(c.dataset.id)) c.remove(); }); // jawaban yang sedang diketik tidak terhapus
    isi.forEach(([id, k]) => { if (![...wadah.children].some((c) => c.dataset.id === id)) wadah[k.kategori === "penting" ? "prepend" : "append"](kartu(id, k)); });
  }
  function kartu(id, k) {
    const a = anak.find((x) => x.id === k.idAnak), nama = a ? a.nama : "Anak", c = el("div", undefined, "kiriman"); c.dataset.id = id;
    const selesai = () => S.hapusDariAnak(id);
    if (k.jenis === "minta_mewarnai") {
      c.append(el("strong", nama + " minta izin mewarnai")); const g = el("div", undefined, "tiga");
      g.append(tombol("Pakai tiket", "btn-madu", async () => { await bukaMewarnai("PAKAI", id, k.idAnak); await selesai(); }), tombol("Hadiah", "btn-utama", async () => { await bukaMewarnai("HADIAH", id, k.idAnak); await selesai(); }),
        tombol("Belum dulu", "btn-putih", async () => { await S.ubahState({ pesanMaskot: { id: T.idBaru("m"), maskot: T.temanAnak(a), teks: T.UCAPAN.belumWarna[T.temanAnak(a)] } }); await selesai(); }));
      c.append(g); return c;
    }
    if (k.jenis === "selesai_baca") {
      c.append(el("strong", nama + " selesai membaca"), el("p", k.teks || "")); const g = el("div", undefined, "dua");
      g.append(tombol("Beri kuis", "btn-utama", async () => { await mulaiKuis(k.idBacaan); await selesai(); }), tombol("Selesai", "btn-putih", selesai)); c.append(g); return c;
    }
    if (k.jenis === "tulisan") {
      c.append(el("strong", "Tulisan " + nama), el("small", k.teks || ""));
      const g = el("img"); g.alt = "Tulisan " + nama; g.className = "foto"; const info = el("small", "Memuat foto..."); c.append(g, info);
      API.panggil("foto_ambil", { idFoto: k.idFoto }).then((r) => { if (!r.ok) throw 0; g.src = r.gambar; info.textContent = "Tersimpan di Drive: " + r.namaFile; }).catch(() => { info.textContent = "Foto belum bisa dimuat, tetapi sudah tersimpan di Drive."; });
      const beri = (n) => async () => { await api("log_progress", { idKejadian: "n" + k.idFoto, idAnak: k.idAnak, idSoal: k.idSoal || "-", kategori: k.kategori || "Umum", bintang: n, catatan: "", tipeAktivitas: "Menulis" }); if (state.anakAktif && state.anakAktif.id === k.idAnak) await S.ubahState({ selebrasi: { id: T.idBaru("s"), idAnak: k.idAnak, bintang: n, bintangSabar: false, catatan: "Tulisanmu bagus!" } }); await selesai(); kabar(n + " bintang untuk " + nama + " tersimpan."); };
      const b = el("div", undefined, "tiga"); b.append(tombol("⭐ 1", "btn-putih", beri(1)), tombol("⭐ 2", "btn-madu", beri(2)), tombol("⭐ 3", "btn-utama", beri(3))); c.append(b); return c;
    }
    if (k.jenis === "rekaman") {
      c.append(el("strong", "Rekaman bacaan " + nama), el("small", k.teks || ""), pemutar(k.idRekaman));
      const beri = (n) => async () => { await nilai({ idAnak: k.idAnak, idKirim: k.idKirim, idSoal: k.idSoal, kategori: k.kategori || "Umum", tipe: "Hafalan", bintang: n, sabar: false, catatan: "" }); await selesai(); };
      const b = el("div", undefined, "tiga"); b.append(tombol("⭐ 1", "btn-putih", beri(1)), tombol("⭐ 2", "btn-putih", beri(2)), tombol("⭐ 3", "btn-putih", beri(3)));
      c.append(b, tombol("Hapus rekaman", "tautan", async () => { if (!confirm("Pindahkan rekaman ini ke Sampah Drive?")) return; await api("rekaman_hapus", { idRekaman: k.idRekaman }); await selesai(); kabar("Rekaman dihapus"); })); return c;
    }
    const [label, warna] = LABEL[k.kategori] || LABEL.materi, atas = el("div", undefined, "baris"); atas.append(el("strong", nama), el("span", label, "badge " + warna)); c.append(atas, el("p", "“" + (k.teks || "") + "”"));
    if (k.kategori === "minta_jawaban") c.append(el("small", nama + " sudah " + k.percobaan + " kali minta jawaban" + (k.idSoal ? " di soal " + k.idSoal : "") + ". Mungkin soalnya sulit, coba temani sebentar."));
    if (k.kategori === "luar_materi") c.append(el("small", "Percobaan ke-" + k.percobaan + " hari ini. Mungkin " + nama + " sudah lelah dan perlu istirahat."));
    if (k.kategori === "penting") c.append(el("small", "Sebaiknya temui dan ajak bicara langsung dengan tenang."));
    const jawab = el("textarea"); jawab.rows = 3; jawab.maxLength = 350; jawab.placeholder = "Tulis jawaban untuk disampaikan maskot"; jawab.setAttribute("aria-label", "Jawaban untuk " + nama);
    const simpan = (teks) => api("submission_save", { idKiriman: id, idAnak: k.idAnak, jenis: k.jenis, teks: k.teks, kategori: k.kategori, percobaan: k.percobaan, jawaban: teks });
    const g = el("div", undefined, "dua");
    g.append(tombol("Kirim lewat maskot", "btn-utama", async () => { const t = jawab.value.trim(); if (!t) throw new Error("Tulis jawabannya dulu."); await simpan(t); if (ingatJawab.checked) await S.ubahTanyaJawab({ [T.idBaru("j")]: { tanya: tanpaSapaan(T.tanpaNama(k.teks, anak)), jawab: T.tanpaNama(t, anak), kategori: "Dari anak", sumber: "orang tua", status: "aktif" } }); await sampaikan(T.temanAnak(a), t, true); await selesai(); kabar("Jawaban disampaikan"); }),
      tombol("Tandai dibaca", "btn-putih", async () => { await simpan(""); await selesai(); }));
    const baris = el("label", undefined, "centang"), ingatJawab = el("input"); ingatJawab.type = "checkbox"; ingatJawab.checked = (k.kategori || "materi") === "materi"; baris.append(ingatJawab, document.createTextNode(" Simpan, supaya pertanyaan serupa langsung terjawab"));
    if ((k.kategori || "materi") === "materi") c.append(tombol("Buatkan draf jawaban", "btn-madu", async () => {
      kabar("Menyusun draf, bisa sampai satu menit..."); const r = await api("tj_draf", { teks: T.tanpaNama(k.teks, anak), jenjang: a ? a.jenjang : "MI" }); if (!r.bisa) { kabar("AI tidak bisa menjawab ini. Silakan tulis sendiri."); jawab.focus(); return; } jawab.value = r.jawaban; kabar("Periksa dulu sebelum dikirim"); jawab.focus();
    }), jawab, baris, g); else { ingatJawab.checked = false; c.append(jawab, g); } if (k.kategori === "penting") c.classList.add("genting"); return c;
  }

  /* ================= Suara maskot ================= */
  /** Pesan dibuatkan suara dulu. Bila gagal, tetap dikirim dan dibacakan suara browser. */
  async function sampaikan(maskot, teks, jawaban) {
    const ucap = T.bersihUcap(T.tanpaNama(teks, anak)), p = { id: T.idBaru("m"), maskot, teks, ucap }; if (jawaban) p.jawaban = true;
    if (suaraAktif && ucap.length > 1) { kabar("Menyiapkan suara..."); try { const r = await Promise.race([API.panggil("suara_buat", { maskot, teks: ucap }), new Promise((ok) => setTimeout(() => ok({}), 25000))]); if (r.ok) p.suaraId = r.id; } catch (e) { /* suara browser */ } }
    await S.ubahState({ pesanMaskot: p });
  }
  $("kirimUcapan").onclick = (e) => jalankan(e.currentTarget, async () => { const t = $("ucapan").value.trim(); if (!t) throw new Error("Tulis pesannya dulu."); await sampaikan(document.querySelector("[name=maskot]:checked").value, t); $("ucapan").value = ""; kabar("Pesan disampaikan"); });

  let soalSemua = null;
  let suaraDicek = false;
  async function muatSuara() { try { const r = await API.panggil("suara_daftar"); if (!r.ok) return; suaraDicek = true; suaraAktif = r.aktif; suaraAda = new Set(r.suara.filter((x) => x.cocok !== false).map((x) => x.maskot + "|" + x.teks)); gambarSuara(r); if (r.pilihan) gambarKustom(r); hitungSuara(); } catch (e) { $("infoSuara").textContent = "Daftar suara belum termuat."; } }
  /** Ucapan yang paling sering terdengar dibuat lebih dulu. */
  function daftarUcapan() {
    const d = [], lihat = new Set(), tambah = (m, t) => { t = T.bersihUcap(t); const k = m + "|" + t; if (t.length > 1 && T.MASKOT[m] && !lihat.has(k)) { lihat.add(k); d.push([m, t]); } };
    const utama = ["benar", "salah", "giliran", "bintang3", "bintang2", "bintang1"], isi = (k) => Object.entries(T.UCAPAN[k]).forEach(([m, t]) => tambah(m, t));
    utama.forEach(isi); const isiSoal = (kolom, saring) => (soalSemua || soal).filter(saring || (() => true)).forEach((q) => { const j = q._j || (state.anakAktif && state.anakAktif.jenjang), m = q.Maskot ? [String(q.Maskot).toLowerCase()] : [...new Set(anak.filter((a) => a.status !== "Nonaktif" && a.jenjang === j).map(T.temanAnak))]; m.forEach((x) => tambah(x, q[kolom])); });
    isiSoal("Instruksi_Suara"); isiSoal("Petunjuk", (q) => /^TK/.test(q.ID)); Object.keys(T.UCAPAN).filter((k) => !utama.includes(k)).forEach(isi);
    const teman = [...new Set(anak.filter((a) => a.status !== "Nonaktif").map(T.temanAnak))]; jawabAktif().forEach(([, x]) => teman.forEach((m) => tambah(m, x.jawab))); Object.values(state.rak || {}).forEach((b) => { const m = [...new Set(anak.filter((a) => a.status !== "Nonaktif" && a.jenjang === b.jenjang && Object.values(b.kelas || {}).includes(a.kelas)).map(T.temanAnak))]; Object.values(b.halaman || {}).forEach((h) => m.forEach((x) => tambah(x, h.isi))); }); return d;
  }
  let dipakaiKustom = new Set();
  const teksPembuka = new Set(Object.keys(T.UCAPAN).filter((k) => /^buka/.test(k)).flatMap((k) => Object.values(T.UCAPAN[k]).map(T.bersihUcap))), pembukaDulu = ([, t]) => teksPembuka.has(t) ? 1 : 0;
  const belumAda = () => daftarUcapan().filter(([m, t]) => !dipakaiKustom.has(m) && !suaraAda.has(m + "|" + t)).sort((a, b) => pembukaDulu(b) - pembukaDulu(a));
  function hitungSuara() {
    const semua = daftarUcapan().filter(([m]) => !dipakaiKustom.has(m)).length, belum = belumAda().length; $("majuSuara").max = semua; $("majuSuara").value = semua - belum; $("buatSuara").hidden = !suaraAktif || !belum;
    $("infoSuara").textContent = !suaraDicek ? "Memuat daftar suara..." : !suaraAktif ? "Isi kunci Gemini di bawah agar maskot memakai suara TTS. Sekarang masih memakai suara browser." : belum ? semua - belum + " dari " + semua + " ucapan sudah punya suara. Biarkan halaman ini terbuka selama proses." : "Semua " + semua + " ucapan sudah punya suara.";
  }
  /** ulang: nama maskot yang semua suaranya dibuat baru. Tanpa itu, hanya ucapan yang belum ada. */
  async function buatSuara(ulang) {
    if (!soalSemua) { const j = [...new Map(anak.filter((a) => a.status !== "Nonaktif").map((a) => [kelasnya(a), a])).values()], r = await Promise.all(j.map((a) => api("questions", { jenjang: a.jenjang, kelas: a.kelas }))); soalSemua = r.flatMap((x, i) => x.questions.map((q) => ({ ...q, _j: j[i].jenjang }))); hitungSuara(); }
    let baru = 0, sebab = ""; const tunggu = async () => { $("infoSuara").textContent = "Menunggu jatah per menit..."; await new Promise((ok) => setTimeout(ok, 61000)); };
    const minta = async (aksi, isi) => { const f = () => API.panggil(aksi, isi).catch(() => ({ kode: "NET", error: "Koneksi terputus." })); let r = await f(); if (r.kode === "KUOTA") { await tunggu(); r = await f(); } return r; };
    const berhenti = (r) => { if (!["KUOTA", "KUNCI", "NET"].includes(r.kode)) return false; sebab = r.kode === "KUOTA" ? "Jatah gratis Gemini hari ini habis. Jatah kembali sekitar pukul 15.00 WIB, yang sudah jadi tetap tersimpan." : r.kode === "KUNCI" ? "Kunci Gemini ditolak: " + r.error : r.error; return true; };
    // Nada Gemini berubah di setiap permintaan, jadi ucapan satu maskot dikumpulkan sebanyak mungkin dalam satu permintaan.
    const daftar = ulang ? daftarUcapan().filter(([m]) => m === ulang) : belumAda(), antre = [];
    daftar.forEach(([m, t]) => { const k = antre.find((x) => x.m === m && x.t.length < 26 && x.n + t.length <= 1300); if (k) { k.t.push(t); k.n += t.length; } else antre.push({ m, t: [t], n: t.length }); });
    while (antre.length) {
      const k = antre.shift(); $("infoSuara").textContent = "Membuat " + k.t.length + " ucapan " + T.MASKOT[k.m].nama + ", tunggu 1 sampai 2 menit...";
      const r = await minta("suara_banyak", { maskot: k.m, teks: k.t, ulang: Boolean(ulang) });
      if (r.ok) { k.t.forEach((t) => suaraAda.add(k.m + "|" + t)); baru += k.t.length; hitungSuara(); continue; }
      if (berhenti(r)) break;
      if (k.t.length === 1) { sebab = r.error; continue; }
      const h = Math.ceil(k.t.length / 2); antre.unshift({ m: k.m, t: k.t.slice(0, h) }, { m: k.m, t: k.t.slice(h) }); // jedanya kurang jelas: dibagi dua
    }
    if (baru) { await muatSuara(); await S.ubahState({ suaraVersi: S.sekarang() }); }
    hitungSuara(); if (sebab) $("infoSuara").textContent = $("majuSuara").value + " ucapan sudah jadi. " + sebab;
    return baru;
  }
  $("buatSuara").onclick = (e) => jalankan(e.currentTarget, () => buatSuara());
  const NADA = [[1, "Asli"], [1.12, "Sedikit lebih kecil"], [1.25, "Anak"], [1.4, "Anak kecil"], [1.55, "Kartun"]];
  const SIFAT = { Rasalgethi: "Mantap", Puck: "Ceria", Achird: "Ramah", Iapetus: "Jelas", Zubenelgenubi: "Santai", Leda: "Muda", Achernar: "Lembut", Sulafat: "Hangat", Vindemiatrix: "Halus", Laomedeia: "Riang", Zephyr: "Cerah", Aoede: "Ringan", Autonoe: "Terang" };
  const nilaiNada = (m) => String((state && state.nadaSuara && state.nadaSuara[m]) || T.MASKOT[m].tinggi);
  function gambarSuara(r) {
    $("infoKunci").textContent = r.aktif ? "Tersimpan, berakhiran " + r.akhirKunci + ". Kunci lengkapnya tidak bisa dilihat lagi dari sini." : "Kunci disimpan di backend Anda, tidak di HP, spreadsheet, atau situs publik."; $("hapusKunci").hidden = !r.aktif; if (!r.aktif) $("kotakKunci").open = true;
    if (!r.pilihan) return;
    $("pilihSuara").replaceChildren(...Object.keys(r.pilihan).map((m) => {
      const w = el("div", undefined, "baris-suara"), g = el("img"), l = el("label", "Suara " + T.MASKOT[m].nama), s = el("select"); g.src = T.gambarMaskot(m, "talk"); g.alt = "";
      r.pilihan[m].forEach((v) => s.append(new Option(v + (SIFAT[v] ? " (" + SIFAT[v].toLowerCase() + ")" : ""), v))); r.kustom.filter((k) => k.maskot === m).forEach((k) => s.append(new Option(k.nama + " (rekaman)", k.nama))); s.value = r.dipakai[m]; l.append(s);
      s.onchange = async () => { s.disabled = true; try { await api("suara_pilih", { maskot: m, suara: s.value }); kabar("Suara " + T.MASKOT[m].nama + ": " + s.selectedOptions[0].text); await muatSuara(); await S.ubahState({ suaraVersi: S.sekarang() }); } catch (e) { kabar("Gagal: " + e.message); } finally { s.disabled = false; } };
      const d = tombol("Dengar", "btn-putih", async () => {
        if (!r.pilihan[m].includes(s.value)) { const x = (await api("suara_daftar")).suara.find((y) => y.maskot === m && y.cocok && y.asli); if (!x) throw new Error("Suara ini belum punya rekaman."); return SU.contoh(x.id, m, true); }
        const punya = (await api("suara_daftar")).suara.filter((y) => y.maskot === m && y.cocok && !y.asli), x = punya.find((y) => y.teks === T.UCAPAN.benar[m]) || punya[0];
        if (x) return SU.contoh(x.id, m, false, x.v); // memutar yang sudah ada, tidak membuat rekaman baru dengan nada lain
        throw new Error(suaraAktif ? "Suara " + s.value + " belum dibuat. Tekan Buat suara dulu." : "Isi kunci Gemini dulu."); });
      const lk = el("label", "Nada suara"), n = el("select"); n.dataset.nada = m; NADA.forEach(([v, t]) => n.append(new Option(t, v))); n.value = nilaiNada(m); lk.append(n); lk.className = "nada"; lk.hidden = !r.pilihan[m].includes(r.dipakai[m]);
      n.onchange = async () => { const baru = { ...(state.nadaSuara || {}), [m]: Number(n.value) }; SU.aturNada(baru); try { await S.ubahState({ nadaSuara: baru }); kabar("Nada " + T.MASKOT[m].nama + ": " + n.selectedOptions[0].text + ". Tekan Dengar."); } catch (e) { kabar("Gagal: " + e.message); } };
      d.addEventListener("pointerdown", () => SU.siapkan()); w.append(g, l, d, lk);
      const ada = r.suara.filter((x) => x.maskot === m), lama = ada.filter((x) => !x.cocok).length;
      if (lama || ada.length === 0) w.append(el("small", lama ? lama + " ucapan masih memakai suara sebelumnya sampai suara " + r.dipakai[m] + " selesai dibuat." : "Suara " + r.dipakai[m] + " belum dibuat. Sementara terdengar suara bawaan browser.", "ket penuhBaris"));
      if (suaraAktif && ada.some((x) => x.cocok && !x.asli)) { const u = tombol("Buat ulang semua suara " + T.MASKOT[m].nama, "btn-putih penuhBaris", async () => { if (!confirm("Semua suara " + T.MASKOT[m].nama + " dibuat baru dengan satu nada yang seragam. Rekaman lama dipindahkan ke Sampah Google Drive. Lanjutkan?")) return; if (await buatSuara(m)) kabar("Suara " + T.MASKOT[m].nama + " sudah baru. Tekan Dengar."); }); w.append(u); } return w;
    }));
  }

  /* ================= Suara rekaman sendiri ================= */
  let kustomKini = null, adaRekaman = new Map(), barisTujuan = null;
  function gambarKustom(r) {
    dipakaiKustom = new Set(Object.keys(r.pilihan).filter((m) => !r.pilihan[m].includes(r.dipakai[m])));
    $("daftarKustom").replaceChildren(...r.kustom.map((k) => {
      const c = el("div", undefined, "keluarga"), g = el("div", undefined, "dua"); c.append(el("strong", k.nama), el("span", "Untuk " + T.MASKOT[k.maskot].nama + (k.umum ? ", dipakai semua keluarga" : ""), "ket"));
      if (k.milik) { g.append(tombol("Isi rekaman", "btn-utama", () => bukaKustom(k)), tombol("Hapus", "btn-putih", async () => { if (!confirm("Hapus suara " + k.nama + " beserta semua rekamannya?")) return; await api("kustom_hapus", { nama: k.nama }); kabar(k.nama + " dihapus"); await muatSuara(); await S.ubahState({ suaraVersi: S.sekarang() }); })); c.append(g); } return c;
    }));
  }
  $("formKustom").onsubmit = (e) => { e.preventDefault(); jalankan(e.submitter || $("formKustom").querySelector("button"), async () => {
    const k = { nama: $("namaKustom").value.trim(), maskot: $("maskotKustom").value, umum: $("umumKustom").checked }, r = await api("kustom_buat", k); $("formKustom").reset(); await muatSuara(); await bukaKustom({ ...k, nama: r.nama });
  }); };
  /** Kode kalimat tetap: U01 untuk ucapan maskot, ID soal untuk instruksi, ditambah -P untuk petunjuk. */
  async function naskah(m) {
    if (m === "huruf") return T.HIJAIYAH.map((h, i) => ({ kode: "H" + String(i + 1).padStart(2, "0"), teks: h.latin, arab: h.arab }));
    const d = [], lihat = new Set(), tambah = (kode, t) => { t = T.bersihUcap(t); if (t.length > 1 && !lihat.has(t)) { lihat.add(t); d.push({ kode, teks: t }); } };
    Object.keys(T.UCAPAN).forEach((k, i) => { if (T.UCAPAN[k][m]) tambah("U" + String(i + 1).padStart(2, "0"), T.UCAPAN[k][m]); });
    const semua = (await Promise.all(["TK", "MI", "SDIT"].map(async (j) => (await api("questions", { jenjang: j })).questions.map((q) => ({ ...q, _j: j }))))).flat();
    const cocok = semua.filter((q) => q.Maskot ? String(q.Maskot).toLowerCase() === m : m !== "mimi");
    cocok.forEach((q) => tambah(String(q.ID), q.Instruksi_Suara)); cocok.filter((q) => q._j === "TK").forEach((q) => tambah(q.ID + "-P", q.Petunjuk)); return d;
  }
  async function bukaKustom(k) {
    kabar("Memuat kalimat..."); const [d, r] = await Promise.all([naskah(k.maskot), api("kustom_isi", { nama: k.nama })]);
    kustomKini = { ...k, naskah: d }; adaRekaman = new Map(r.isi.map((x) => [x.teks, x.id])); $("judulKustom").textContent = k.maskot === "huruf" ? k.nama : k.nama + ", suara " + T.MASKOT[k.maskot].nama; $("satuFile").hidden = k.maskot !== "huruf"; $("hasilBanyak").textContent = ""; gambarNaskah(); ke("kustom");
  }
  function gambarNaskah() {
    const d = kustomKini.naskah, n = d.filter((x) => adaRekaman.has(x.teks)).length; $("infoKustom").textContent = n + " dari " + d.length + " " + (kustomKini.maskot === "huruf" ? "huruf sudah terisi. Huruf yang kosong tidak berbunyi di tablet." : "kalimat sudah terisi. Yang belum terisi memakai suara lain sementara.");
    $("barisKustom").replaceChildren(...d.map(baris));
  }
  function baris(x) {
    const c = el("article", undefined, "butir kalimat" + (adaRekaman.has(x.teks) ? " sudah" : "")), a = el("div"), g = el("div", undefined, "tiga"); c.dataset.kode = x.kode; a.append(el("span", x.kode, "ket"), el("p", x.arab ? x.arab + "  " + x.teks : x.teks));
    const ganti = () => c.replaceWith(baris(x));
    const rek = tombol("Rekam", "btn-putih", async () => {
      if (RKR.merekam()) return; let h; try { const janji = RKR.mulai((dt) => { rek.textContent = "Selesai " + dt; if (dt >= 30) RKR.berhenti(); }); rek.disabled = false; rek.classList.add("merah"); rek.onclick = RKR.berhenti; h = await janji; } catch (e) { ganti(); throw new Error("Mikrofon belum diizinkan."); }
      rek.textContent = "Menyimpan"; try { await unggah(x, h.blob); kabar(x.kode + " tersimpan"); await selesaiUnggah(); } finally { ganti(); }
    });
    const dengar = tombol("Putar", "btn-putih", () => SU.contoh(adaRekaman.get(x.teks), kustomKini.maskot, true)); dengar.disabled = !adaRekaman.has(x.teks); dengar.addEventListener("pointerdown", () => SU.siapkan());
    const up = el("button", "Unggah", "btn btn-putih"); up.type = "button"; up.onclick = () => { barisTujuan = [x, ganti]; $("fileSatu").value = ""; $("fileSatu").click(); };
    g.append(rek, up, dengar); c.append(a, g); return c;
  }
  const RKR = window.TarbiyaRekam;
  async function unggah(x, blob) { const audio = await RKR.keDataUrl(await SU.keWav(blob)); let r;
    for (let i = 0; ; i++) try { r = await api("kustom_unggah", { nama: kustomKini.nama, teks: x.teks, audio }); break; } catch (e) { if (i > 3 || !/lock|fetch|network|server menjawab/i.test(e.message)) throw e; await new Promise((ok) => setTimeout(ok, 4000)); } // server sedang dipakai proses lain
    adaRekaman.set(x.teks, r.id); }
  async function selesaiUnggah() { const n = kustomKini.naskah.filter((x) => adaRekaman.has(x.teks)).length; $("infoKustom").textContent = n + " dari " + kustomKini.naskah.length + " " + (kustomKini.maskot === "huruf" ? "huruf sudah terisi. Huruf yang kosong tidak berbunyi di tablet." : "kalimat sudah terisi. Yang belum terisi memakai suara lain sementara."); await S.ubahState({ suaraVersi: S.sekarang() }); }
  $("fileSatu").onchange = async () => { const f = $("fileSatu").files[0], [x, ganti] = barisTujuan; if (!f) return; kabar("Mengunggah..."); try { await unggah(x, f); kabar(x.kode + " tersimpan"); await selesaiUnggah(); } catch (e) { kabar("Gagal: " + e.message); } ganti(); };
  $("pilihBanyak").onclick = () => { $("fileBanyak").value = ""; $("fileBanyak").click(); };
  $("fileBanyak").onchange = () => jalankan($("pilihBanyak"), async () => {
    const f = [...$("fileBanyak").files], gagal = []; let n = 0;
    for (const x of f) { const kode = x.name.replace(/\.[^.]+$/, "").trim().toUpperCase(), b = kustomKini.naskah.find((y) => y.kode.toUpperCase() === kode); $("hasilBanyak").textContent = "Memproses " + (n + gagal.length + 1) + " dari " + f.length; if (!b) { gagal.push(x.name + " (kode tidak dikenal)"); continue; } try { await unggah(b, x); n++; } catch (e) { gagal.push(x.name + " (" + e.message + ")"); } }
    gambarNaskah(); if (n) await selesaiUnggah(); $("hasilBanyak").textContent = n + " file tersimpan." + (gagal.length ? " Gagal: " + gagal.join(", ") : "");
  });
  $("unduhNaskah").onclick = () => { const a = el("a"), t = "Naskah suara " + (kustomKini.maskot === "huruf" ? "" : T.MASKOT[kustomKini.maskot].nama + " ") + "(" + kustomKini.nama + ")\r\nSimpan setiap rekaman dengan nama kodenya, misalnya U01.mp3\r\n\r\n" + kustomKini.naskah.map((x) => x.kode + "\t" + x.teks).join("\r\n"); a.href = URL.createObjectURL(new Blob(["\ufeff" + t], { type: "text/plain" })); a.download = "naskah-" + kustomKini.nama.replace(/ /g, "-") + ".txt"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  $("isiHuruf").onclick = (e) => jalankan(e.currentTarget, async () => { const r = await api("kustom_buat", { nama: "Huruf Hijaiyah", maskot: "huruf" }); await bukaKustom({ nama: r.nama, maskot: "huruf" }); });
  $("pilihPanjang").onclick = () => { $("filePanjang").value = ""; $("filePanjang").click(); };
  $("filePanjang").onchange = () => jalankan($("pilihPanjang"), async () => {
    const f = $("filePanjang").files[0]; if (!f) return; $("hasilBanyak").textContent = "Memotong rekaman..."; let p; try { p = await SU.potong(f, kustomKini.naskah.length); } catch (e) { $("hasilBanyak").textContent = e.message; return; }
    for (let i = 0; i < p.length; i++) { $("hasilBanyak").textContent = "Menyimpan huruf " + (i + 1) + " dari " + p.length; await unggah(kustomKini.naskah[i], p[i]); } gambarNaskah(); await selesaiUnggah(); $("hasilBanyak").textContent = "28 huruf tersimpan. Putar satu per satu untuk memastikan urutannya benar.";
  });
  $("kembaliKustom").onclick = () => { RKR.berhenti(); ke("lain"); muatSuara(); };

  $("formKunci").onsubmit = (e) => { e.preventDefault(); jalankan(e.submitter || e.target.querySelector("button"), async () => { const k = $("kunciBaru").value.trim(); if (!k) throw new Error("Tempel kuncinya dulu."); $("kunciBaru").value = ""; await api("kunci_simpan", { kunci: k }); $("kotakKunci").open = false; kabar("Kunci tersimpan"); await muatSuara(); }); };
  $("hapusKunci").onclick = (e) => jalankan(e.currentTarget, async () => { if (!confirm("Hapus kunci Gemini? Suara yang sudah dibuat tetap bisa dipakai.")) return; await api("kunci_hapus"); kabar("Kunci dihapus"); await muatSuara(); });

  /* ================= Pindah halaman ================= */
  function ke(nama) { document.querySelectorAll(".hal").forEach((h) => { h.hidden = h.dataset.hal !== nama; }); document.querySelectorAll("[data-ke]").forEach((x) => { const y = x.dataset.ke === nama; x.classList.toggle("aktif", y); if (y) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); }); scrollTo(0, 0); }
  document.querySelectorAll("[data-ke]").forEach((b) => { b.onclick = () => ke(b.dataset.ke); });

  /* ================= Keluarga lain, hanya untuk pengelola ================= */
  let keluarga = [], ubahKeluarga = null, idKeluarga = null, tautan = "";
  async function muatKeluarga() { try { keluarga = (await api("keluarga_daftar")).keluarga; gambarKeluarga(); } catch (e) { $("daftarKeluarga").replaceChildren(el("p", "Daftar keluarga belum termuat.", "ket")); } }
  /** Backend dulu, lalu Firebase. Bila Firebase gagal, simpan ulang keluarga yang sama aman dilakukan. */
  async function simpanKeluarga(isi) {
    const r = await api("keluarga_simpan", isi); keluarga = r.keluarga; const k = keluarga.find((x) => x.ruang === r.ruang);
    try { await S.terapkanKeluarga(k, r.emailLama); } catch (e) { gambarKeluarga(); throw new Error("Data tersimpan, tetapi akses belum terbuka. Simpan sekali lagi."); }
    gambarKeluarga(); if (r.gagalBagi.length) kabar("Folder belum bisa dibagikan ke " + r.gagalBagi.join(", ")); return k;
  }
  function gambarKeluarga() {
    $("daftarKeluarga").replaceChildren(...(keluarga.length ? keluarga.map((k) => {
      const c = el("div", undefined, "keluarga" + (k.aktif ? "" : " mati")), g = el("div", undefined, "tiga");
      c.append(el("strong", k.nama + " (" + k.kode + ")"), el("span", k.email.join(", "), "ket"), el("span", !k.aktif ? "Nonaktif, tidak bisa masuk" : k.setuju ? "Aktif" : "Aktif, belum masuk pertama kali", "ket"));
      g.append(tombol("Undangan", "btn-putih", async () => undang(k)), tombol("Ubah", "btn-putih", async () => { ubahKeluarga = k; $("namaKeluarga").value = k.nama; $("emailKeluarga").value = k.email.join("\n"); $("judulKeluarga").textContent = "Ubah " + k.nama; $("batalKeluarga").hidden = false; $("kotakKeluarga").open = true; $("namaKeluarga").focus(); }),
        tombol(k.aktif ? "Nonaktifkan" : "Aktifkan", "btn-putih", async () => { if (k.aktif && !confirm("Tutup akses " + k.nama + "? Datanya tetap tersimpan.")) return; await simpanKeluarga({ idKeluarga: k.ruang, nama: k.nama, email: k.email, aktif: !k.aktif }); kabar(k.nama + (k.aktif ? " dinonaktifkan" : " diaktifkan")); }));
      c.append(g); return c;
    }) : [el("p", "Belum ada keluarga lain.", "ket")]));
  }
  function undang(k) { tautan = "Assalamu'alaikum. " + k.nama + " sudah terdaftar di QALAMI.\n\n1. Buka " + new URL("remote.html", location.href).href.split("?")[0] + " di HP.\n2. Masuk dengan Google memakai " + k.email.join(" atau ") + ".\n3. Isi data anak di menu Anak.\n4. Buat QR di menu Lainnya, lalu pindai dengan kamera tablet anak."; $("isiUndangan").textContent = tautan; $("undangan").hidden = false; $("undangan").scrollIntoView({ block: "nearest" }); }
  function resetKeluarga() { ubahKeluarga = idKeluarga = null; $("formKeluarga").reset(); $("judulKeluarga").textContent = "Tambah keluarga"; $("batalKeluarga").hidden = true; $("kotakKeluarga").open = false; }
  $("batalKeluarga").onclick = resetKeluarga;
  $("salinUndangan").onclick = () => navigator.clipboard.writeText(tautan).then(() => kabar("Undangan disalin"));
  $("formKeluarga").onsubmit = (e) => { e.preventDefault(); jalankan(e.submitter || $("formKeluarga").querySelector("button"), async () => {
    const isi = { nama: $("namaKeluarga").value.trim(), email: $("emailKeluarga").value.split(/[\s,;]+/).filter(Boolean) }; idKeluarga = idKeluarga || T.idBaru("k");
    if (ubahKeluarga) { isi.idKeluarga = ubahKeluarga.ruang; if (!ubahKeluarga.aktif) isi.aktif = false; } else isi.idKejadian = idKeluarga;
    kabar("Menyimpan keluarga..."); const baru = !ubahKeluarga, k = await simpanKeluarga(isi); resetKeluarga(); kabar(k.nama + " tersimpan"); if (baru) undang(k);
  }); };

  /* ================= Perangkat ================= */
  $("buatQr").onclick = (e) => jalankan(e.currentTarget, async () => {
    kodeAktif = await S.buatKodePasang(); const alamat = new URL("anak.html", location.href); alamat.hash = "pasang=" + S.ruang() + "." + kodeAktif; alamat.search = "";
    const q = qrcode(0, "M"); q.addData(alamat.href); q.make(); $("qr").innerHTML = q.createSvgTag({ cellSize: 5, margin: 16, scalable: true }); $("qrInfo").hidden = false;
  });
  function gambarPerangkat(d) {
    const baru = Object.values(d).find((x) => kodeAktif && x.kode === kodeAktif);
    if (baru) { S.hapusKodePasang(kodeAktif).catch(() => {}); kodeAktif = null; $("qr").replaceChildren(); $("qrInfo").hidden = true; kabar("Tablet berhasil dipasangkan."); }
    const isi = Object.entries(d);
    $("daftarPerangkat").replaceChildren(...(isi.length ? isi.map(([uid, x]) => { const b = el("div", undefined, "baris"); b.append(el("span", (x.nama || "Perangkat") + (x.waktu ? ", sejak " + new Date(x.waktu).toLocaleDateString("id-ID") : "")), tombol("Lepas", "btn-putih kecil", async () => { if (confirm("Lepas perangkat ini? Perangkat harus dipasangkan ulang untuk dipakai.")) await S.cabutPerangkat(uid); })); return b; }) : [el("small", "Belum ada tablet yang dipasangkan.")]));
  }
  setInterval(gambarTampil, 5000);
})();
