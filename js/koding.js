/** Belajar koding: anak menyusun balok perintah untuk mengantar Mimi ke sarangnya. Berjalan di tablet, tanpa internet dan tanpa AI. */
(function (root) {
  /* Peta: M Mimi, H sarang, B bunga, # semak, . rumput. Perintah: U atas, D bawah, L kiri, R kanan, A ambil bunga, J jika ada bunga ambil, { n, isi } ulangi. */
  const ARAH = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] }, x = (n, ...isi) => ({ n, isi }), ARAH4 = ["U", "D", "L", "R"];
  const BAB = [
    { id: "U", judul: "Urutan", arti: "Komputer mengikuti perintah satu per satu, dari awal sampai akhir. Susun panahnya agar Mimi sampai ke sarang.", alat: ARAH4, tingkat: [
      { peta: ["M.H"], sol: ["R", "R"] }, { peta: ["M..", "..H"], sol: ["R", "R", "D"] }, { peta: ["..H", "M#."], sol: ["U", "R", "R"] }, { peta: ["M#H", "..."], sol: ["D", "R", "R", "U"] },
      { peta: ["M.B", "..#", "..H"], sol: ["R", "R", "L", "D", "D", "R"] }, { peta: ["M#B", "...", "#.H"], sol: ["D", "R", "R", "U", "D", "D"] }] },
    { id: "S", judul: "Cari yang salah", arti: "Kadang perintahnya keliru. Coba jalankan dulu, lihat di mana Mimi tersesat, lalu perbaiki.", alat: ARAH4, tingkat: [
      { peta: ["M..H"], mulai: ["R", "R"], sol: ["R", "R", "R"] }, { peta: ["M..", "..H"], mulai: ["R", "D", "D"], sol: ["R", "R", "D"] }, { peta: ["..H", "M.."], mulai: ["U", "R", "L"], sol: ["U", "R", "R"] }, { peta: ["M#.", "..H"], mulai: ["R", "D", "R"], sol: ["D", "R", "R"] },
      { peta: ["M.B", "#.#", "H.."], mulai: ["R", "R", "L", "D", "L", "D"], sol: ["R", "R", "L", "D", "D", "L"] }, { peta: ["B..", "M#.", "..H"], mulai: ["U", "R", "D", "R", "D"], sol: ["U", "R", "R", "D", "D"] }] },
    { id: "L", judul: "Ulangi", arti: "Kalau perintahnya sama terus, pakai balok Ulangi. Perintah jadi pendek, tetapi Mimi tetap sampai.", alat: ARAH4.concat("X"), tingkat: [
      { peta: ["M....H"], maks: 2, sol: [x(5, "R")] }, { peta: ["M....", "####.", "####.", "####H"], maks: 4, sol: [x(4, "R"), x(3, "D")] }, { peta: ["M...", "....", "....", "...H"], maks: 3, sol: [x(3, "R", "D")] },
      { peta: ["##.H", "#.B#", ".B##", "M###"], maks: 3, sol: [x(3, "U", "R")] }, { peta: ["#B.B.", "M...H"], maks: 5, sol: [x(2, "R", "U", "R", "D")] }, { peta: ["M...", "###.", "H..."], maks: 6, sol: [x(3, "R"), "D", "D", x(3, "L")] }] },
    { id: "J", judul: "Jika", arti: "Komputer bisa memeriksa dulu sebelum bertindak. Balok Jika hanya mengambil bunga kalau bunganya ada.", alat: ARAH4.concat("A", "J", "X"), ambil: true, tingkat: [
      { peta: ["M.B.H"], maks: 6, sol: ["R", "R", "A", "R", "R"] }, { peta: ["MB.BBH"], maks: 3, sol: [x(5, "R", "J")] }, { peta: ["MB.B.", "####B", "####H"], maks: 6, sol: [x(4, "R", "J"), x(2, "D", "J")] },
      { peta: ["M...", ".B..", "....", "...H"], maks: 4, sol: [x(3, "R", "D", "J")] }, { peta: ["M.BB.H"], maks: 3, mulai: [x(5, "R", "A")], sol: [x(5, "R", "J")] }, { peta: ["B.BH", ".###", "B###", "M###"], maks: 6, sol: [x(3, "U", "J"), x(3, "R", "J")] }] }
  ];
  BAB.forEach((b) => b.tingkat.forEach((t, i) => { t.id = "KOD-" + b.id + (i + 1); t.bab = b; t.no = i + 1; t.maks = t.maks || t.sol.length + 2; }));
  const jumlahBalok = (p) => p.reduce((n, k) => n + 1 + (k.isi ? k.isi.length : 0), 0);
  /** Bab yang cocok untuk kelas anak. */
  const babUntuk = (jenjang, kelas) => BAB.slice(0, jenjang === "TK" ? 2 : Number(kelas) >= 3 ? 4 : 3);
  /** Menjalankan program. langkah: [{ r, c, balok, ambil }], hasil: sampai | semak | keluar | kosong | bunga | belum. */
  function jalankan(t, program) {
    const P = t.peta.map((b) => [...b]); let r = 0, c = 0; P.forEach((b, i) => b.forEach((k, j) => { if (k === "M") { r = i; c = j; } })); const bunga = new Set(); P.forEach((b, i) => b.forEach((k, j) => { if (k === "B") bunga.add(i + "," + j); }));
    const urut = []; program.forEach((k, i) => { if (k.isi) for (let n = 0; n < k.n; n++) k.isi.forEach((y, j) => urut.push([y, i, j])); else urut.push([k, i, -1]); }); const langkah = [];
    for (const [k, i, j] of urut) {
      const sini = r + "," + c, s = { r, c, balok: [i, j] };
      if (k === "A" || k === "J") { if (bunga.has(sini)) { bunga.delete(sini); s.ambil = sini; } else if (k === "A") { langkah.push(s); return { langkah, hasil: "kosong" }; } langkah.push(s); continue; }
      const nr = r + ARAH[k][0], nc = c + ARAH[k][1]; if (!P[nr] || !P[nr][nc]) { langkah.push(s); return { langkah, hasil: "keluar" }; } if (P[nr][nc] === "#") { langkah.push({ ...s, tabrak: [nr, nc] }); return { langkah, hasil: "semak" }; }
      r = nr; c = nc; s.r = r; s.c = c; const kini = r + "," + c; if (!t.bab.ambil && bunga.has(kini)) { bunga.delete(kini); s.ambil = kini; } langkah.push(s);
    }
    return { langkah, hasil: P[r][c] !== "H" ? "belum" : bunga.size ? "bunga" : "sampai" };
  }
  const KABAR = { semak: "Aduh, Mimi menabrak semak! Perbaiki balok yang berwarna merah.", keluar: "Mimi keluar dari taman. Perbaiki balok yang berwarna merah.", kosong: "Di situ tidak ada bunga. Perbaiki balok yang berwarna merah.", bunga: "Mimi sudah sampai, tetapi masih ada bunga yang tertinggal.", belum: "Mimi belum sampai ke sarang. Tambah atau ubah perintahnya." };
  root.TarbiyaKoding = { BAB, babUntuk, jalankan, jumlahBalok, KABAR };
})(typeof window === "undefined" ? globalThis : window);
