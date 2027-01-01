/**
 * Menghidupkan gambar maskot: bernapas, berkedip, menoleh halus, mengepakkan sayap, dan mulut mengikuti suara.
 * Gambarnya tetap satu. Yang berubah hanya lekukannya, dihitung kartu grafis. Tanpa WebGL, gambar diam tetap tampil.
 */
window.TarbiyaBoneka = (function () {
  const T = window.TARBIYA, N_MATA = 6, N_MULUT = 3, N_PUTAR = 6;
  const VS = "attribute vec2 a; varying vec2 p; void main(){ p = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }";
  const FS = `precision highp float; varying vec2 p; uniform sampler2D g; uniform vec4 mata[${N_MATA}]; uniform float tutup[${N_MATA}]; uniform vec4 mulut[${N_MULUT}]; uniform float buka[${N_MULUT}];
  uniform vec4 daerah[${N_PUTAR}]; uniform vec4 putar[${N_PUTAR}]; uniform vec4 badan;
  float tekan(float d, float a, float s, float b){ return d >= b ? d : d < a*s ? d/s : a + (d-a*s)*(b-a)/(b-a*s); }
  void main(){
    vec2 q = p;
    q.y = badan.x - (badan.x-q.y)/(1.+badan.y); q.x -= badan.z*max(0., badan.x-q.y); q.y -= badan.w;
    for (int i=0;i<${N_PUTAR};i++){ vec4 d=daerah[i], r=putar[i]; if (d.z<=0.) continue; float w = 1.-smoothstep(.55,1.,length((q-d.xy)/d.zw)); if (r.w>0.) w *= smoothstep(0.,r.w,length(q-r.xy)); float t=-r.z*w; vec2 v=q-r.xy; q = r.xy + vec2(v.x*cos(t)-v.y*sin(t), v.x*sin(t)+v.y*cos(t)); }
    float bulu=0.;
    for (int i=0;i<${N_MATA};i++){ vec4 m=mata[i]; if (m.z<=0. || tutup[i]<=0.) continue; float x=(q.x-m.x)/(m.z*1.45); if (abs(x)>=1.) continue; float garis=m.y+m.w*.35, dy=q.y-garis, u=x*1.45; bulu=max(bulu, smoothstep(.6,.95,tutup[i])*(1.-smoothstep(.07,.13,abs(dy/m.w+.30*u*u-.12)*(1.+.5*u*u)))*(1.-smoothstep(1.02,1.16,abs(u))));
      float a=dy<0. ? m.w*1.45 : m.w*.8, b=dy<0. ? m.w*2.05 : m.w*1.5, s=mix(1.,.07,tutup[i]*(1.-smoothstep(.72,1.,abs(x)))); q.y = garis + sign(dy)*tekan(abs(dy),a,s,b); }
    for (int i=0;i<${N_MULUT};i++){ vec4 m=mulut[i]; if (m.z<=0. || buka[i]==1.) continue; float x=(q.x-m.x)/(m.z*1.35); if (abs(x)>=1.) continue; float atas=m.y-m.w*.75, dy=q.y-atas; if (dy<=0.) continue; float s=mix(1.,buka[i],1.-smoothstep(.55,1.,abs(x))); q.y = atas + tekan(dy, m.w*1.9, s, m.w*2.9); }
    gl_FragColor = (q.x<0.||q.y<0.||q.x>1.||q.y>1.) ? vec4(0.) : texture2D(g,q);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.20,.10,.07)*gl_FragColor.a, bulu);
  }`;

  /** Pelukis satu kanvas. Mengembalikan null bila WebGL tidak tersedia. */
  function pelukis(kanvas) {
    const gl = kanvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false }); if (!gl) return null;
    const buat = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, buat(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, buat(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const u = (n) => gl.getUniformLocation(pr, n), U = Object.fromEntries(["mata", "tutup", "mulut", "buka", "daerah", "putar", "badan"].map((n) => [n, u(n)]));
    const rata = (d, n, k) => { const f = new Float32Array(n * k); d.slice(0, n).forEach((x, i) => f.set([].concat(x), i * k)); return f; };
    let hilang = false; kanvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); hilang = true; });
    return {
      hilang: () => hilang,
      gambar: (x) => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x),
      lukis(r) {
        gl.viewport(0, 0, kanvas.width, kanvas.height); gl.uniform4fv(U.mata, rata(r.mata, N_MATA, 4)); gl.uniform1fv(U.tutup, rata(r.tutup, N_MATA, 1)); gl.uniform4fv(U.mulut, rata(r.mulut, N_MULUT, 4)); gl.uniform1fv(U.buka, rata(r.buka, N_MULUT, 1));
        gl.uniform4fv(U.daerah, rata(r.putar.map((x) => x.d), N_PUTAR, 4)); gl.uniform4fv(U.putar, rata(r.putar.map((x) => [x.p[0], x.p[1], x.s, x.j || 0]), N_PUTAR, 4)); gl.uniform4fv(U.badan, r.badan || [1, 0, 0, 0]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
  }

  /* Letak wajah tiap pose, dalam pecahan lebar gambar: mata [x,y,½lebar,½tinggi], mulut, kepala, leher, sayap [daerah, pangkal, arah], tangan. */
  const q = (x, y, a, b) => [x / 515.2, y / 515.2, a / 515.2, b / 515.2], t2 = (x, y) => [x / 515.2, y / 515.2];
  const RANGKA = {
    qais_idle: { mata: [q(253, 125, 13, 14), q(311, 121, 13, 14)], mulut: q(283, 159, 20, 9), kepala: q(272, 95, 110, 115), leher: t2(272, 188), tangan: [[q(165, 190, 46, 52), t2(190, 248)]] },
    qais_talk: { mata: [q(210, 126, 13, 14), q(266, 123, 13, 14)], mulut: q(240, 161, 20, 10), kepala: q(226, 95, 110, 118), leher: t2(240, 190), tangan: [[q(350, 170, 34, 55), t2(345, 232)]] },
    qais_happy: { mata: [], mulut: q(271, 174, 25, 14), kepala: q(250, 100, 115, 130), leher: t2(265, 208), tangan: [[q(115, 150, 50, 60), t2(170, 215)], [q(390, 135, 50, 55), t2(335, 210)]], lompat: 1 },
    qais_encourage: { mata: [q(233, 127, 13, 14), q(293, 128, 13, 14)], mulut: q(262, 163, 20, 10), kepala: q(275, 98, 110, 118), leher: t2(270, 192), tangan: [[q(146, 205, 40, 50), t2(175, 255)]] },
    qais_calm: { mata: [], kepala: q(255, 120, 125, 140), leher: t2(255, 228), tenang: 1 },
    lala_idle: { mata: [q(228, 117, 14, 15), q(284, 121, 14, 15)], mulut: q(253, 156, 18, 8), kepala: q(270, 95, 115, 130), leher: t2(270, 200), tangan: [[q(142, 212, 42, 45), t2(185, 255)]] },
    lala_talk: { mata: [q(223, 124, 14, 15), q(277, 123, 14, 15)], mulut: q(250, 160, 17, 8), kepala: q(225, 95, 115, 130), leher: t2(235, 205), tangan: [] },
    lala_happy: { mata: [], mulut: q(247, 158, 21, 13), kepala: q(260, 95, 115, 130), leher: t2(262, 200), tangan: [[q(110, 145, 52, 52), t2(165, 195)], [q(412, 145, 52, 52), t2(350, 195)]], lompat: 1 },
    lala_encourage: { mata: [q(196, 121, 14, 15), q(253, 123, 14, 15)], kepala: q(240, 95, 115, 130), leher: t2(245, 205), tangan: [[q(345, 295, 40, 40), t2(305, 265)]], bicara: "idle" },
    lala_calm: { mata: [], kepala: q(255, 110, 120, 140), leher: t2(265, 225), tenang: 1, bicara: "idle" },
    mimi_idle: { mata: [q(263, 194, 26, 31), q(357, 182, 22, 30)], mulut: q(317, 234, 25, 14), kepala: q(295, 165, 150, 165), leher: t2(298, 278), sayap: [[q(135, 250, 88, 105), t2(222, 268), 1]], tangan: [[q(425, 250, 40, 40), t2(385, 285)]], terbang: 1 },
    mimi_talk: { mata: [q(211, 195, 26, 29), q(305, 190, 25, 28)], mulut: q(261, 238, 23, 13), kepala: q(243, 165, 145, 165), leher: t2(255, 280), sayap: [[q(92, 245, 88, 100), t2(178, 275), 1]], tangan: [], terbang: 1 },
    mimi_happy: { mata: [], mulut: q(264, 219, 34, 18), kepala: q(260, 160, 150, 165), leher: t2(262, 275), sayap: [[q(120, 250, 75, 95), t2(190, 265), 1], [q(398, 250, 75, 95), t2(330, 265), -1]], tangan: [], terbang: 1, lompat: 1 },
    mimi_encourage: { mata: [q(164, 193, 25, 30)], mulut: q(212, 245, 23, 14), kepala: q(230, 165, 145, 165), leher: t2(232, 282), sayap: [[q(375, 240, 95, 110), t2(292, 270), -1]], tangan: [[q(108, 290, 36, 42), t2(140, 325)]], terbang: 1 },
    mimi_sleep: { mata: [], sayap: [[q(385, 190, 90, 90), t2(330, 265), -0.25]], tangan: [], tenang: 1 }
  };
  /** Kedipan acak setiap 2 sampai 6 detik, kadang dua kali. */
  function pengedip() { let mulai = 1.2 + Math.random() * 2; return (t) => { const d = t - mulai; if (d > 0.24) mulai = t + (Math.random() < 0.18 ? 0.12 : 2 + Math.random() * 4); return d < 0 || d > 0.24 ? 0 : d < 0.08 ? d / 0.08 : d < 0.12 ? 1 : 1 - (d - 0.12) / 0.12; }; }
  const bukaMulut = (k, lebah) => k < 0 ? 1 : (lebah ? 0.66 : 0.42) + Math.min(1, k) * (lebah ? 0.74 : 1); // -1 berarti sedang tidak bicara

  const diam = () => matchMedia("(prefers-reduced-motion: reduce)").matches, daftar = [];
  /** Menutupi sebuah <img> dengan kanvas hidup. Mengganti src gambar otomatis mengganti pose. */
  function hidupkan(img, keras) {
    if (diam()) return; const k = document.createElement("canvas"); k.width = k.height = 640; k.className = "boneka"; k.setAttribute("aria-hidden", "true");
    const l = pelukis(k); if (!l) return; img.after(k); const kedip = pengedip(); let asal = "", rangka = null, halus = -1, siap = false, t0 = 0;
    const muat = () => {
      asal = img.getAttribute("src"); const nama = (asal.match(/([a-z]+_[a-z]+)\.webp/) || [])[1], g = new Image(), ini = asal;
      g.onload = () => { if (ini !== asal) return; l.gambar(g); rangka = RANGKA[nama] || null; siap = Boolean(rangka); t0 = performance.now() / 1000; img.style.opacity = siap ? 0 : 1; k.hidden = !siap; k.dataset.pose = nama; }; g.src = asal;
    };
    daftar.push((t) => {
      if (!img.offsetWidth) return; if (l.hilang()) { img.style.opacity = 1; k.hidden = true; return; }
      if (img.getAttribute("src") !== asal) muat(); if (!siap) return;
      const r = rangka, n = keras ? keras(k.dataset.pose.split("_")[0]) : -1; halus = n < 0 ? (halus > 0.05 ? halus * 0.7 : -1) : Math.max(0, halus) * 0.45 + n * 0.55;
      const lem = r.tenang ? 0.45 : 1, bicara = Math.max(0, halus), nafas = Math.sin(t * (r.tenang ? 1.5 : 2.1)), s = [], lonjak = r.lompat ? Math.abs(Math.sin(t * 4.2)) * Math.max(0.25, 1 - (t - t0) / 6) : 0;
      if (r.kepala) s.push({ d: r.kepala, p: r.leher, s: lem * (0.022 * Math.sin(t * 0.9) + 0.012 * Math.sin(t * 2.3) + bicara * 0.035 * Math.sin(t * 6.1)) });
      (r.sayap || []).forEach(([d, p, a]) => s.push({ d, p, j: 0.12, s: a * (r.tenang ? 0.25 * nafas : 0.16 * Math.sin(t * 34)) }));
      (r.tangan || []).forEach(([d, p], i) => s.push({ d, p, j: 0.08, s: (0.05 + bicara * 0.07) * Math.sin(t * (2.6 + i * 0.4) + i * 2) + (r.lompat ? 0.08 * Math.sin(t * 8 + i * 3) : 0) }));
      const tt = kedip(t), dy = (r.terbang ? 0.012 * Math.sin(t * 2.6) : 0) - lonjak * 0.028;
      k.style.left = img.offsetLeft + "px"; k.style.top = img.offsetTop + "px"; k.style.width = img.offsetWidth + "px"; k.style.height = img.offsetHeight + "px";
      l.lukis({ mata: r.mata, tutup: r.mata.map(() => tt), mulut: r.mulut ? [r.mulut] : [], buka: [bukaMulut(halus, r.terbang)], putar: s, badan: [0.955, 0.007 * nafas + lonjak * 0.01, (r.terbang ? 0.012 : 0.006) * lem * Math.sin(t * 1.1), dy] });
    });
  }
  let akhir = 0; function putaran(ms) { requestAnimationFrame(putaran); if (document.hidden || ms - akhir < 24) return; akhir = ms; daftar.forEach((f) => f(ms / 1000)); } requestAnimationFrame(putaran);
  const poseBicara = (m, pose) => { const r = RANGKA[m + "_" + pose]; return (r && r.bicara) || pose; };
  return { hidupkan, pelukis, pengedip, bukaMulut, poseBicara };
})();
