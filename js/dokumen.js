/** Mengambil tulisan dari PPTX dan DOCX di perangkat, tanpa pustaka tambahan. */
(function (root) {
  const PPTX = "application/vnd.openxmlformats-officedocument.presentationml.presentation", DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  /** Membaca daftar isi ZIP. Mengembalikan fungsi pembuka berkas di dalamnya. */
  async function buka(buf) {
    const v = new DataView(buf), u = new Uint8Array(buf); let p = buf.byteLength - 22; while (p >= 0 && v.getUint32(p, true) !== 0x06054b50) p--; if (p < 0) throw new Error("File ini rusak atau bukan PPTX/DOCX.");
    const n = v.getUint16(p + 10, true), isi = new Map(); let q = v.getUint32(p + 16, true);
    for (let i = 0; i < n && v.getUint32(q, true) === 0x02014b50; i++) { const a = v.getUint16(q + 28, true), b = v.getUint16(q + 30, true), c = v.getUint16(q + 32, true); isi.set(new TextDecoder().decode(u.subarray(q + 46, q + 46 + a)), { cara: v.getUint16(q + 10, true), besar: v.getUint32(q + 20, true), asli: v.getUint32(q + 24, true), di: v.getUint32(q + 42, true) }); q += 46 + a + b + c; }
    const baca = async (nama) => { const x = isi.get(nama); if (!x) return ""; if (x.asli > 3e7) throw new Error("Isi file terlalu besar."); const m = x.di + 30 + v.getUint16(x.di + 26, true) + v.getUint16(x.di + 28, true), d = u.subarray(m, m + x.besar); return x.cara === 0 ? new TextDecoder().decode(d) : new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text(); };
    return { nama: [...isi.keys()], baca };
  }
  const lepas = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, "&");
  const paragraf = (xml, w) => xml.split(new RegExp("</" + w + ":p>")).map((x) => [...x.matchAll(new RegExp("<" + w + ":t(?: [^>]*)?>([^<]*)</" + w + ":t>", "g"))].map((m) => lepas(m[1])).join("")).map((x) => x.trim()).filter(Boolean).join("\n");
  async function tulisan(file, tipe) {
    if (tipe === "text/plain") return (await file.text()).trim(); const z = await buka(await file.arrayBuffer());
    if (tipe === DOCX) return paragraf(await z.baca("word/document.xml"), "w");
    const s = z.nama.filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => a.match(/\d+/) - b.match(/\d+/)), o = []; for (let i = 0; i < s.length; i++) { const t = paragraf(await z.baca(s[i]), "a"); if (t) o.push("Slide " + (i + 1) + "\n" + t); } return o.join("\n\n");
  }
  /** Tipe file. Sebagian HP tidak mengisi tipe, jadi dilihat juga dari akhiran nama. */
  function tipe(file) { const a = (/\.([a-z0-9]+)$/i.exec(file.name) || [])[1]; return { pdf: "application/pdf", pptx: PPTX, docx: DOCX, txt: "text/plain" }[String(a).toLowerCase()] || (/^image\//.test(file.type) ? "image/jpeg" : /^(application\/pdf|text\/plain)$/.test(file.type) || [PPTX, DOCX].includes(file.type) ? file.type : ""); }
  root.TarbiyaDokumen = { tulisan, tipe, berupaTulisan: (t) => [PPTX, DOCX, "text/plain"].includes(t) };
})(typeof window === "undefined" ? globalThis : window);
