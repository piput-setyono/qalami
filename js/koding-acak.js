/** Pembangkit permainan koding. Setiap panggilan menghasilkan soal baru; tingkat 1 sampai 10 mengatur kesulitannya. acak: fungsi 0..1. */
(function (root) {
  const K = root.TarbiyaKoding, ARAH = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
  const KATA = ["MADU", "BUKU", "SALAT", "PUASA", "SABAR", "JUJUR", "MASJID", "QURAN", "LEBAH", "BUNGA", "IKAN", "SEMUT", "UNTA", "BULAN", "BUMI", "AYAH", "BUNDA", "GURU", "TEMAN", "RAJIN", "SYUKUR", "WUDU", "ZAKAT", "KURMA", "AIR", "DOA", "ILMU", "PENA"];
  const pilih = (d, a) => d[Math.floor(a() * d.length)], bulat = (x, y, a) => x + Math.floor(a() * (y - x + 1)), kocok = (d, a) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(a() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };

  /* ---------- Pola ---------- */
  const BENTUK = ["lingkar", "kotak", "segitiga", "bintang", "bunga", "sarang"], WARNA = ["merah", "biru", "kuning", "hijau"], sama = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const SUSUN = [["AB"], ["AB", "AAB", "ABB"], ["AAB", "ABB", "ABC"], ["ABC", "AABB", "ABBC"], ["AABC", "ABAC", "ABCB"]];
  /** { deret: [...], lubang, pilihan, jawab, aturan }. Isi deret: { b, w } gambar, atau angka. */
  function pola(t, kelas, acak) {
    const a = acak || Math.random, tk = kelas === 0, angka = !tk ? a() < Math.min(0.6, 0.15 + t * 0.05) : t >= 5 && a() < 0.4; let deret, aturan;
    if (angka) {
      const beda = tk ? 1 : pilih(t < 4 ? [1, 2] : t < 7 ? [2, 3, 5, 10, -1, -2] : [3, 4, 6, 7, -3, -5, 25], a), n = tk ? 5 : 6, kali = !tk && kelas >= 3 && t >= 8 && a() < 0.35; let x = beda < 0 ? bulat(-beda * n, -beda * n + 20, a) : bulat(1, tk ? 4 : 5 + t * 3, a);
      if (kali) { x = bulat(1, 4, a); deret = Array.from({ length: n }, (_, i) => x * 2 ** i); aturan = "Setiap angka dikali 2."; } else { deret = Array.from({ length: n }, (_, i) => x + beda * i); aturan = "Setiap kali " + (beda > 0 ? "bertambah " : "berkurang ") + Math.abs(beda) + "."; }
    } else {
      const s = pilih(SUSUN[Math.min(4, Math.floor((t - 1) / 2))], a), huruf = [...new Set(s)], mode = t < 3 ? "b" : pilih(["b", "w", "bw"], a), bb = kocok(BENTUK, a), ww = kocok(WARNA, a), isi = {}; huruf.forEach((h, i) => { isi[h] = { b: mode === "w" ? bb[0] : bb[i], w: mode === "b" && t > 4 ? ww[0] : ww[i % 4] }; });
      const n = Math.max(6, Math.min(8, s.length * 2 + 1)); deret = Array.from({ length: n }, (_, i) => isi[s[i % s.length]]); aturan = "Polanya berulang setiap " + s.length + " gambar.";
    }
    const lubang = t >= 6 && a() < 0.5 ? bulat(angka ? 2 : Math.ceil(deret.length / 2), deret.length - 2, a) : deret.length - 1, jawab = deret[lubang], lain = []; let jaga = 0;
    while (lain.length < (t < 3 ? 1 : 2) && jaga++ < 200) { let x; if (angka) x = jawab + pilih([-3, -2, -1, 1, 2, 3, 10], a); else x = a() < 0.6 ? pilih(deret, a) : { b: pilih(BENTUK, a), w: pilih(WARNA, a) }; if (!sama(x, jawab) && !lain.some((y) => sama(x, y)) && !(typeof x === "number" && x < 0)) lain.push(x); }
    return { deret, lubang, jawab, pilihan: kocok([jawab, ...lain], a), aturan };
  }

  /* ---------- Sandi ---------- */
  const SIMBOL = ["▲", "●", "■", "★", "◆", "♥", "☀", "☂", "♫", "♣", "☾", "♠", "✚", "▼", "☺"];
  const rapikanKata = (d) => [...new Set((Array.isArray(d) ? d : String(d || "").split(/[\s,;]+/)).map((k) => String(k).toUpperCase().replace(/[^A-Z]/g, "")).filter((k) => k.length >= 3 && k.length <= 8))].slice(0, 200);
  const geser = (h, n) => String.fromCharCode(65 + (h.charCodeAt(0) - 65 + n + 26) % 26);
  /** { kata, sandi: [...], kunci: [[simbol, huruf]], geser, huruf: pilihan } */
  function sandi(t, kelas, daftar, acak, hindari) {
    const a = acak || Math.random, semua = rapikanKata(daftar && daftar.length ? daftar : KATA), maks = t < 3 ? 4 : t < 6 ? 5 : 8; let d = semua.filter((k) => k.length <= maks && k !== hindari); if (!d.length) d = semua.length ? semua : KATA; const kata = pilih(d, a), unik = [...new Set(kata)], pengecoh = kocok([..."ABDEGIKLMNPRSTU"].filter((h) => !unik.includes(h)), a);
    if (kelas >= 3 && t >= 5 && a() < 0.5) { const n = t >= 8 ? pilih([-1, 2, 3], a) : 1; return { kata, geser: n, sandi: [...kata].map((h) => geser(h, n)), kunci: [], huruf: kocok([...unik, ...pengecoh.slice(0, 3)], a) }; }
    const isi = [...unik, ...pengecoh.slice(0, Math.min(5, Math.floor(t / 2)))], s = kocok(SIMBOL, a), peta = new Map(isi.map((h, i) => [h, s[i]])); return { kata, geser: 0, sandi: [...kata].map((h) => peta.get(h)), kunci: kocok([...peta], a).map(([h, x]) => [x, h]), huruf: kocok([...unik, ...pengecoh.slice(0, 2)], a) };
  }

  /* ---------- Taman ---------- */
  /** Jalan terpendek yang mengambil semua bunga, atau null bila tidak mungkin. */
  function terpendek(peta) {
    const B = []; let m = null, h = false; peta.forEach((b, i) => [...b].forEach((k, j) => { if (k === "M") m = [i, j]; if (k === "H") h = true; if (k === "B") B.push(i + "," + j); })); if (!m || !h) return null; const antre = [[m[0], m[1], 0, null, null]], lihat = new Set([m + ",0"]), penuh = (1 << B.length) - 1;
    for (let q = 0; q < antre.length; q++) { const [r, c, k] = antre[q]; if (peta[r][c] === "H" && k === penuh) { const o = []; let x = antre[q]; while (x[4]) { o.unshift(x[3]); x = x[4]; } return o; } for (const d of ["U", "D", "L", "R"]) { const u = r + ARAH[d][0], v = c + ARAH[d][1]; if (!peta[u] || !peta[u][v] || peta[u][v] === "#") continue; const z = B.indexOf(u + "," + v), n = z < 0 ? k : k | 1 << z, s = u + "," + v + "," + n; if (!lihat.has(s)) { lihat.add(s); antre.push([u, v, n, d, antre[q]]); } } } return null;
  }
  const bab = (id) => K.BAB.find((b) => b.id === id);
  function urutan(t, a) {
    for (let coba = 0; coba < 300; coba++) {
      const n = Math.min(6, 3 + Math.floor(t / 3)), b = Math.min(5, 2 + Math.floor(t / 3)), g = Array.from({ length: b }, () => Array.from({ length: n }, () => a() < 0.12 + t * 0.022 ? "#" : ".")), titik = kocok(g.flatMap((x, i) => x.map((_, j) => [i, j])), a); g[titik[0][0]][titik[0][1]] = "M"; g[titik[1][0]][titik[1][1]] = "H"; for (let i = 0; i < Math.min(3, Math.floor(t / 3)); i++) g[titik[2 + i][0]][titik[2 + i][1]] = "B";
      const peta = g.map((x) => x.join("")), sol = terpendek(peta); if (sol && sol.length >= Math.min(8, 2 + Math.floor(t / 2)) && sol.length <= 5 + t) return { peta, sol, maks: sol.length + 2 };
    } return { peta: ["M..", "..H"], sol: ["R", "R", "D"], maks: 5 };
  }
  /** Membuat taman dari sebuah program, sehingga pasti bisa diselesaikan dengan balok Ulangi. */
  function dariProgram(sol, a, bunga, semak) {
    let r = 0, c = 0; const jejak = [[0, 0]], henti = []; sol.forEach((k) => { for (let i = 0; i < (k.n || 1); i++) (k.isi || [k]).forEach((y) => { if (y === "J") { henti.push(r + "," + c); return; } r += ARAH[y][0]; c += ARAH[y][1]; jejak.push([r, c]); }); });
    const r0 = Math.min(...jejak.map((x) => x[0])), c0 = Math.min(...jejak.map((x) => x[1])), b = Math.max(...jejak.map((x) => x[0])) - r0 + 1, n = Math.max(...jejak.map((x) => x[1])) - c0 + 1; if (b > 6 || n > 7 || (r === 0 && c === 0)) return null; const akhir = r + "," + c; if (jejak.slice(0, -1).some((x) => x + "" === akhir)) return null;
    const jalan = new Set(jejak.map(String)), tempat = [...new Set(bunga === "J" ? henti : jejak.map(String))].filter((x) => x !== akhir && x !== "0,0"), isi = bunga === "J" ? tempat.filter(() => a() < 0.55) : kocok(tempat, a).slice(0, bunga); if (bunga === "J" && (!isi.length || isi.length === henti.length)) return null; if (bunga === "J" && henti.length !== new Set(henti).size) return null;
    return Array.from({ length: b }, (_, i) => Array.from({ length: n }, (_, j) => { const k = (i + r0) + "," + (j + c0); return k === "0,0" ? "M" : k === akhir ? "H" : isi.includes(k) ? "B" : jalan.has(k) ? "." : a() < semak ? "#" : "."; }).join(""));
  }
  const LAWAN = { U: "D", D: "U", L: "R", R: "L" };
  function berulang(t, a, jika) {
    for (let coba = 0; coba < 800; coba++) {
      const inti = () => { const d = pilih(["U", "D", "L", "R"], a), e = pilih(["U", "D", "L", "R"].filter((x) => x !== LAWAN[d] && x !== d), a); return t < 3 ? [d] : pilih([[d], [d, e], [d, e], t > 5 ? [d, d, e] : [d, e]], a); }, buat = () => ({ n: bulat(t < 3 ? 3 : 2, 5, a), isi: [...inti(), ...(jika ? ["J"] : [])] }), sol = [buat()]; if (t >= 4 && a() < 0.6) sol.push(a() < 0.4 ? pilih(["U", "D", "L", "R"], a) : buat());
      const maks = K.jumlahBalok(sol), peta = dariProgram(sol, a, jika ? "J" : Math.floor(t / 4), 0.35 + t * 0.03); if (!peta) continue; const x = { peta, sol, maks, bab: bab(jika ? "J" : "L") }; if (K.jalankan(x, sol).hasil !== "sampai") continue; const p = terpendek(jika ? peta : peta); if (!p || (!jika && p.length <= maks)) continue; if (jika && p.length + peta.join("").split("B").length - 1 <= maks) continue; return x;
    } return null;
  }
  function keliru(t, a) {
    for (let coba = 0; coba < 200; coba++) { const u = urutan(Math.max(2, t), a), m = [...u.sol], i = bulat(0, m.length - 1, a), cara = a(); if (cara < 0.5) m[i] = pilih(["U", "D", "L", "R"].filter((x) => x !== m[i]), a); else if (cara < 0.75 && m.length > 2) m.splice(i, 1); else if (i) [m[i], m[i - 1]] = [m[i - 1], m[i]]; if (K.jalankan({ ...u, bab: bab("S") }, m).hasil !== "sampai") return { ...u, mulai: m }; } return urutan(t, a);
  }
  /** Taman acak sesuai kelas: TK urutan dan perbaikan, kelas 1-2 ditambah Ulangi, kelas 3 ke atas ditambah Jika. */
  function taman(t, kelas, acak) {
    const a = acak || Math.random, j = pilih(kelas === 0 ? ["U", "U", "S"] : kelas < 3 ? ["U", "S", "L", "L"] : ["S", "L", "L", "J"], a), x = (j === "L" && berulang(t, a, false)) || (j === "J" && berulang(t, a, true)) || (j === "S" ? { ...keliru(t, a), bab: bab("S") } : { ...urutan(t, a), bab: bab("U") }); return { id: "ACAK", no: 0, ...x };
  }
  /** Memeriksa taman buatan anak. */
  function tamanAnak(peta) {
    const s = peta.join(""); if (!s.includes("M")) return { salah: "Taruh Mimi dulu di taman." }; if (!s.includes("H")) return { salah: "Taruh sarangnya dulu." }; const sol = terpendek(peta); if (!sol) return { salah: "Mimi belum bisa lewat. Buka jalan dengan menghapus semak." }; return { tingkat: { id: "BUATAN", no: 0, peta, sol, maks: Math.max(12, sol.length + 4), bab: bab("L") } };
  }
  /**
   * Petualangan: satu jalur level yang makin sulit dan tidak pernah habis. Tingkat buatan tangan dipakai lebih dulu,
   * diselingi Pola dan Sandi, sesudahnya taman acak. Mengembalikan { jenis, t, tingkat }.
   */
  function level(n, jenjang, kelas, acak) {
    const k = jenjang === "TK" ? 0 : Number(kelas) || 1, t = Math.min(10, 1 + Math.floor((n - 1) / 6)), jenis = (i) => i % 4 === 0 ? "pola" : k > 0 && i % 6 === 5 ? "sandi" : "taman", j = jenis(n); if (j !== "taman") return { jenis: j, t };
    const H = K.babUntuk(jenjang, kelas).flatMap((b) => b.tingkat); let i = 0; for (let x = 1; x < n; x++) if (jenis(x) === "taman") i++; return { jenis: j, t, tingkat: H[i] || taman(t, k, acak) };
  }
  /** m: level matematika tiap kelas, w: keahlian yang masih sulit (yang terakhir dipakai). */
  /** Kemajuan anak: l level petualangan, p s t tingkat main bebas, b jumlah tingkat selesai tiap bab. Gabungan selalu mengambil yang tertinggi. */
  const angka = (v, maks) => Math.max(0, Math.min(maks, Math.floor(Number(v) || 0)));
  function gabung(x, y) { const o = { l: 1, p: 1, s: 1, t: 1, b: {}, m: {}, w: [] }; [x, y].forEach((z) => { if (!z || typeof z !== "object") return; o.l = Math.max(o.l, angka(z.l, 9999)); ["p", "s", "t"].forEach((k) => { o[k] = Math.max(o[k], angka(z[k], 10)); }); K.BAB.forEach((b) => { o.b[b.id] = Math.max(o.b[b.id] || 0, angka(z.b && z.b[b.id], b.tingkat.length)); }); Object.entries(z.m || {}).forEach(([k, v]) => { k = String(k).replace("k", ""); if (/^[0-6]$/.test(k)) o.m["k" + k] = Math.max(o.m["k" + k] || 1, angka(v, 9999)); }); if (z.w) o.w = Object.values(z.w).map(String).filter((x) => /^[a-z]{1,12}$/.test(x)).slice(0, 4); }); return o; }
  root.TarbiyaKodingAcak = { level, gabung, pola, sandi, taman, tamanAnak, terpendek, rapikanKata, KATA, geser };
})(typeof window === "undefined" ? globalThis : window);
