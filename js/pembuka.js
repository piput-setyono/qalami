/** Adegan pembuka: buku terbuka sambil ketiga maskot mengobrol, lalu menyebut nama aplikasi bersama-sama. */
window.TarbiyaPembuka = (function () {
  const T = window.TARBIYA, B = window.TarbiyaBoneka, SU = window.TarbiyaSuara, U = T.UCAPAN, JUDUL = 42;
  let paket = null;
  const bareng = (k) => ["qais", "lala", "mimi"].map((m) => [m, U[k][m]]);
  const PANJANG = [{ b: [["mimi", U.buka1.mimi]] }, { b: [["qais", U.buka2.qais]], jeda: -0.15 }, { b: [["lala", U.buka3.lala]], jeda: -0.1 }, { b: [["mimi", U.buka4.mimi]], jeda: -0.45 }, { b: bareng("buka5"), jeda: 0.05 }, { b: bareng("buka6"), jeda: 0.02, judul: true }, { b: [["lala", U.buka7.lala]], jeda: 0.1 }, { b: [["mimi", U.buka8.mimi]], jeda: -0.1 }];
  const PENDEK = [{ b: bareng("buka5") }, { b: bareng("buka6"), jeda: 0.02, judul: true }];

  /** Berkas berisi panjang kepala (4 bita), kepala JSON {durasi, panjang}, lalu semua gambar berurutan. */
  function muat() {
    paket = paket || fetch("assets/pembuka.bin").then(async (r) => {
      if (!r.ok) throw new Error("pembuka"); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n;
      return { durasi: h.durasi, isi: h.panjang.map((x) => { const y = new Blob([new Uint8Array(b, p, x)], { type: "image/webp" }); p += x; return y; }) };
    }).catch(() => { paket = null; return null; });
    return paket;
  }
  const n = (x, y) => [(100 + x * 1.375) / 1024, (160 + y * 1.375) / 1024], r = (x, y, a, b) => [...n(x, y), a * 1.375 / 1024, b * 1.375 / 1024];
  const LEBAH = [[0, 292, 215], [7, 292, 223], [13, 303, 195], [17, 305, 173], [21, 305, 165], [24, 291, 162], [27, 282, 169], [30, 280, 177], [34, 286, 148], [38, 291, 208], [41, 292, 216], [50, 292, 216]];
  function lebah(i) { const j = Math.max(1, LEBAH.findIndex((x) => x[0] >= i)), a = LEBAH[j - 1], b = LEBAH[j], k = (i - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }

  /** Selesai saat obrolan berakhir atau saat dilewati. */
  async function putar(kanvas, lengkap) {
    const [p, film] = [await Promise.race([muat(), new Promise((x) => setTimeout(() => x(null), 4000))]), B.pelukis(kanvas)];
    const d = await SU.dialog(lengkap ? PANJANG : PENDEK), awal = lengkap ? 0 : 30;
    if (!p || !film) { kanvas.hidden = true; return d ? d.selesai : SU.adaRekaman() ? undefined : SU.ucapkan(U.buka6.mimi, "mimi"); }
    kanvas.hidden = false;
    // Gambar 0–41 membuka buku, sesudahnya judul muncul tepat saat nama aplikasi disebut.
    const alami = p.durasi.slice(awal, JUDUL).reduce((a, x) => a + x, 0) / 1000, tJudul = d ? d.mulai[d.judul] : alami, laju = Math.max(0.75, Math.min(1.35, tJudul / alami)), jadwal = []; let w = 0;
    for (let i = awal; i < JUDUL; i++) { jadwal.push([w, i]); w += p.durasi[i] / 1000 * laju; } for (let i = JUDUL, x = Math.max(tJudul, 0.1); i < p.isi.length; i++, x += 0.08) jadwal.push([x, i]);
    SU.denting(lengkap ? [[1.9 * laju, 0], [tJudul, 1]] : [[tJudul, 1]]);
    const tunggu = p.isi.map(() => null), ambil = (i) => tunggu[i] = tunggu[i] || createImageBitmap(p.isi[i], { premultiplyAlpha: "premultiply" }), kedip = [B.pengedip(), B.pengedip(), B.pengedip()], halus = [-1, -1, -1];
    const t0 = performance.now(); let kini = -1, jalan = true, tutupin; const akhir = new Promise((ok) => { tutupin = ok; }); let suaraSelesai = false;
    if (!d && SU.adaRekaman()) suaraSelesai = true; else if (!d) SU.ucapkan(U.buka5.lala + " " + U.buka6.lala, "lala", () => { suaraSelesai = true; }); else d.selesai.then(() => { suaraSelesai = true; });
    (async () => {
      while (jalan) {
        const t = d ? d.detik() : (performance.now() - t0) / 1000; let i = jadwal[0][1]; for (const [x, j] of jadwal) if (x <= t) i = j;
        if (i !== kini) { [1, 2, 3].forEach((z) => i + z < p.isi.length && ambil(i + z)); const g = await ambil(i); film.gambar(g); if (kini >= 0 && tunggu[kini]) tunggu[kini] = null; kini = i; }
        const s = performance.now() / 1000, [lx, ly] = lebah(kini), oo = kini >= 12 && kini <= 25;
        ["qais", "lala", "mimi"].forEach((m, z) => { const k = SU.keras(m); halus[z] = k < 0 ? (halus[z] > 0.05 ? halus[z] * 0.7 : -1) : Math.max(0, halus[z]) * 0.45 + k * 0.55; });
        const bc = halus.map((x) => Math.max(0, x)), kd = kedip.map((f) => f(s)), ayun = (z, a) => a * Math.sin(s * (0.9 + z * 0.17) + z * 2) + bc[z] * 0.03 * Math.sin(s * 6 + z);
        film.lukis({
          mata: [r(109, 145, 17, 17), r(168, 145, 16, 17), r(434, 161, 15, 17), r(491, 157, 17, 17), r(lx - 30, ly - 23, 13, 15), r(lx + 24, ly - 28, 13, 16)], tutup: [kd[0], kd[0], kd[1], kd[1], kd[2], kd[2]],
          mulut: [r(133, 188, 21, 12), r(oo ? 470 : 468, 198, oo ? 11 : 18, oo ? 13 : 9), r(lx, ly, 17, 10)], buka: halus.map((x, z) => B.bukaMulut(x, true)),
          putar: [{ d: r(118, 110, 105, 120), p: n(125, 218), s: ayun(0, 0.014) }, { d: r(490, 125, 105, 130), p: n(490, 245), s: ayun(1, 0.014) }, { d: r(lx - 57, ly - 2, 34, 48), p: n(lx - 38, ly + 2), j: 0.03, s: 0.14 * Math.sin(s * 34) }, { d: r(lx + 76, ly - 2, 40, 52), p: n(lx + 46, ly + 2), j: 0.03, s: -0.14 * Math.sin(s * 34) }, { d: r(lx - 2, ly - 35, 75, 75), p: n(lx, ly + 22), s: ayun(2, 0.02) }], badan: [1, 0, 0, 0]
        });
        if (suaraSelesai && t > jadwal[jadwal.length - 1][0] + 1.2) break;
        await new Promise((x) => requestAnimationFrame(x));
      }
      tutupin();
    })().catch(tutupin);
    putar.henti = () => { jalan = false; SU.diam(); };
    return akhir;
  }
  return { muat, putar, henti: () => putar.henti ? putar.henti() : SU.diam() };
})();
