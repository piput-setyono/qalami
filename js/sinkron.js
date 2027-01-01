/**
 * Sinkronisasi dua layar dan akses perangkat.
 * Remote masuk dengan akun Google. Tablet masuk anonim lalu dipasangkan lewat QR.
 * Tanpa konfigurasi Firebase, data disimpan di browser ini saja (Mode Demo).
 */
window.TarbiyaSinkron = (function () {
  const T = window.TARBIYA, demo = T.demo;
  let app, db, auth, selisih = 0;
  let idRuang = T.ROOM_ID;
  const jalur = (x) => "rooms/" + idRuang + (x || "");
  const kunciEmail = (e) => String(e).toLowerCase().replace(/\./g, ",");
  const bersih = (o) => JSON.parse(JSON.stringify(o));

  /* ---------- Mode Demo ---------- */
  const KUNCI = "tarbiya_v3_demo";
  const saluran = demo && "BroadcastChannel" in window ? new BroadcastChannel(KUNCI) : null;
  const pendengar = { state: [], dariAnak: [], log: [], ringkasan: [], tanyajawab: [] }; let terbaru = null;
  /** Tiap tab memegang salinan sendiri dan hanya saling mengirim bagian yang berubah, sehingga tidak saling menimpa. */
  const bacaDemo = () => bersih(terbaru = terbaru || JSON.parse(localStorage.getItem(KUNCI) || "{}"));
  function siarkan(d) { pendengar.state.forEach((f) => f(d.state || {})); pendengar.dariAnak.forEach((f) => f(d.dariAnak || {})); pendengar.ringkasan.forEach((f) => f({})); pendengar.tanyajawab.forEach((f) => f(d.tanyajawab || {})); pendengar.log.forEach((f) => f(d.log || {})); }
  function terapkanDemo(beda) { beda.forEach(([g, k, v]) => { terbaru[g] = terbaru[g] || {}; if (v === undefined || v === null) delete terbaru[g][k]; else terbaru[g][k] = v; }); localStorage.setItem(KUNCI, JSON.stringify(terbaru)); siarkan(terbaru); }
  function simpanDemo(ubah) {
    const a = bacaDemo(), b = bersih(a), beda = []; ubah(b);
    ["state", "dariAnak", "log", "tanyajawab"].forEach((g) => { const x = a[g] || {}, y = b[g] || {}; new Set([...Object.keys(x), ...Object.keys(y)]).forEach((k) => { if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) beda.push([g, k, y[k] === undefined ? null : y[k]]); }); });
    if (saluran) saluran.postMessage(beda); terapkanDemo(beda); return Promise.resolve();
  }
  if (saluran) saluran.onmessage = (e) => { bacaDemo(); terapkanDemo(e.data); };

  /* ---------- Akses ---------- */
  function mulai(peran) {
    if (demo) return;
    // Nama aplikasi berbeda agar sesi orang tua dan tablet tidak bercampur di browser yang sama.
    app = firebase.initializeApp(T.FIREBASE_CONFIG, peran);
    auth = app.auth(); db = app.database();
    db.ref(".info/serverTimeOffset").on("value", (s) => { selisih = s.val() || 0; });
  }
  const pantauMasuk = (f) => demo ? f({ uid: "demo" }) : auth.onAuthStateChanged(f);
  const masukGoogle = () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  const keluar = () => demo ? Promise.resolve() : auth.signOut();
  const masukTablet = () => auth.currentUser ? Promise.resolve() : auth.signInAnonymously();
  const ambil = async (jalur) => (await db.ref(jalur).get()).val();
  const pengelola = async () => demo || (await ambil("admins/" + auth.currentUser.uid)) === true;
  /** Keluarga ditentukan oleh email Google yang didaftarkan pengelola. */
  async function adalahOrangTua() {
    if (demo) return true;
    const e = auth.currentUser.email; if (!e) return false;
    let a = await ambil("anggota/" + kunciEmail(e)).catch(() => null);
    if (!a && await pengelola()) { // pemasangan pertama: pengelola otomatis menjadi anggota keluarga utama
      a = { ruang: T.ROOM_ID }; await db.ref().update({ ["anggota/" + kunciEmail(e)]: a, ["keluarga/" + T.ROOM_ID]: { nama: "Keluarga utama", aktif: true } });
    }
    if (!a) return false;
    idRuang = a.ruang; return true;
  }
  /** Membuka atau menutup akses keluarga lain. Hanya berhasil untuk pengelola. */
  function terapkanKeluarga(k, emailLama) {
    const u = { ["keluarga/" + k.ruang]: { nama: k.nama, aktif: k.aktif } };
    (emailLama || []).forEach((e) => { u["anggota/" + kunciEmail(e)] = null; }); k.email.forEach((e) => { u["anggota/" + kunciEmail(e)] = { ruang: k.ruang }; });
    return db.ref().update(u);
  }
  function pakaiRuang(r) { idRuang = r || T.ROOM_ID; }
  const tabletTerpasang = async () => demo || Boolean(await ambil(jalur() + "/devices/" + auth.currentUser.uid));
  const token = async () => demo ? "demo" : auth.currentUser.getIdToken();
  const daftarTablet = (kode) => db.ref(jalur() + "/devices/" + auth.currentUser.uid).set({ kode, nama: namaPerangkat(), waktu: sekarang() });
  function namaPerangkat() { const u = navigator.userAgent; return /iPad/.test(u) ? "iPad" : /iPhone/.test(u) ? "iPhone" : /Android/.test(u) ? (/Mobile/.test(u) ? "HP Android" : "Tablet Android") : "Komputer"; }

  async function buatKodePasang() {
    const kode = T.idBaru("p").replace(/[^a-z0-9]/g, "");
    await db.ref("pairing/" + kode).set({ roomId: idRuang, exp: sekarang() + 5 * 60000 });
    return kode;
  }
  const hapusKodePasang = (kode) => db.ref("pairing/" + kode).remove();
  const pantauPerangkat = (f) => { if (!demo) db.ref(jalur() + "/devices").on("value", (s) => f(s.val() || {})); };
  const cabutPerangkat = (uid) => db.ref(jalur() + "/devices/" + uid).remove();

  /* ---------- Data ---------- */
  function pantauState(f, putus) {
    if (demo) { pendengar.state.push(f); setTimeout(() => f(bacaDemo().state || {}), 0); return; }
    db.ref(jalur() + "/state").on("value", (s) => f(s.val() || {}), (e) => putus && putus(e));
  }
  /** Nilai null menghapus isi lama. */
  function ubahState(p) {
    p = bersih(p);
    if (demo) return simpanDemo((d) => { d.state = d.state || {}; Object.keys(p).forEach((k) => { if (p[k] === null) delete d.state[k]; else d.state[k] = p[k]; }); });
    return db.ref(jalur() + "/state").update(p);
  }
  function kirimDariAnak(isi) {
    const id = T.idBaru("a");
    const data = bersih({ ...isi, uid: demo ? "demo" : auth.currentUser.uid, waktu: sekarang() });
    if (demo) return simpanDemo((d) => { d.dariAnak = d.dariAnak || {}; d.dariAnak[id] = data; });
    return db.ref(jalur() + "/dariAnak/" + id).set(data);
  }
  function pantauDariAnak(f) {
    if (demo) { pendengar.dariAnak.push(f); setTimeout(() => f(bacaDemo().dariAnak || {}), 0); return; }
    db.ref(jalur() + "/dariAnak").on("value", (s) => f(s.val() || {}));
  }
  const hapusDariAnak = (id) => demo ? simpanDemo((d) => { delete (d.dariAnak || {})[id]; }) : db.ref(jalur() + "/dariAnak/" + id).remove();
  /* Catatan belajar: lihat js/catatan.js */
  const pantau = (nama) => (f) => { if (demo) { pendengar[nama].push(f); setTimeout(() => f(bacaDemo()[nama] || {}), 0); return; } db.ref(jalur() + "/" + nama).on("value", (s) => f(s.val() || {}), () => {}); };
  const pantauLog = pantau("log"), pantauRingkasan = pantau("ringkasan"), pantauTanyaJawab = pantau("tanyajawab");
  /** Isi: { id: {tanya, jawab, kategori, sumber, status}, id2: null } */
  const ubahTanyaJawab = (p) => demo ? simpanDemo((d) => { d.tanyajawab = d.tanyajawab || {}; Object.keys(p).forEach((k) => { if (p[k] === null) delete d.tanyajawab[k]; else d.tanyajawab[k] = bersih(p[k]); }); }) : db.ref(jalur() + "/tanyajawab").update(bersih(p));
  function tulisLog(id, isi) {
    const ev = { ...bersih(isi), uid: demo ? "demo" : auth.currentUser.uid };
    if (demo) return simpanDemo((d) => { d.log = d.log || {}; d.log[id] = ev; });
    return db.ref(jalur() + "/log/" + id).set({ ...ev, diubah: firebase.database.ServerValue.TIMESTAMP });
  }
  const kosongkanLogDemo = () => { const n = Object.keys(bacaDemo().log || {}).length; simpanDemo((d) => { d.log = {}; }); return n; };
  /** Jam server, supaya batas waktu tidak bergantung pada jam perangkat. */
  function sekarang() { return Date.now() + selisih; }

  return { terapkanKeluarga, pakaiRuang, ruang: () => idRuang, email: () => demo ? "demo" : auth.currentUser && auth.currentUser.email, mulai, pantauMasuk, masukGoogle, keluar, masukTablet, adalahOrangTua, tabletTerpasang, token, daftarTablet, buatKodePasang, hapusKodePasang,
    pantauPerangkat, cabutPerangkat, pantauState, ubahState, kirimDariAnak, pantauDariAnak, hapusDariAnak, pantauLog, pantauRingkasan, pantauTanyaJawab, ubahTanyaJawab, tulisLog, kosongkanLogDemo, sekarang, uid: () => demo ? "demo" : auth.currentUser && auth.currentUser.uid };
})();
