(function () {
  const T = window.TARBIYA, S = window.TarbiyaSinkron, API = window.TarbiyaAPI;
  const $ = (id) => document.getElementById(id);
  const el = (tag, isi, kelas) => { const e = document.createElement(tag); if (isi !== undefined) e.textContent = isi; if (kelas) e.className = kelas; return e; };
  const tombol = (isi, kelas, f) => { const b = el("button", isi, "btn " + kelas); b.type = "button"; b.onclick = () => jalankan(b, f); return b; };
  let state = {}, anak = [], ringkas = null, soal = [], jenjangSoal = "", sudahDinilai = new Set(), idNilai = {}, kodeAktif = null, kiriman = {}, diproses = new Set(), dibuka = false;

  function kabar(t) { const k = $("kabar"); k.textContent = t; k.classList.add("show"); clearTimeout(kabar.t); kabar.t = setTimeout(() => k.classList.remove("show"), 3200); }
  /** Tombol dimatikan selama proses, sehingga ketukan ganda tidak mengirim dua kali. */
  async function jalankan(b, f) { if (b.disabled) return; b.disabled = true; try { await f(); } catch (e) { kabar("Gagal: " + (e.message || e)); } finally { b.disabled = false; } }
  async function api(aksi, isi) { const r = await API.panggil(aksi, isi); if (!r.ok) { const e = new Error(r.error || "Permintaan ditolak."); e.kode = r.kode; throw e; } if (r.summary) { ringkas = r.summary; gambarAnak(); } return r; }
  const aktif = () => anak.find((a) => state.anakAktif && a.id === state.anakAktif.id);
  function wajibAnak() { const a = aktif(); if (!a) throw new Error("Pilih anak dulu."); return a; }

  /* ================= Masuk ================= */
  function layar(nama) { ["muat", "masuk", "belumTerdaftar", "utama"].forEach((n) => { $(n).hidden = n !== nama; }); }
  S.mulai("ortu");
  if (T.demo) { $("labelDemo").hidden = false; $("kartuPerangkat").hidden = true; $("keluar").hidden = true; }
  S.pantauMasuk(async (u) => {
    if (!u) return layar("masuk");
    try {
      if (!(await S.adalahOrangTua())) { $("uid").textContent = S.uid(); return layar("belumTerdaftar"); }
      layar("utama"); if (!dibuka) { dibuka = true; buka(); }
    } catch (e) { layar("masuk"); kabar("Gagal memeriksa akun: " + e.message); }
  });
  $("tombolMasuk").onclick = (e) => jalankan(e.currentTarget, S.masukGoogle);
  $("salinUid").onclick = () => navigator.clipboard.writeText($("uid").textContent).then(() => kabar("UID disalin."));
  $("cobaLagi").onclick = () => location.reload();
  document.querySelectorAll("[data-keluar]").forEach((b) => { b.onclick = async () => { await S.keluar(); location.reload(); }; });

  async function buka() {
    S.pantauState((s) => { state = s; gambarAnak(); gambarTampil(); muatSoal(); });
    S.pantauDariAnak((k) => { kiriman = k; gambarKotak(); });
    S.pantauPerangkat(gambarPerangkat);
    try { anak = (await api("children_list")).anak; await api("summary"); } catch (e) { kabar("Data belum termuat: " + e.message); }
    gambarAnak(); gambarKotak(); muatSoal();
  }

  /* ================= Anak ================= */
  function gambarAnak() {
    $("daftarAnak").replaceChildren(...anak.filter((a) => a.status !== "Nonaktif").map((a) => {
      const r = ringkas && ringkas.anak[a.id], b = el("button", undefined, "kartu-anak " + a.jenjang.toLowerCase() + (state.anakAktif && state.anakAktif.id === a.id ? " aktif" : ""));
      b.type = "button"; const g = el("img"); g.src = T.gambarMaskot(T.temanAnak(a), "idle"); g.alt = ""; const d = el("div");
      d.append(el("strong", a.nama), el("small", a.jenjang + (r ? " • ⭐ " + r.totalBintang + " • 💛 " + r.bintangSabar + " • 🎨 " + r.tiket : "")));
      if (!a.jenisKelamin) d.append(el("small", "Lengkapi data anak", "perlu"));
      b.append(g, d); b.onclick = () => jalankan(b, () => pilihAnak(a)); return b;
    }));
    $("pilihUbah").replaceChildren(new Option("Anak baru", ""), ...anak.map((a) => new Option(a.nama + " (" + a.jenjang + ")" + (a.status === "Nonaktif" ? " • nonaktif" : ""), a.id)));
    $("pilihUbah").value = $("pilihUbah").dataset.pilih || "";
  }
  /** Mengganti anak mengosongkan soal anak sebelumnya. */
  async function pilihAnak(a) {
    const m = T.temanAnak(a);
    await S.ubahState({ anakAktif: { id: a.id, nama: a.nama, jenjang: a.jenjang, jenisKelamin: a.jenisKelamin || "" }, mode: "belajar", modeId: S.sekarang(), soal: null, mewarnai: null, selebrasi: null,
      pesanMaskot: { id: T.idBaru("m"), maskot: m, teks: m === "thoriq" ? "Sekarang giliran " + a.nama + "! Yuk belajar dengan semangat!" : "Sekarang giliran " + a.nama + ". Kita belajar pelan-pelan dengan senyum ya!" } });
    kabar("Giliran " + a.nama);
  }
  $("pilihUbah").onchange = () => { const s = $("pilihUbah"), a = anak.find((x) => x.id === s.value); s.dataset.pilih = s.value; $("anakNama").value = a ? a.nama : ""; $("anakJenjang").value = a ? a.jenjang : "TK"; $("anakJk").value = a ? a.jenisKelamin : ""; $("anakStatus").value = a ? a.status : "Aktif"; $("barisStatus").hidden = !a; };
  let idAnakBaru = null;
  $("simpanAnak").onclick = (e) => jalankan(e.currentTarget, async () => {
    idAnakBaru = idAnakBaru || T.idBaru("c");
    const id = $("pilihUbah").value;
    const r = await api("children_save", { idKejadian: idAnakBaru, idAnak: id || undefined, nama: $("anakNama").value.trim(), jenjang: $("anakJenjang").value, jenisKelamin: $("anakJk").value, status: $("anakStatus").value });
    anak = r.anak; idAnakBaru = null; $("pilihUbah").dataset.pilih = ""; gambarAnak(); $("pilihUbah").onchange();
    const a = aktif(); if (a && a.id === id) await S.ubahState(a.status === "Nonaktif" ? { anakAktif: null, soal: null } : { anakAktif: { id: a.id, nama: a.nama, jenjang: a.jenjang, jenisKelamin: a.jenisKelamin } });
    kabar("Data anak tersimpan."); await api("summary");
  });

  /* ================= Kendali layar ================= */
  document.querySelectorAll("[data-mode]").forEach((b) => { b.onclick = () => jalankan(b, async () => { await S.ubahState({ mode: b.dataset.mode, modeId: S.sekarang(), mewarnai: null }); kabar("Layar anak: " + b.textContent.trim()); }); });
  async function bukaMewarnai(jenis, idKejadian, idAnak) {
    const r = await api("ticket_use", { idKejadian, idAnak, jenis });
    const mulai = S.sekarang();
    await S.ubahState({ mode: "mewarnai", modeId: mulai, mewarnai: { sesiId: idKejadian, mulaiAt: mulai, selesaiAt: mulai + r.durasiMenit * 60000, peringatanMenit: r.peringatanMenit } });
    kabar("Mewarnai dibuka " + r.durasiMenit + " menit" + (jenis === "HADIAH" ? " sebagai hadiah." : "."));
  }
  $("warnaTiket").onclick = (e) => jalankan(e.currentTarget, () => bukaMewarnai("PAKAI", T.idBaru("t"), wajibAnak().id));
  $("warnaHadiah").onclick = (e) => jalankan(e.currentTarget, () => bukaMewarnai("HADIAH", T.idBaru("t"), wajibAnak().id));

  function gambarTampil() {
    const q = state.soal, m = state.mode === "mewarnai" && state.mewarnai && S.sekarang() >= state.mewarnai.selesaiAt ? "istirahat" : state.mode;
    const label = { belajar: "Belajar", hijaiyah: "Hijaiyah", tanya: "Tanya", mewarnai: "Mewarnai", istirahat: "Istirahat" };
    $("modeKini").textContent = label[m] || "-";
    document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("dipilih", b.dataset.mode === m));
    $("dinilai").textContent = q ? (state.anakAktif ? state.anakAktif.nama + " • " : "") + (q.ID + " — " + q.Pertanyaan_Teks) : "Belum ada soal di tablet. Nilai akan dicatat sebagai penilaian umum.";
    const pg = q && String(q.Tipe_Soal).toLowerCase() === "pilihan_ganda";
    $("infoPg").hidden = !pg; document.querySelectorAll("[data-bintang]").forEach((b) => { b.disabled = Boolean(pg); });
  }

  /* ================= Soal ================= */
  async function muatSoal(paksa) {
    const j = state.anakAktif ? state.anakAktif.jenjang : "TK";
    if (j === jenjangSoal && !paksa) return; jenjangSoal = j; $("jenjangSoal").textContent = j;
    try { soal = (await api("questions", { jenjang: j })).questions; } catch (e) { soal = []; jenjangSoal = ""; kabar("Bank soal belum termuat: " + e.message); }
    $("pilihSoal").replaceChildren(...soal.map((q, i) => new Option("[" + String(q.Kategori).replace(/_/g, " ") + "] " + String(q.Pertanyaan_Teks).slice(0, 60), i))); gambarKunci();
  }
  function gambarKunci() { const q = soal[$("pilihSoal").value]; $("kunci").textContent = q ? "Kunci: " + (q.Jawaban_Benar === "" || q.Jawaban_Benar === undefined ? "-" : q.Jawaban_Benar) : "Belum ada soal."; }
  $("pilihSoal").onchange = gambarKunci;
  $("muatSoal").onclick = (e) => jalankan(e.currentTarget, () => muatSoal(true));
  /** Kunci hanya ikut terkirim untuk pilihan ganda, karena tablet perlu memeriksanya. */
  async function kirimSoal(q) {
    wajibAnak();
    const k = ["ID", "Kategori", "Level", "Maskot", "Tipe_Soal", "Pertanyaan_Teks", "Teks_Arab", "Tampilkan_Arab", "Gambar_Ayat", "Opsi_A", "Opsi_B", "Opsi_C", "Instruksi_Suara", "Petunjuk", "URL_Audio_Cache"], isi = { kirimId: T.idBaru("q") };
    k.forEach((n) => { if (q[n] !== undefined && q[n] !== null && q[n] !== "") isi[n] = q[n]; });
    if (String(q.Tipe_Soal).toLowerCase() === "pilihan_ganda") isi.Jawaban_Benar = q.Jawaban_Benar;
    await S.ubahState({ mode: "belajar", modeId: S.sekarang(), soal: isi, mewarnai: null }); kabar("Soal " + q.ID + " tampil di tablet.");
  }
  $("kirimSoal").onclick = (e) => jalankan(e.currentTarget, () => { const q = soal[$("pilihSoal").value]; if (!q) throw new Error("Pilih soal dulu."); return kirimSoal(q); });
  $("soalLanjut").onclick = (e) => jalankan(e.currentTarget, () => { if (!soal.length) throw new Error("Bank soal kosong."); const s = $("pilihSoal"); s.value = (Number(s.value) + 1) % soal.length; gambarKunci(); return kirimSoal(soal[s.value]); });

  /* ================= Sambung ayat ================= */
  T.EVERYAYAH.qari.forEach((q) => $("qari").append(new Option(q.name, q.id)));
  T.SURAT.forEach((s) => $("surat").append(new Option(s.num + ". " + s.name, s.num)));
  function isiAyat() { const s = T.SURAT.find((x) => x.num === Number($("surat").value)); $("ayat").replaceChildren(...Array.from({ length: s.ayat - 1 }, (_, i) => new Option("Ayat " + (i + 1), i + 1))); return s; }
  $("surat").onchange = isiAyat; $("surat").value = "112"; isiAyat();
  $("kirimAyat").onclick = (e) => jalankan(e.currentTarget, () => {
    const a = wajibAnak(), s = T.SURAT.find((x) => x.num === Number($("surat").value)), n = Number($("ayat").value);
    return kirimSoal({ ID: "EA-" + s.num + "-" + n, Kategori: "Sambung_Ayat", Level: 1, Maskot: T.temanAnak(a), Tipe_Soal: "suara_setor", Pertanyaan_Teks: "Dengarkan QS. " + s.name + " ayat " + n + ", lalu lanjutkan ayat berikutnya!", Gambar_Ayat: T.gambarAyat(s.num, n), URL_Audio_Cache: T.audioAyat(s.num, n, $("qari").value), Instruksi_Suara: "Dengarkan ayatnya, lalu lanjutkan ayat berikutnya ya!" });
  });
  $("dengarLanjutan").onclick = () => { const p = $("putarAyat"), n = Number($("ayat").value) + 1; p.src = T.audioAyat($("surat").value, n, $("qari").value); p.hidden = false; p.play().catch(() => {}); $("infoAyat").textContent = "Kunci: ayat " + n; };

  /* ================= Penilaian: selalu untuk soal yang tampil di tablet ================= */
  document.querySelectorAll("[data-bintang]").forEach((b) => { b.onclick = async () => { await jalankan(b, async () => {
    const a = wajibAnak(), q = state.soal || { ID: "-", Kategori: "Umum", Tipe_Soal: "", kirimId: "umum" }, bintang = Number(b.dataset.bintang), sabar = $("sabar").checked, catatan = $("catatan").value.trim();
    if (q.kirimId !== "umum" && sudahDinilai.has(q.kirimId) && !confirm("Soal ini sudah dinilai. Catat nilai tambahan?")) return;
    const kunci = [a.id, q.kirimId, bintang, sabar].join("|"); idNilai[kunci] = idNilai[kunci] || T.idBaru("n");
    const tipe = String(q.Tipe_Soal).toLowerCase();
    await api("log_progress", { idKejadian: idNilai[kunci], idAnak: a.id, idSoal: q.ID, kategori: q.Kategori, bintang, bintangSabar: sabar, catatan, tipeAktivitas: tipe === "suara_setor" ? "Hafalan" : tipe.startsWith("menulis") ? "Menulis" : "Penilaian" });
    delete idNilai[kunci]; sudahDinilai.add(q.kirimId);
    await S.ubahState({ selebrasi: { id: T.idBaru("s"), idAnak: a.id, bintang, bintangSabar: sabar, catatan } });
    $("catatan").value = ""; $("sabar").checked = false; kabar(bintang + " bintang untuk " + a.nama + " tersimpan.");
  }); gambarTampil(); }; });

  let idSabar = null;
  document.querySelector("[data-sabar]").onclick = (e) => jalankan(e.currentTarget, async () => {
    const a = wajibAnak(), catatan = $("catatan").value.trim(); idSabar = idSabar || T.idBaru("n");
    await api("log_progress", { idKejadian: idSabar, idAnak: a.id, idSoal: "-", kategori: "Adab", bintang: 0, bintangSabar: true, catatan, tipeAktivitas: "Bintang Sabar" }); idSabar = null;
    await S.ubahState({ selebrasi: { id: T.idBaru("s"), idAnak: a.id, bintang: 0, bintangSabar: true, catatan } }); $("catatan").value = ""; kabar("Bintang Sabar untuk " + a.nama + " tersimpan.");
  });

  /* ================= Kotak masuk ================= */
  const LABEL = { materi: ["Pertanyaan", "gold"], minta_jawaban: ["Butuh bantuan", "mi"], luar_materi: ["Di luar materi", ""], tidak_pantas: ["Kata kurang baik", "tk"], penting: ["PENTING", "penting"] };
  function gambarKotak() {
    const urut = Object.entries(kiriman).sort((a, b) => ((b[1].kategori === "penting") - (a[1].kategori === "penting")) || (a[1].waktu - b[1].waktu));
    urut.filter(([, k]) => k.jenis === "hasil").forEach(([id, k]) => { if (diproses.has(id)) return; diproses.add(id); S.hapusDariAnak(id).catch(() => diproses.delete(id)); kabar(k.teks); api("summary").catch(() => {}); });
    const isi = urut.filter(([, k]) => k.jenis !== "hasil"); $("jumlahKotak").textContent = isi.length; $("kotakKosong").hidden = isi.length > 0;
    const wadah = $("kotak"), ada = new Set(isi.map(([id]) => id));
    [...wadah.children].forEach((c) => { if (!ada.has(c.dataset.id)) c.remove(); }); // jawaban yang sedang diketik tidak terhapus
    isi.forEach(([id, k]) => { if (![...wadah.children].some((c) => c.dataset.id === id)) wadah[k.kategori === "penting" ? "prepend" : "append"](kartu(id, k)); });
  }
  function kartu(id, k) {
    const a = anak.find((x) => x.id === k.idAnak), nama = a ? a.nama : "Anak", c = el("div", undefined, "kiriman"); c.dataset.id = id;
    const selesai = () => S.hapusDariAnak(id);
    if (k.jenis === "minta_mewarnai") {
      c.append(el("strong", "🎨 " + nama + " minta izin mewarnai")); const g = el("div", undefined, "remote-grid-3");
      g.append(tombol("Pakai tiket", "btn-gold", async () => { await bukaMewarnai("PAKAI", id, k.idAnak); await selesai(); }), tombol("Hadiah", "btn-green", async () => { await bukaMewarnai("HADIAH", id, k.idAnak); await selesai(); }),
        tombol("Belum dulu", "btn-outline", async () => { await S.ubahState({ pesanMaskot: { id: T.idBaru("m"), maskot: T.temanAnak(a), teks: "Kata Ayah dan Bunda, mewarnainya nanti ya. Yuk lanjut belajar dulu!" } }); await selesai(); }));
      c.append(g); return c;
    }
    if (k.jenis === "tulisan") {
      c.append(el("strong", "✍️ Tulisan " + nama), el("small", (k.idSoal ? k.idSoal + " — " : "") + (k.teks || "")));
      const g = el("img"); g.alt = "Tulisan " + nama; g.className = "foto"; const info = el("small", "Memuat foto..."); c.append(g, info);
      API.panggil("foto_ambil", { idFoto: k.idFoto }).then((r) => { if (!r.ok) throw 0; g.src = r.gambar; info.textContent = "Tersimpan di Drive: " + r.namaFile; }).catch(() => { info.textContent = "Foto belum bisa dimuat, tetapi sudah tersimpan di Drive."; });
      const beri = (n) => async () => { await api("log_progress", { idKejadian: "n" + k.idFoto, idAnak: k.idAnak, idSoal: k.idSoal || "-", kategori: k.kategori || "Umum", bintang: n, catatan: "", tipeAktivitas: "Menulis" }); if (state.anakAktif && state.anakAktif.id === k.idAnak) await S.ubahState({ selebrasi: { id: T.idBaru("s"), idAnak: k.idAnak, bintang: n, bintangSabar: false, catatan: "Tulisanmu bagus!" } }); await selesai(); kabar(n + " bintang untuk " + nama + " tersimpan."); };
      const b = el("div", undefined, "remote-grid-3"); b.append(tombol("⭐ 1", "btn-outline", beri(1)), tombol("⭐ 2", "btn-gold", beri(2)), tombol("⭐ 3", "btn-green", beri(3))); c.append(b); return c;
    }
    const [label, warna] = LABEL[k.kategori] || LABEL.materi, atas = el("div", undefined, "baris"); atas.append(el("strong", nama), el("span", label, "badge " + warna)); c.append(atas, el("p", "“" + (k.teks || "") + "”"));
    if (k.kategori === "minta_jawaban") c.append(el("small", nama + " sudah " + k.percobaan + " kali minta jawaban" + (k.idSoal ? " di soal " + k.idSoal : "") + ". Mungkin soalnya sulit, coba temani sebentar."));
    if (k.kategori === "luar_materi") c.append(el("small", "Percobaan ke-" + k.percobaan + " hari ini. Mungkin " + nama + " sudah lelah dan perlu istirahat."));
    if (k.kategori === "penting") c.append(el("small", "Sebaiknya temui dan ajak bicara langsung dengan tenang."));
    const jawab = el("textarea"); jawab.rows = 2; jawab.maxLength = 1000; jawab.placeholder = "Tulis jawaban untuk disampaikan maskot"; jawab.setAttribute("aria-label", "Jawaban untuk " + nama);
    const simpan = (teks) => api("submission_save", { idKiriman: id, idAnak: k.idAnak, jenis: k.jenis, teks: k.teks, kategori: k.kategori, percobaan: k.percobaan, jawaban: teks });
    const g = el("div", undefined, "remote-grid-2");
    g.append(tombol("Kirim lewat maskot", "btn-pink", async () => { const t = jawab.value.trim(); if (!t) throw new Error("Tulis jawabannya dulu."); await simpan(t); await S.ubahState({ pesanMaskot: { id: T.idBaru("m"), maskot: T.temanAnak(a), teks: t, jawaban: true } }); await selesai(); kabar("Jawaban disampaikan."); }),
      tombol("Tandai dibaca", "btn-outline", async () => { await simpan(""); await selesai(); }));
    c.append(jawab, g); if (k.kategori === "penting") c.classList.add("genting"); return c;
  }

  /* ================= Maskot bicara ================= */
  $("kirimUcapan").onclick = (e) => jalankan(e.currentTarget, async () => { const t = $("ucapan").value.trim(); if (!t) throw new Error("Tulis pesannya dulu."); await S.ubahState({ pesanMaskot: { id: T.idBaru("m"), maskot: $("maskotUcapan").value, teks: t } }); $("ucapan").value = ""; kabar("Pesan disampaikan."); });

  /* ================= Perangkat ================= */
  $("buatQr").onclick = (e) => jalankan(e.currentTarget, async () => {
    kodeAktif = await S.buatKodePasang(); const alamat = new URL("anak.html", location.href); alamat.hash = "pasang=" + kodeAktif; alamat.search = "";
    const q = qrcode(0, "M"); q.addData(alamat.href); q.make(); $("qr").innerHTML = q.createSvgTag({ cellSize: 5, margin: 16, scalable: true }); $("qrInfo").hidden = false;
  });
  function gambarPerangkat(d) {
    const baru = Object.values(d).find((x) => kodeAktif && x.kode === kodeAktif);
    if (baru) { S.hapusKodePasang(kodeAktif).catch(() => {}); kodeAktif = null; $("qr").replaceChildren(); $("qrInfo").hidden = true; kabar("Tablet berhasil dipasangkan."); }
    const isi = Object.entries(d);
    $("daftarPerangkat").replaceChildren(...(isi.length ? isi.map(([uid, x]) => { const b = el("div", undefined, "baris"); b.append(el("span", "📱 " + (x.nama || "Perangkat") + (x.waktu ? " • " + new Date(x.waktu).toLocaleDateString("id-ID") : "")), tombol("Lepas", "btn-outline kecil", async () => { if (confirm("Lepas perangkat ini? Perangkat harus dipasangkan ulang untuk dipakai.")) await S.cabutPerangkat(uid); })); return b; }) : [el("small", "Belum ada tablet yang dipasangkan.")]));
  }
  setInterval(gambarTampil, 5000);
})();
