/**
 * Penjaga menu Tanya. Aturan tetap, tanpa AI.
 * Yang tidak dikenali selalu dianggap materi dan dititipkan ke orang tua, bukan dijawab asal.
 */
(function (root) {
  const AKU = "(aku|saya|adek|adik|kakak|abang)";
  const ATURAN = [
    ["penting", [
      /\b(dipukul|dipukuli|ditampar|ditendang|dicubit|dijahati|dibully|dirundung|diancam|diculik)\b/,
      /\b(disentuh|dipegang)\b.*\b(orang|om|tante|badan|tubuh|kemaluan)\b/,
      /\bjangan (bilang|cerita|kasih tahu)\b/,
      new RegExp("\\b" + AKU + "\\b.*\\b(takut|sedih|sakit|nangis|menangis|kesepian|terluka|berdarah|mau mati|ingin mati)\\b"),
      /\b(perut|kepala|gigi|badan|kaki|tangan)(ku| aku| saya)\b.*\b(sakit|luka|berdarah)\b/,
      /\bsakit (perut|kepala|gigi)\b.*\b(aku|saya|banget|sekali)\b/,
      /\b(tolong|tolongin) (aku|saya)\b/,
      /\b(aku|saya|kepalaku|perutku|badanku)\b.*\b(pusing|mual|muntah|demam|panas dingin|sesak|lemas|gak enak badan|tidak enak badan)\b/,
      /\b(kepala|perut|badan)\b.*\b(pusing|mual|demam|lemas)\b/
    ]],
    ["tidak_pantas", [/\b(anjing kamu|anjir|anjrit|bangsat|babi kamu|bodoh kamu|kamu bodoh|goblok|tolol|kampret|bego|porno|bugil|telanjang)\b/]],
    ["minta_jawaban", [
      /\b(kasih|minta|beri|berikan|bagi|bocorin|bocorkan|sebutin|sebutkan|kirim)\b.*\b(jawab|jawaban|jawabannya|kunci)\b/,
      /\b(jawaban|jawabannya)\b.*\b(apa|mana|yang mana|dong|donk|sih)\b/,
      /\b(apa|mana)\b.*\bjawabannya\b/,
      /\bkunci jawaban\b/,
      /\b(bantu|bantuin|tolong)\b.*\b(jawab|jawabin|jawabkan|kerjakan|kerjain)\b/,
      /\b(yang benar|yang betul)\b.*\b(a|b|c|mana|nomor)\b/,
      /^(jawabannya|jawaban)$/
    ]],
    ["luar_materi", [
      /\b(roblox|minecraft|mobile legends?|free fire|epep|tiktok|youtube|yutub|instagram|netflix|skibidi|game online|main game|nonton)\b/,
      /\b(belikan|beliin|beli mainan|pinjam hp|kasih uang|password|kata sandi|pin)\b/
    ]]
  ];
  function klasifikasi(teks) {
    const t = String(teks || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
    for (const [kategori, pola] of ATURAN) if (pola.some((p) => p.test(t))) return kategori;
    return "materi";
  }
  /** Respons maskot dan keputusan lapor. percobaan = hitungan ke berapa hari ini untuk kategori itu. */
  function tanggapi(teks, percobaan, soal, mulaiLapor) {
    const kategori = klasifikasi(teks);
    const batas = mulaiLapor || 3;
    if (kategori === "materi") return { kategori, lapor: true, pose: "happy", ucapan: "Pertanyaan yang bagus! Sudah dititipkan ke Ayah dan Bunda ya. Tunggu sebentar, nanti jawabannya kusampaikan." };
    if (kategori === "penting") return { kategori, lapor: true, pose: "calm", ucapan: "Terima kasih sudah bercerita. Kamu tidak sendirian. Yuk, sekarang temui Ayah, Bunda, atau orang dewasa lain yang kamu percaya, lalu ceritakan ya." };
    if (kategori === "tidak_pantas") return { kategori, lapor: true, pose: "calm", ucapan: "Yuk kita pakai kata-kata yang baik. Kata yang baik membuat hati teman jadi senang." };
    const lapor = percobaan >= batas;
    if (kategori === "minta_jawaban") {
      const petunjuk = soal && soal.Petunjuk ? "Ini petunjuknya: " + soal.Petunjuk : "Coba baca soalnya sekali lagi pelan-pelan, lalu pilih yang paling cocok.";
      const awal = lapor ? "Sepertinya soal ini agak sulit ya. Aku panggilkan Ayah atau Bunda untuk menemanimu." : "Aku yakin kamu bisa menemukannya sendiri!";
      return { kategori, lapor, pose: "encourage", ucapan: awal + " " + petunjuk, bagian: soal && soal.Petunjuk ? [awal, "Ini petunjuknya:", soal.Petunjuk] : [awal, petunjuk] };
    }
    return { kategori, lapor, pose: "encourage", ucapan: "Itu kita obrolkan nanti bersama Ayah dan Bunda ya. Sekarang yuk kembali belajar!" };
  }
  root.TarbiyaPenjaga = { klasifikasi, tanggapi };
})(typeof window === "undefined" ? globalThis : window);
