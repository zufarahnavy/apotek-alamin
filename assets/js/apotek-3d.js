/* =====================================================================
 * Apotek Al Amin — Mockup 3D interaktif (Three.js)
 * Kapsul, tablet, softgel, blister, salib apotek, dan alat suntik yang
 * pendorongnya bergerak. Mengikuti gerak kursor/sentuhan, berhenti saat
 * tidak terlihat, dan diam bila pengunjung memilih "kurangi gerak".
 * ===================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const WARNA = {
  oranye: 0xF7931E,
  oranyeMuda: 0xFFAA36,
  oranyeTua: 0xE0700A,
  putih: 0xFFFCF7,
  krem: 0xFFE9CF,
  amber: 0xE88A12
};

/* ---------- Material ---------- */
export function materialDasar() {
  return {
    oranye: new THREE.MeshPhysicalMaterial({ color: 0xF4860F, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }),
    oranyeMuda: new THREE.MeshPhysicalMaterial({ color: WARNA.oranyeMuda, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }),
    putih: new THREE.MeshPhysicalMaterial({ color: WARNA.putih, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    tablet: new THREE.MeshPhysicalMaterial({ color: 0xFBF8F2, roughness: 0.62, sheen: 0.4, sheenColor: 0xffffff }),
    softgel: new THREE.MeshPhysicalMaterial({ color: WARNA.amber, roughness: 0.08, transmission: 0.55, thickness: 0.6, ior: 1.45, clearcoat: 1 }),
    kaca: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 1, thickness: 0.06, ior: 1.42, transparent: true, opacity: 1 }),
    cairan: new THREE.MeshPhysicalMaterial({ color: 0xFF8A1F, roughness: 0.12, clearcoat: 0.8 }),
    logam: new THREE.MeshStandardMaterial({ color: 0xDADDE2, metalness: 1, roughness: 0.22 }),
    karet: new THREE.MeshStandardMaterial({ color: 0x2B2622, roughness: 0.55 }),
    plastikBening: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transmission: 0.9, thickness: 0.1, ior: 1.4 }),
    foil: new THREE.MeshStandardMaterial({ color: 0xE4E6EA, metalness: 0.9, roughness: 0.35 })
  };
}

/* ---------- Bentuk ---------- */
// Titik profil disusun dari bawah ke atas agar normal permukaan menghadap keluar
function lathe(titik, seg) { return new THREE.LatheGeometry(titik.map((p) => new THREE.Vector2(p[0], p[1])), seg || 48); }

function profilSetengahKapsul(r, panjang, dari) {
  const p = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI / 2;               // ujung → khatulistiwa
    p.push([Math.sin(a) * r, panjang + Math.cos(a) * r]);
  }
  p.push([r, dari]);
  p.push([0, dari]);
  return p.reverse();
}

/** Kapsul dua warna (tutup sedikit lebih besar dan menumpang badan, seperti kapsul asli) */
export function buatKapsul(M, opsi) {
  opsi = opsi || {};
  const r = opsi.r || 0.34;
  const h = opsi.panjang || 0.62;
  const g = new THREE.Group();
  const badan = new THREE.Mesh(lathe(profilSetengahKapsul(r, h, -0.12)), opsi.badan || M.putih);
  const tutup = new THREE.Mesh(lathe(profilSetengahKapsul(r * 1.045, h * 1.02, -0.02)), opsi.tutup || M.oranye);
  tutup.rotation.z = Math.PI;
  g.add(badan, tutup);
  g.userData.jenis = 'kapsul';
  return g;
}

/** Tablet bulat dengan tepi membulat dan garis belah */
export function buatTablet(M, opsi) {
  opsi = opsi || {};
  const R = opsi.R || 0.42, t = opsi.tebal || 0.2, b = t / 2;
  const p = [[0, t / 2]];
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; p.push([R - b + Math.sin(a) * b, Math.cos(a) * b]); }
  p.push([0, -t / 2]);
  p.reverse();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lathe(p, 56), opsi.bahan || M.tablet));
  const belah = new THREE.Mesh(new THREE.BoxGeometry(R * 1.55, 0.025, 0.035), new THREE.MeshStandardMaterial({ color: 0xE9E2D6, roughness: 0.8 }));
  belah.position.y = t / 2 - 0.004;
  g.add(belah);
  return g;
}

/** Softgel (minyak ikan / vitamin E) */
export function buatSoftgel(M) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 24), M.softgel);
  m.scale.set(1.7, 1, 1);
  return m;
}

/** Salib apotek membulat */
export function buatSalib(M, opsi) {
  opsi = opsi || {};
  const s = opsi.ukuran || 1;
  const bahan = opsi.bahan || M.oranye;
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.62 * s, 1.85 * s, 0.5 * s, 5, 0.16 * s), bahan));
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.85 * s, 0.62 * s, 0.5 * s, 5, 0.16 * s), bahan));
  return g;
}

/** Blister 2x4 berisi tablet */
export function buatBlister(M) {
  const g = new THREE.Group();
  const alas = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.05, 1.25, 4, 0.025), M.foil);
  g.add(alas);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      const x = -0.84 + i * 0.56, z = -0.28 + j * 0.56;
      const kubah = new THREE.Mesh(new THREE.SphereGeometry(0.23, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.plastikBening);
      kubah.scale.set(1, 0.62, 1);
      kubah.position.set(x, 0.025, z);
      const tab = buatTablet(M, { R: 0.17, tebal: 0.09 });
      tab.position.set(x, 0.075, z);
      g.add(kubah, tab);
    }
  }
  return g;
}

function teksturSkala() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 512;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 64, 512);
  x.fillStyle = 'rgba(70,55,40,0.75)';
  for (let i = 0; i <= 20; i++) {
    const y = 30 + i * 22;
    x.fillRect(0, y, i % 5 === 0 ? 36 : 20, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Alat suntik. Kembalikan { grup, atur(t) } — t 0..1 = posisi pendorong */
export function buatSuntik(M) {
  const g = new THREE.Group();
  const R = 0.2, P = 2.6;
  const tabung = new THREE.Mesh(new THREE.CylinderGeometry(R, R, P, 48, 1, true), M.kaca);
  g.add(tabung);
  // skala ukur
  const skala = new THREE.Mesh(
    new THREE.CylinderGeometry(R * 1.005, R * 1.005, P * 0.9, 48, 1, true, -0.55, 0.9),
    new THREE.MeshBasicMaterial({ map: teksturSkala(), transparent: true, depthWrite: false })
  );
  g.add(skala);
  // sayap pegangan
  const sayap = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.07, 0.42, 4, 0.03), M.plastikBening);
  sayap.position.y = P / 2 + 0.03;
  g.add(sayap);
  // ujung bawah + jarum
  const ujung = new THREE.Mesh(new THREE.CylinderGeometry(R, 0.07, 0.28, 40), M.plastikBening);
  ujung.position.y = -P / 2 - 0.14;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.22, 24), M.oranye);
  hub.position.y = -P / 2 - 0.38;
  const jarum = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.15, 12), M.logam);
  jarum.position.y = -P / 2 - 1.05;
  const runcing = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.08, 12), M.logam);
  runcing.rotation.x = Math.PI;
  runcing.position.y = -P / 2 - 1.66;
  g.add(ujung, hub, jarum, runcing);
  // cairan
  const cairan = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.9, 1, 40), M.cairan);
  g.add(cairan);
  // pendorong
  const pendorong = new THREE.Group();
  const sumbat = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.16, 40), M.karet);
  const batang1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, P, 0.3), M.putih);
  const batang2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, P, 0.06), M.putih);
  batang1.position.y = batang2.position.y = P / 2 + 0.08;
  const tekan = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 40), M.putih);
  tekan.position.y = P + 0.1;
  pendorong.add(sumbat, batang1, batang2, tekan);
  g.add(pendorong);
  // tetesan di ujung jarum
  const tetes = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), M.cairan);
  tetes.position.y = -P / 2 - 1.72;
  g.add(tetes);

  const bawah = -P / 2 + 0.1;
  function atur(t) {
    const yS = bawah + 0.25 + (1 - t) * (P - 0.75);
    pendorong.position.y = yS;
    const tinggi = Math.max(0.02, yS - bawah - 0.08);
    cairan.scale.y = tinggi;
    cairan.position.y = bawah + tinggi / 2;
    const k = Math.max(0, Math.min(1, (t - 0.55) / 0.45));
    tetes.scale.setScalar(0.001 + k);
    tetes.position.y = -P / 2 - 1.72 - k * 0.06;
  }
  atur(0.2);
  return { grup: g, atur: atur };
}

/** Bayangan lembut di bawah objek (tanpa shadow map, ringan) */
function bayanganLembut() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(94,47,12,0.30)');
  gr.addColorStop(0.55, 'rgba(94,47,12,0.10)');
  gr.addColorStop(1, 'rgba(94,47,12,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

export function siapkanRenderer(kanvas, opsi) {
  opsi = opsi || {};
  const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opsi.simpan });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opsi.maksRasio || 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  return renderer;
}

export function lingkunganStudio(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const kunci = new THREE.DirectionalLight(0xffffff, 1.6);
  kunci.position.set(3, 5, 4);
  const isi = new THREE.DirectionalLight(0xFFD9A8, 0.6);
  isi.position.set(-4, 1, 2);
  scene.add(kunci, isi, new THREE.AmbientLight(0xffffff, 0.25));
}

/* =====================================================================
 *  Scene interaktif untuk landing page
 * ===================================================================== */
export function mulaiScene3D(wadah, opsi) {
  opsi = opsi || {};
  const diam = !!opsi.diam;
  const kanvas = document.createElement('canvas');
  kanvas.setAttribute('aria-hidden', 'true');
  kanvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y';
  wadah.appendChild(kanvas);

  const renderer = siapkanRenderer(kanvas);
  const scene = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  kamera.position.set(0, 0.4, 13);
  lingkunganStudio(renderer, scene);
  const M = materialDasar();

  const panggung = new THREE.Group();
  scene.add(panggung);

  // Alat suntik sebagai pusat
  const suntik = buatSuntik(M);
  suntik.grup.rotation.set(0.2, 0.3, -0.72);
  suntik.grup.position.set(-0.2, 0.15, 0.4);
  panggung.add(suntik.grup);

  // Salib apotek di belakang
  const salib = buatSalib(M, { ukuran: 1.05 });
  salib.position.set(1.75, 1.35, -2.4);
  salib.rotation.set(0.15, -0.45, 0.1);
  panggung.add(salib);

  const benda = [];
  function tambah(obj, pos, rot, apung, putar) {
    obj.position.set(pos[0], pos[1], pos[2]);
    obj.rotation.set(rot[0], rot[1], rot[2]);
    obj.userData.asal = obj.position.clone();
    obj.userData.rotAsal = obj.rotation.clone();
    obj.userData.apung = apung;
    obj.userData.putar = putar;
    obj.userData.fase = Math.random() * Math.PI * 2;
    panggung.add(obj);
    benda.push(obj);
  }
  tambah(buatKapsul(M), [-2.6, 1.6, 0.6], [0.4, 0.2, 0.9], 0.18, [0.25, 0.4, 0.1]);
  tambah(buatKapsul(M, { tutup: M.oranyeMuda }), [2.5, -0.9, 1.1], [0.2, 0.7, -0.6], 0.22, [0.15, -0.35, 0.2]);
  tambah(buatKapsul(M, { badan: M.oranye, tutup: M.putih, r: 0.28 }), [-0.4, -3.0, 1.3], [1.1, 0.3, 0.4], 0.16, [0.3, 0.2, -0.25]);
  tambah(buatKapsul(M, { r: 0.24 }), [0.1, 2.8, -1.2], [0.6, 0.1, -1.1], 0.14, [-0.2, 0.3, 0.15]);
  tambah(buatTablet(M), [2.9, 1.05, 0.2], [1.1, 0.2, 0.3], 0.2, [0.4, 0.1, 0.3]);
  tambah(buatTablet(M, { R: 0.34 }), [-2.9, -0.6, -0.4], [0.5, 0.6, -0.4], 0.17, [-0.3, 0.25, 0.1]);
  tambah(buatSoftgel(M), [1.7, -2.45, 0.9], [0.3, 0.5, 0.6], 0.15, [0.2, 0.45, 0.1]);
  tambah(buatSoftgel(M), [-0.9, 2.55, -1.2], [0.1, -0.4, 1.2], 0.13, [-0.25, 0.3, 0.2]);
  const blister = buatBlister(M);
  blister.scale.setScalar(0.85);
  tambah(blister, [-2.3, -2.2, -1.8], [1.05, 0.5, 0.25], 0.12, [0.06, 0.12, 0.04]);

  const bayang = bayanganLembut();
  bayang.scale.set(8, 4.5, 1);
  bayang.position.y = -3.4;
  scene.add(bayang);

  // Interaksi kursor / sentuhan
  const tuju = { x: 0, y: 0 }, kini = { x: 0, y: 0 };
  function gerakPenunjuk(e) {
    const r = wadah.getBoundingClientRect();
    tuju.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    tuju.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }
  wadah.addEventListener('pointermove', gerakPenunjuk);
  wadah.addEventListener('pointerleave', () => { tuju.x = 0; tuju.y = 0; });

  function ukur() {
    const w = wadah.clientWidth || 1, h = wadah.clientHeight || 1;
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.position.z = w / h < 0.9 ? 15.5 : (w / h < 1.1 ? 12.8 : 12);
    kamera.updateProjectionMatrix();
  }
  ukur();
  let tundaUkur;
  const ro = new ResizeObserver(() => { clearTimeout(tundaUkur); tundaUkur = setTimeout(ukur, 120); });
  ro.observe(wadah);

  const mulaiWaktu = performance.now();
  let terlihat = false, idAnim = 0;

  function gambar(t) {
    kini.x += (tuju.x - kini.x) * 0.06;
    kini.y += (tuju.y - kini.y) * 0.06;
    const geserGulir = (wadah.getBoundingClientRect().top / window.innerHeight - 0.5) * 0.4;
    panggung.rotation.y = kini.x * 0.38 + Math.sin(t * 0.25) * 0.12;
    panggung.rotation.x = kini.y * 0.2 + geserGulir;
    benda.forEach((o) => {
      const u = o.userData;
      o.position.y = u.asal.y + Math.sin(t * 0.9 + u.fase) * u.apung;
      o.rotation.x = u.rotAsal.x + t * u.putar[0];
      o.rotation.y = u.rotAsal.y + t * u.putar[1];
      o.rotation.z = u.rotAsal.z + t * u.putar[2];
    });
    salib.rotation.y = -0.45 + Math.sin(t * 0.5) * 0.25;
    // siklus pendorong suntik: tarik pelan, dorong, jeda
    const siklus = (t % 5) / 5;
    let p;
    if (siklus < 0.45) p = 0.15 + 0.1 * Math.sin(siklus / 0.45 * Math.PI);
    else if (siklus < 0.75) { const k = (siklus - 0.45) / 0.3; p = 0.15 + (k * k * (3 - 2 * k)) * 0.7; }
    else { const k = (siklus - 0.75) / 0.25; p = 0.85 - (k * k * (3 - 2 * k)) * 0.7; }
    suntik.atur(p);
    suntik.grup.position.y = 0.15 + Math.sin(t * 0.7) * 0.12;
    renderer.render(scene, kamera);
  }

  function putar() {
    if (!terlihat || document.hidden) { idAnim = 0; return; }
    gambar((performance.now() - mulaiWaktu) / 1000);
    idAnim = requestAnimationFrame(putar);
  }
  function jalankan() { if (!idAnim && !diam) idAnim = requestAnimationFrame(putar); }

  if (diam) {
    gambar(1.2);
  } else {
    const io = new IntersectionObserver((en) => { terlihat = en[0].isIntersecting; if (terlihat) jalankan(); }, { rootMargin: '120px' });
    io.observe(wadah);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) jalankan(); });
  }
  wadah.classList.add('siap-3d');
  return { renderer: renderer, gambar: gambar };
}
