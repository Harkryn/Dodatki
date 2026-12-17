// ==UserScript==
// @name         Margonem – Aury postaci
// @namespace    https://github.com/Harkryn/Dodatki
// @version      2.8.1
// @description  Kosmetyczne aury pixel-art wokół Twojej postaci w nowym interfejsie (NI): 17 aur (magia, ogień, lód, żywioły) i ślad cienia. Ustawienia we wspólnym oknie „Dodatki” (przycisk-widżet na pasku gry). Tylko po stronie klienta – niczego nie zmienia w logice gry.
// @author       Harkryn
// @match        https://*.margonem.pl/*
// @match        https://*.margonem.com/*
// @run-at       document-idle
// @grant        none
// @require      https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-centrum/centrum-dodatkow.js?v=3
// @downloadURL  https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-aury/margonem-aury.user.js
// @updateURL    https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-aury/margonem-aury.user.js
// ==/UserScript==

/*
 * JAK TO DZIAŁA (sprawdzone w kodzie gry, main.min.js, grudzień 2026)
 *
 * Silnik NI ma własną pętlę (requestAnimationFrame z limitem FPS). W każdej klatce:
 *   renderer.clearAllObjectToDraw() → A(dt): update wszystkiego, potem renderer.add(map, hero, npc, ...)
 *   → API.callEvent(Engine.apiData.CALL_DRAW_ADD_TO_RENDERER) → j(): ctx.scale(zoom) + renderer.draw(ctx)
 * renderer.draw sortuje obiekty po getOrder() (bohater: ry + 0.5) i woła obj.draw(ctx) na canvasie #GAME_CANVAS.
 *
 * Dodatek podpina się pod oficjalne zdarzenie dla dodatków (API.addCallbackToEvent) i w nim dokłada do renderera
 * dwa własne obiekty: jeden z order tuż PRZED bohaterem (pierścień, obrys, dym), drugi tuż ZA nim (iskry, chmurka,
 * piorun, przednia połowa wznoszących się pierścieni). Rysujemy na tym samym ctx, z tym samym zoomem i kamerą co
 * gra. Niczego nie nadpisujemy w grze (tylko gdyby API zniknęło: zapasowo owijamy Engine.hero.getDrawableList).
 *
 * STYL: pixel-art jak grafiki gry. Wszystko jest rysowane w siatce pikseli gry (1 jednostka = 1 piksel mapy),
 * bez rozmycia: półprzezroczystość to dithering (szachownica), obrys to warstwy liczone z mapy odległości
 * od sylwetki (rdzeń 1 px → kolor → gładko zanikająca, ostra pikselowo poświata).
 */

(function () {
  'use strict';

  const W = window;
  if (W.__mgaAury) return;                    // druga kopia skryptu – nic nie rób
  const VERSION = '2.8.1';
  const LOG = '[Aury]';
  const STORE_KEY = 'mga-settings-v1';
  const TAU = Math.PI * 2;

  /* =====================================================================
   * 1. USTAWIENIA (localStorage)
   * ===================================================================== */
  const DEFAULTS = {
    enabled: true,         // włącznik dodatku (okno „Dodatki”)
    aura: 'arcane',        // id aury
    intensity: 1,          // 0.2 – 1
    particles: true,
    ring: true,
    trail: false
  };

  function loadSettings() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { s = {}; }
    if (s.aura === 'off') { s.enabled = false; s.aura = DEFAULTS.aura; }   // dawne „wyłączone” → włącznik
    ['panelOpen', 'panelHidden', 'panelX', 'panelY'].forEach((k) => delete s[k]);   // stary własny panel
    return Object.assign({}, DEFAULTS, s);
  }
  const S = loadSettings();

  // Ustawienia per postać: { "świat:idPostaci": { enabled, aura, intensity, particles, ring, trail, nick } }.
  // Postać bez własnego wpisu używa wspólnych ustawień (STORE_KEY).
  const CHAR_KEY = 'mga-char-v1';
  const FIELDS_S = Object.keys(DEFAULTS);
  const Char = { key: null, nick: '', own: false };
  function loadChars() {
    try { return JSON.parse(localStorage.getItem(CHAR_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveChars(m) { try { localStorage.setItem(CHAR_KEY, JSON.stringify(m)); } catch (e) { /* tryb prywatny */ } }
  const pickS = (src) => { const o = {}; for (const k of FIELDS_S) if (src[k] !== undefined) o[k] = src[k]; return o; };

  function writeNow() {
    try {
      if (Char.own && Char.key) {
        const m = loadChars();
        m[Char.key] = Object.assign(pickS(S), { nick: Char.nick });
        saveChars(m);
      } else localStorage.setItem(STORE_KEY, JSON.stringify(pickS(S)));
    } catch (e) { /* tryb prywatny itp. */ }
  }
  let saveTimer = 0;
  function saveSettings() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(writeNow, 150);
  }

  /** Rozpoznaje zalogowaną postać (raz, gdy gra ją wczyta) i wczytuje jej zapisaną aurę. */
  function detectChar() {
    if (Char.key) return true;
    const E = W.Engine, d = E && E.hero && E.hero.d;
    if (!d || d.id == null) return false;
    Char.key = location.hostname.split('.')[0] + ':' + d.id;
    Char.nick = String(d.nick || '');
    const own = loadChars()[Char.key];
    if (own) {
      Char.own = true;
      Object.assign(S, DEFAULTS, pickS(own));
      Particles.clear();                                     // wołane dopiero po starcie (boot / okno ustawień)
    }
    return true;
  }

  /** Włącza/wyłącza osobny zapis dla bieżącej postaci. */
  function setCharOwn(on) {
    if (!detectChar()) return;
    clearTimeout(saveTimer);
    if (on) { Char.own = true; writeNow(); return; }        // kopia obecnych ustawień jako profil postaci
    const m = loadChars(); delete m[Char.key]; saveChars(m);
    Char.own = false;
    Object.assign(S, loadSettings());                        // powrót do wspólnych ustawień
    Particles.clear();
  }

  /* =====================================================================
   * 2. NARZĘDZIA: losowość, szum, kolory, prymitywy pikselowe
   * ===================================================================== */
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function hash2(x, y) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  /** Gładki szum wartości 2D (0..1). */
  function noise2(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const rgba = (hex, a = 255) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), a];
  function hslRgb(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
  }
  /** Tablica 360 kolorów RGBA (po jednym na stopień odcienia) – do obrysu tęczy. */
  function hueTable(s, l, a) {
    const t = [];
    for (let h = 0; h < 360; h++) { const c = hslRgb(h, s, l); c.push(a); t.push(c); }
    return t;
  }
  /** Poświata obrysu: 8 poziomów przezroczystości jednego koloru (ostre piksele, bez ditheringu i losowych dziur). */
  const GL = 8;
  function glowTab(hex, amax) {
    const c = rgba(hex), t = [null];
    for (let k = 1; k <= GL; k++) t.push([c[0], c[1], c[2], Math.round(amax * k / GL)]);
    return t;
  }
  /** Kolor poświaty w odległości d: pełny przy d0, zanika do zera przy d1. */
  function glowAt(t, d, d0, d1) {
    if (d > d1) return null;
    const k = Math.ceil(GL * (d1 - d) / Math.max(0.5, d1 - d0));
    return k > 0 ? t[k > GL ? GL : k] : null;
  }
  const hueIdx = (h) => ((Math.round(h) % 360) + 360) % 360;
  const hsl = (h, s, l) => 'hsl(' + hueIdx(h) + ',' + s + '%,' + l + '%)';

  // Rysowanie pojedynczych pikseli z cache koloru (fillRect 1×1 w jednostkach mapy – ostre przy każdym zoomie).
  let lastFill = null, lastCtx = null;
  function fs(ctx, c) { if (c !== lastFill || ctx !== lastCtx) { ctx.fillStyle = c; lastFill = c; lastCtx = ctx; } }
  function px(ctx, x, y, c) { fs(ctx, c); ctx.fillRect(x, y, 1, 1); }

  /** Pikselowa elipsa (punkty uporządkowane kątem, bez duplikatów) – cache. */
  const ellCache = new Map();
  function ellipse(rx, ry) {
    const key = rx * 1000 + ry;
    let e = ellCache.get(key);
    if (e) return e;
    const xs = [], ys = [], seen = new Set();
    const steps = Math.ceil(TAU * Math.max(rx, ry) * 2);
    for (let i = 0; i < steps; i++) {
      const a = i / steps * TAU;
      const x = Math.round(Math.cos(a) * rx), y = Math.round(Math.sin(a) * ry);
      const k = (x + 512) * 1024 + (y + 512);
      if (seen.has(k)) continue;
      seen.add(k); xs.push(x); ys.push(y);
    }
    const fx = [], fy = [];                     // wnętrze (do wypełnienia ditheringiem)
    for (let y = -ry + 1; y <= ry - 1; y++) {
      const half = Math.floor(rx * Math.sqrt(1 - (y / ry) * (y / ry))) - 1;
      for (let x = -half; x <= half; x++) { fx.push(x); fy.push(y); }
    }
    e = { xs, ys, n: xs.length, fx, fy, fn: fx.length };
    ellCache.set(key, e);
    return e;
  }

  /** Linia Bresenhama → piksele (dopisywane do out jako płaska tablica). */
  function rasterLine(x0, y0, x1, y1, out) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 400; guard++) {
      out.push(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return out;
  }
  /** Zygzak (przesunięcie punktu środkowego) – punkty względne, potem rasteryzacja do pikseli. */
  function boltPixels(x0, y0, x1, y1, disp, iters, horizontal) {
    let pts = [x0, y0, x1, y1];
    for (let it = 0; it < iters; it++) {
      const np = [pts[0], pts[1]];
      for (let i = 0; i < pts.length - 2; i += 2) {
        const ax = pts[i], ay = pts[i + 1], bx = pts[i + 2], by = pts[i + 3];
        const o = (Math.random() - 0.5) * disp;
        np.push((ax + bx) / 2 + (horizontal ? o * 0.3 : o), (ay + by) / 2 + (horizontal ? o : o * 0.25), bx, by);
      }
      pts = np;
      disp *= 0.55;
    }
    const out = [];
    for (let i = 0; i < pts.length - 2; i += 2) rasterLine(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], out);
    return out;
  }

  /* =====================================================================
   * 3. SYLWETKA: mapa odległości od sprite'a i pikselowy obrys
   * Przy zmianie klatki animacji: sprite → offscreen canvas (z marginesem P) → alfa → mapa odległości
   * (chamfer 3-4, w pikselach) → lista pikseli wokół sylwetki, krawędź, wnętrze, górna krawędź kolumn.
   * Co klatkę: aura „cieniuje” każdy piksel wokół sylwetki (shade) → ImageData → jeden drawImage.
   * ===================================================================== */
  const Sil = (() => {
    const P = 26;                               // margines wokół klatki: tyle mogą sięgać obrys i płomienie
    const src = document.createElement('canvas');
    const sctx = src.getContext('2d', { willReadFrequently: true });
    const out = document.createElement('canvas');
    const octx = out.getContext('2d');
    let img = null, lastImg = null, lastKey = '';
    // Cache analiz: każda klatka sprite'a (kierunek × krok) liczona tylko raz.
    const imgIds = new WeakMap();
    let nextImgId = 1;
    const cache = new Map();
    let dirty = true, lastRenderT = -1, lastShade = null;

    const st = {
      P, out, ready: false, readable: true, fw: 0, fh: 0, W: 0, H: 0,
      candIdx: null, candD: null, n: 0,          // piksele z odległością 0 < d ≤ P
      colTop: null,                               // pierwszy nieprzezroczysty wiersz kolumny (współrzędne pudełka)
      edge: [], body: [],                         // współrzędne sprite'a (płaskie tablice)
      bbox: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
      // zapas, gdy nie da się czytać pikseli (grafika z innej domeny bez CORS)
      thin: document.createElement('canvas'), thick: document.createElement('canvas')
    };

    function analyze() {
      const Wd = st.W, Hd = st.H, N = Wd * Hd;
      const data = sctx.getImageData(0, 0, Wd, Hd).data;   // może rzucić SecurityError
      const INF = 1e6, dist = new Float32Array(N);
      const op = new Uint8Array(N);
      for (let i = 0; i < N; i++) { op[i] = data[i * 4 + 3] > 60 ? 1 : 0; dist[i] = op[i] ? 0 : INF; }
      // chamfer 3-4: dwa przejścia
      for (let y = 0; y < Hd; y++) {
        for (let x = 0; x < Wd; x++) {
          const i = y * Wd + x; let d = dist[i];
          if (d === 0) continue;
          if (x > 0) d = Math.min(d, dist[i - 1] + 3);
          if (y > 0) {
            d = Math.min(d, dist[i - Wd] + 3);
            if (x > 0) d = Math.min(d, dist[i - Wd - 1] + 4);
            if (x < Wd - 1) d = Math.min(d, dist[i - Wd + 1] + 4);
          }
          dist[i] = d;
        }
      }
      for (let y = Hd - 1; y >= 0; y--) {
        for (let x = Wd - 1; x >= 0; x--) {
          const i = y * Wd + x; let d = dist[i];
          if (d === 0) continue;
          if (x < Wd - 1) d = Math.min(d, dist[i + 1] + 3);
          if (y < Hd - 1) {
            d = Math.min(d, dist[i + Wd] + 3);
            if (x < Wd - 1) d = Math.min(d, dist[i + Wd + 1] + 4);
            if (x > 0) d = Math.min(d, dist[i + Wd - 1] + 4);
          }
          dist[i] = d;
        }
      }
      // Odległość w pionie do sylwetki poniżej (płomienie rosną tylko nad głową i barkami).
      const below = new Int16Array(N);
      for (let x = 0; x < Wd; x++) {
        let last = -1;
        for (let y = Hd - 1; y >= 0; y--) {
          const i = y * Wd + x;
          if (op[i]) last = y;
          below[i] = last < 0 ? 999 : last - y;
        }
      }
      // „Odległość płomienia”: ogień pnie się w górę, w bok kosztuje UPK px za kolumnę → wysoko nad głową, cienko po bokach,
      // nic pod stopami (jak ramka płomieni w Legendary Frame Plus, tylko wokół sylwetki).
      const UPK = 3, UPR = 9;
      const cu = [];
      const ci = [], cd = [];
      for (let i = 0; i < N; i++) {
        const d = dist[i] / 3;
        if (!(d > 0 && d <= P)) continue;
        const x = i % Wd;
        let m = below[i];
        for (let dx = 1; dx <= UPR; dx++) {
          const c = dx * UPK;
          if (c >= m) break;
          if (x - dx >= 0 && below[i - dx] + c < m) m = below[i - dx] + c;
          if (x + dx < Wd && below[i + dx] + c < m) m = below[i + dx] + c;
        }
        ci.push(i); cd.push(d); cu.push(Math.min(m, 999));
      }
      st.candIdx = Int32Array.from(ci);
      st.candD = Float32Array.from(cd);
      st.candV = Int16Array.from(cu);
      st.n = ci.length;

      const colTop = new Int16Array(Wd).fill(32767);
      let minX = Wd, minY = Hd, maxX = -1, maxY = -1;
      const edge = [], body = [];
      for (let y = 0; y < Hd; y++) {
        for (let x = 0; x < Wd; x++) {
          const i = y * Wd + x;
          if (!op[i]) continue;
          if (y < colTop[x]) colTop[x] = y;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (!op[i - 1] || !op[i + 1] || !op[i - Wd] || !op[i + Wd]) edge.push(x - P, y - P);
          else body.push(x - P, y - P);
        }
      }
      st.colTop = colTop;
      const thin = (arr, max) => {
        const n = arr.length / 2, step = Math.max(1, Math.floor(n / max)), r = [];
        for (let i = 0; i < n; i += step) r.push(arr[i * 2], arr[i * 2 + 1]);
        return r;
      };
      st.edge = thin(edge, 96);
      st.body = thin(body, 96);
      // Krawędź górna (nad pikselem pusto, górne 55% postaci) i boczna (środkowa część) – stąd rosną płomienie.
      const topE = [], sideE = [];
      const hgt = Math.max(1, maxY - minY);
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const i = y * Wd + x;
          if (!op[i]) continue;
          const rel = (y - minY) / hgt;
          if (!op[i - Wd] && rel < 0.3) topE.push(x - P, y - P);
          else if ((!op[i - 1] || !op[i + 1]) && rel > 0.2 && rel < 0.8) sideE.push(x - P, y - P);
        }
      }
      st.topEdge = thin(topE, 48);
      st.sideEdge = thin(sideE, 48);
      if (maxX < 0) { st.bbox = { minX: 0, minY: 0, maxX: st.fw - 1, maxY: st.fh - 1 }; st.edge = [st.fw / 2, st.fh / 2]; st.body = st.edge; }
      else st.bbox = { minX: minX - P, minY: minY - P, maxX: maxX - P, maxY: maxY - P };
      if (!st.edge.length) st.edge = [st.fw / 2, st.fh / 2];
      if (!st.body.length) st.body = st.edge;
    }

    function dilate(dst, r) {
      const w = st.W, h = st.H;
      if (dst.width !== w || dst.height !== h) { dst.width = w; dst.height = h; }
      const c = dst.getContext('2d');
      c.clearRect(0, 0, w, h);
      for (let rr = 1; rr <= r; rr++) {
        for (let a = 0; a < 8; a++) c.drawImage(src, Math.round(Math.cos(a * Math.PI / 4) * rr), Math.round(Math.sin(a * Math.PI / 4) * rr));
      }
      c.drawImage(src, 0, 0);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'source-over';
    }

    /** Wywoływane co klatkę; przelicza tylko, gdy zmieniła się klatka sprite'a. */
    const FIELDS = ['candIdx', 'candD', 'candV', 'n', 'colTop', 'edge', 'body', 'bbox', 'topEdge', 'sideEdge'];
    st.update = function (image, sx, sy, fw, fh) {
      const key = sx + '|' + sy + '|' + fw + '|' + fh;
      if (st.ready && image === lastImg && key === lastKey) return;
      lastImg = image; lastKey = key; dirty = true;
      st.fw = fw; st.fh = fh; st.W = fw + 2 * P; st.H = fh + 2 * P;
      if (out.width !== st.W || out.height !== st.H) { out.width = st.W; out.height = st.H; img = null; }
      let id = imgIds.get(image);
      if (!id) { id = nextImgId++; imgIds.set(image, id); }
      const ck = id + '|' + key;
      const hit = st.readable && cache.get(ck);
      if (hit) { for (const f of FIELDS) st[f] = hit[f]; st.ready = true; return; }
      if (src.width !== st.W || src.height !== st.H) { src.width = st.W; src.height = st.H; } else sctx.clearRect(0, 0, st.W, st.H);
      sctx.drawImage(image, sx, sy, fw, fh, P, P, fw, fh);
      if (st.readable) {
        try {
          analyze();
          if (cache.size > 64) cache.clear();
          const o = {}; for (const f of FIELDS) o[f] = st[f];
          cache.set(ck, o);
        } catch (e) { st.readable = false; console.warn(LOG, 'nie da się czytać pikseli postaci – uproszczony obrys.', e); }
      }
      if (!st.readable) {
        dilate(st.thin, 1); dilate(st.thick, 3);
        st.bbox = { minX: fw * 0.2, minY: fh * 0.12, maxX: fw * 0.8, maxY: fh - 2 };
        st.edge = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; st.edge.push(fw / 2 + Math.cos(a) * fw * 0.3, fh * 0.56 + Math.sin(a) * fh * 0.42); }
        st.body = st.edge;
        st.topEdge = [fw * 0.35, fh * 0.12, fw * 0.5, fh * 0.08, fw * 0.65, fh * 0.12];
        st.sideEdge = [fw * 0.2, fh * 0.5, fw * 0.8, fh * 0.5];
        st.colTop = new Int16Array(st.W).fill(32767);
      }
      st.ready = true;
    };

    st.reset = function () { st.ready = false; lastImg = null; lastKey = ''; dirty = true; };

    /** Pikselowy obrys: shade(d, x, y, F, v) → [r,g,b,a] albo null. Zwraca canvas do narysowania w (x-P, y-P).
     *  Odświeżany najwyżej 30×/s (i zawsze po zmianie klatki sprite'a lub aury). */
    st.render = function (shade, F) {
      if (!dirty && shade === lastShade && F.t - lastRenderT < 1 / 30 && F.t >= lastRenderT) return out;
      dirty = false; lastShade = shade; lastRenderT = F.t;
      if (!img) img = octx.createImageData(st.W, st.H);
      const data = img.data, Wd = st.W, ci = st.candIdx, cd = st.candD, cv = st.candV;
      data.fill(0);
      for (let k = 0; k < st.n; k++) {
        const i = ci[k];
        const c = shade(cd[k], i % Wd, (i / Wd) | 0, F, cv[k]);   // cv: „odległość płomienia” (patrz analyze)
        if (!c) continue;
        const o = i * 4;
        data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = c[3];
      }
      octx.putImageData(img, 0, 0);
      return out;
    };

    /** Zapasowy obrys (maski bez czytania pikseli). */
    const tint = document.createElement('canvas');
    const tctx = tint.getContext('2d');
    st.tinted = function (mask, color) {
      const w = mask.width, h = mask.height;
      if (tint.width !== w || tint.height !== h) { tint.width = w; tint.height = h; } else tctx.clearRect(0, 0, w, h);
      tctx.drawImage(mask, 0, 0);
      tctx.globalCompositeOperation = 'source-in';
      tctx.fillStyle = color;
      tctx.fillRect(0, 0, w, h);
      tctx.globalCompositeOperation = 'source-over';
      return tint;
    };

    return st;
  })();

  /* =====================================================================
   * 4. CZĄSTECZKI (pula obiektów, limit 80, współrzędne świata w pikselach mapy, rysowane pikselami)
   * ===================================================================== */
  const T_STAR = 1, T_XSTAR = 2, T_PIX = 3, T_TRI = 4, T_ORING = 5, T_STREAK = 6, T_SMOKE = 7, T_EMBER = 8, T_STAR8 = 9, T_PUFF = 10, T_FLAKE = 11,
    T_BUBBLE = 12, T_LEAF = 13, T_DASH = 14;
  const UNDER_L = 0, OVER_L = 1;
  // Drobiny żaru gasnące z wiekiem – paleta wybierana kluczem w p.color.
  const EMBER_PALETTES = {
    fire: ['#fffbe0', '#fff2a0', '#ffd860', '#ffb030', '#ff8a20', '#e85a14', '#b03a10', '#7a2408'],
    hell: ['#ffd8a8', '#ff9a50', '#ff6a2a', '#e8381a', '#b01810', '#7a0c0c', '#4a0606', '#2a0404'],
    blue: ['#ffffff', '#dcf8ff', '#9ee6ff', '#5cc8ff', '#3a9cff', '#2a6ae0', '#1e44a8', '#14287a'],
    gold: ['#ffffff', '#fff8d0', '#fff0a0', '#ffe070', '#ffc840', '#e8a020', '#b07a18', '#6a4a10']
  };

  const Particles = (() => {
    const MAX = 80;
    const pool = [];
    for (let i = 0; i < MAX; i++) pool.push({ alive: false, type: 0, layer: 1, x: 0, y: 0, vx: 0, vy: 0, ay: 0, life: 0, max: 1, size: 1, color: '#fff', seed: 0 });
    let alive = 0, cursor = 0;

    function spawn(type, x, y, vx, vy, life, size, color, layer, ay, c2) {
      if (alive >= MAX) return null;
      for (let i = 0; i < MAX; i++) {
        const p = pool[(cursor + i) % MAX];
        if (p.alive) continue;
        cursor = (cursor + i + 1) % MAX;
        p.alive = true; p.type = type; p.x = x; p.y = y; p.vx = vx; p.vy = vy;
        p.life = 0; p.max = life; p.size = size; p.color = color || '#fff';
        p.layer = layer === undefined ? OVER_L : layer; p.ay = ay || 0; p.seed = Math.random(); p.c2 = c2 || null;
        alive++;
        return p;
      }
      return null;
    }

    function update(dt) {
      for (let i = 0; i < MAX; i++) {
        const p = pool[i];
        if (!p.alive) continue;
        p.life += dt;
        if (p.life >= p.max) { p.alive = false; alive--; continue; }
        p.vy += p.ay * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }

    function clear() { for (let i = 0; i < MAX; i++) pool[i].alive = false; alive = 0; }

    function draw(ctx, layer, camX, camY, I) {
      if (!alive) return;
      for (let i = 0; i < MAX; i++) {
        const p = pool[i];
        if (!p.alive || p.layer !== layer) continue;
        const k = p.life / p.max;
        const x = Math.round(p.x - camX), y = Math.round(p.y - camY);
        ctx.globalAlpha = I * (k > 0.75 ? (1 - k) / 0.25 : 1);
        switch (p.type) {
          case T_STAR: {                         // 4-ramienna gwiazdka „+”: rośnie i maleje
            const L = Math.round(p.size * Math.sin(Math.PI * k));
            px(ctx, x, y, L > 0 ? '#ffffff' : p.color);
            for (let a = 1; a <= L; a++) {
              const c = a === L && L > 1 ? p.color : (a === 1 ? p.color : p.color);
              px(ctx, x + a, y, c); px(ctx, x - a, y, c); px(ctx, x, y + a, c); px(ctx, x, y - a, c);
            }
            break;
          }
          case T_STAR8: {                        // duża 8-ramienna gwiazdka: „+” z krótszym „x”
            const L = Math.round(p.size * Math.sin(Math.PI * k));
            px(ctx, x, y, '#ffffff');
            for (let a = 1; a <= L; a++) {
              const c = a === L ? p.color : '#ffffff';
              px(ctx, x + a, y, c); px(ctx, x - a, y, c); px(ctx, x, y + a, c); px(ctx, x, y - a, c);
            }
            for (let a = 1; a <= (L >> 1); a++) {
              px(ctx, x + a, y + a, '#8adcff'); px(ctx, x - a, y - a, '#8adcff'); px(ctx, x + a, y - a, '#8adcff'); px(ctx, x - a, y + a, '#8adcff');
            }
            break;
          }
          case T_XSTAR: {                        // mały krzyżyk „x”
            const L = Math.max(1, Math.round(p.size * Math.sin(Math.PI * k)));
            px(ctx, x, y, p.color);
            for (let a = 1; a <= L; a++) { px(ctx, x + a, y + a, p.color); px(ctx, x - a, y - a, p.color); px(ctx, x + a, y - a, p.color); px(ctx, x - a, y + a, p.color); }
            break;
          }
          case T_PIX:
            fs(ctx, p.color); ctx.fillRect(x, y, p.size, p.size);
            break;
          case T_TRI: {                          // trójkącik „⊳” / „⊲”
            const s = p.vx >= 0 ? 1 : -1;
            fs(ctx, p.color);
            ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x + s, y, 1, 1);
            break;
          }
          case T_ORING:                          // kółeczko „o”
            fs(ctx, p.color);
            ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x, y - 1, 1, 1); ctx.fillRect(x, y + 1, 1, 1);
            break;
          case T_STREAK: {                       // pionowa kreska: iskra w górę / kropla w dół
            fs(ctx, p.color);
            const dir = p.vy < 0 ? 1 : -1;     // ogon za ruchem
            ctx.fillRect(x, dir > 0 ? y : y - p.size + 1, 1, p.size);
            break;
          }
          case T_EMBER:                          // drobina ognia: kolor gaśnie z wiekiem
            fs(ctx, (EMBER_PALETTES[p.color] || EMBER_PALETTES.fire)[Math.min(7, (k * 8) | 0)]);
            ctx.fillRect(x, y, 1, p.size);
            break;
          case T_FLAKE: {                        // płatek śniegu: kołysze się na boki
            const fx = x + Math.round(Math.sin(p.life * 3 + p.seed * 6) * 1.5);
            fs(ctx, p.color);
            if (p.size > 1) { ctx.fillRect(fx - 1, y, 3, 1); ctx.fillRect(fx, y - 1, 1, 3); } else ctx.fillRect(fx, y, 1, 1);
            break;
          }
          case T_PUFF: {                         // ciemny, ditherowany kłąb dymu z żarzącym się punktem
            const r = 1 + Math.round(k * p.size);
            for (let dy = -r; dy <= r; dy++) {
              for (let dx = -r; dx <= r; dx++) {
                if (Math.abs(dx) + Math.abs(dy) > r) continue;
                if (((x + dx + y + dy) & 1) !== 0) continue;
                if (hash2(dx * 7 + ((p.seed * 1e4) | 0), dy) < k * 0.8) continue;
                px(ctx, x + dx, y + dy, p.color);
              }
            }
            if (p.c2 && p.seed < 0.35 && k < 0.5) px(ctx, x, y, p.c2);
            break;
          }
          case T_BUBBLE: {                       // bąbelek: pusty okrąg z odblaskiem, chwieje się, na końcu pęka
            const bx = x + Math.round(Math.sin(p.life * 5 + p.seed * 6) * 1.2);
            fs(ctx, p.color);
            if (k > 0.88) {                      // pęknięcie: cztery kropki na skos
              const s = p.size + 1;
              ctx.fillRect(bx - s, y - s, 1, 1); ctx.fillRect(bx + s, y - s, 1, 1); ctx.fillRect(bx - s, y + s, 1, 1); ctx.fillRect(bx + s, y + s, 1, 1);
            } else if (p.size < 2) {
              ctx.fillRect(bx - 1, y, 1, 1); ctx.fillRect(bx + 1, y, 1, 1); ctx.fillRect(bx, y - 1, 1, 1); ctx.fillRect(bx, y + 1, 1, 1);
            } else {
              ctx.fillRect(bx - 1, y - 2, 3, 1); ctx.fillRect(bx - 1, y + 2, 3, 1); ctx.fillRect(bx - 2, y - 1, 1, 3); ctx.fillRect(bx + 2, y - 1, 1, 3);
              px(ctx, bx - 1, y - 1, '#ffffff');
            }
            break;
          }
          case T_LEAF: {                         // liść / piórko: kołysze się i przewraca
            const lx = x + Math.round(Math.sin(p.life * 2.5 + p.seed * 6) * 3);
            const flip = ((p.life * 5 + p.seed * 4) | 0) & 1;
            fs(ctx, p.color);
            if (flip) { ctx.fillRect(lx - 1, y, 2, 1); ctx.fillRect(lx, y - 1, 2, 1); }
            else { ctx.fillRect(lx, y, 2, 1); ctx.fillRect(lx - 1, y - 1, 2, 1); }
            if (p.c2) px(ctx, flip ? lx - 1 : lx + 1, y + (flip ? 0 : 0), p.c2);
            break;
          }
          case T_DASH: {                         // smuga wiatru: pozioma kreska z ditherowanym ogonem
            const dir = p.vx >= 0 ? -1 : 1;
            fs(ctx, p.color);
            ctx.fillRect(x, y, 1, 1);
            for (let a = 1; a < p.size; a++) if (a < p.size / 2 || ((x + a + y) & 1)) ctx.fillRect(x + dir * a, y, 1, 1);
            break;
          }
          case T_SMOKE: {                        // ditherowany kłąb cienia
            const r = 1 + Math.round(k * p.size);
            const drop = k * 0.8;
            for (let dy = -r; dy <= r; dy++) {
              for (let dx = -r; dx <= r; dx++) {
                if (Math.abs(dx) + Math.abs(dy) > r) continue;
                if (((x + dx + y + dy) & 1) !== 0) continue;
                if (hash2(dx * 7 + ((p.seed * 1e4) | 0), dy) < drop) continue;
                px(ctx, x + dx, y + dy, (Math.abs(dx) + Math.abs(dy)) < r ? p.color : '#1a0f26');
              }
            }
            if (p.seed < 0.3 && k < 0.6) px(ctx, x, y - 1, '#ff9ae8');
            break;
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    return { spawn, update, clear, draw, count: () => alive };
  })();

  /* =====================================================================
   * 5. DEFINICJE AUR
   * Każda aura to obiekt konfiguracyjny:
   *   prep(F, X)            – przygotowanie klatki (puls, kolumny płomieni, odcień…)
   *   shade(d, x, y, F)     – kolor piksela obrysu w odległości d od sylwetki ([r,g,b,a] albo null)
   *   fallback              – [kolor rdzenia, kolor obwódki] gdy nie da się czytać pikseli
   *   ground(ctx, X, st)    – pierścień na ziemi (pod postacią; przełącznik „Pierścień”)
   *   under(ctx, X, st)     – inne rzeczy pod postacią (tylne połowy pierścieni, fala uderzeniowa)
   *   over(ctx, X, st)      – nad postacią (przednie połowy, chmurka, piorun, łuki elektryczne)
   *   spawn(X, st)          – cząsteczki (tylko gdy włączone)
   *   tick(X, st)           – logika co klatkę (timery)
   * X = kontekst: t, dt, I, H (geometria ekranu), edge(), body(), feet(), emit(), rate(), F
   * ===================================================================== */
  const chk = (x, y, ph) => ((x + y + ph) & 1) === 0;

  // Paleta: Arkana
  const A = {
    core1: rgba('#ffffff'), core2: rgba('#ffd8ff'), mag: rgba('#e070ff'), vio: rgba('#a040ee'),
    glow: glowTab('#b050ff', 200)
  };
  /** Kryształ lodu przy stopach: szpikulec 2 px → 1 px, oświetlona prawa strona, błysk na czubku. c: [podstawa, ciało, światło, czubek] */
  function drawShard(ctx, X, s, c) {
    const H = X.H;
    const h = s.h - (Math.sin(X.t * 1.2 + s.ph) > 0.6 ? 1 : 0);
    const bx = H.cx + s.dx, by = H.feetY + s.dy;
    for (let r = 0; r < h; r++) {
      const x = bx + Math.round(s.lean * r), y = by - r;
      if (r === 0) { px(ctx, x - 1, y, c[0]); px(ctx, x, y, c[1]); px(ctx, x + 1, y, c[0]); continue; }
      if (r < h * 0.45) { px(ctx, x, y, c[1]); px(ctx, x + 1, y, c[2]); }
      else px(ctx, x, y, r === h - 1 ? c[2] : c[3]);
    }
    if (Math.sin(X.t * 3 + s.ph * 2) > 0.85) {           // błysk na czubku
      const x = bx + Math.round(s.lean * (h - 1)), y = by - h;
      px(ctx, x, y - 1, '#ffffff'); px(ctx, x - 1, y, c[3]); px(ctx, x + 1, y, c[3]);
    }
  }

  /** Krążący kryształ: romb 5×7 z ciemnym konturem (widoczny też na jasnym tle), tylne ciemniejsze. */
  const CRYSTAL = ['..o..', '.oWo.', 'obWco', 'obWco', 'obWco', '.obo.', '..o..'];
  function drawCrystal(ctx, x, y, back) {
    const col = back
      ? { o: '#1c3a66', W: '#8cc4e8', b: '#5a9ccc', c: '#3c7cb0' }
      : { o: '#1e4a8c', W: '#ffffff', b: '#bff0ff', c: '#5ab8f0' };
    for (let r = 0; r < CRYSTAL.length; r++) {
      const row = CRYSTAL[r];
      for (let i = 0; i < row.length; i++) if (row[i] !== '.') px(ctx, x - 2 + i, y - 3 + r, col[row[i]]);
    }
  }

  /** Piksele zygzaka z poświatą (core + glow obok + rzadki outer dalej). */
  function drawBoltPix(ctx, arr, ox, oy, core, glow, outer) {
    for (let i = 0; i < arr.length; i += 2) {
      const x = ox + arr[i], y = oy + arr[i + 1];
      px(ctx, x - 1, y, glow); px(ctx, x + 1, y, glow);
      if (outer && chk(x, y, 0)) { px(ctx, x - 2, y, outer); px(ctx, x + 2, y, outer); }
    }
    for (let i = 0; i < arr.length; i += 2) px(ctx, ox + arr[i], oy + arr[i + 1], core);
  }

  /* ---------- Fabryka aur ognia ---------- */
  /** fbm (suma oktaw szumu z obrotem) – jak w shaderze ognia Legendary Frame Plus. */
  function fbm(x, y, oct) {
    let v = 0, a = 0.5, s = 0;
    for (let i = 0; i < oct; i++) {
      v += a * noise2(x, y); s += a;
      const nx = (0.8 * x + 0.6 * y) * 2.03 + 17, ny = (-0.6 * x + 0.8 * y) * 2.03 + 9;
      x = nx; y = ny; a *= 0.5;
    }
    return v / s;
  }
  const hex01 = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  /* ---------- Fabryka aur ognia ----------
   * Model płomieni z ramki „Płonąca ramka” (Legendary Frame Plus), przeniesiony na sylwetkę postaci:
   * ciepło maleje z „odległością płomienia” (w górę tanio, w bok drogo), a szum fbm z zawirowaniem,
   * przesuwany w górę, „zjada” je coraz mocniej ku czubkom → osobne, falujące języki ognia. */
  function makeFire(o) {
    const fl = o.flame || {};
    const deep = hex01(fl.deep || o.ramp[0]), mid = hex01(fl.mid || o.ramp[2]), core = hex01(fl.core || o.ramp[3]);
    const hot = hex01(fl.hot || '#fff8e0');
    const glowC = mix3(deep, mid, 0.45);
    const HN = 96, HMAX = 1.35, HT = [];                       // tablica: ciepło → [r,g,b,a] (0..1)
    for (let i = 0; i <= HN; i++) {
      const heat = i / HN * HMAX;
      let c = mix3(mix3(deep, [0, 0, 0], 0.55), deep, sstep(0, 0.25, heat));
      c = mix3(c, mid, sstep(0.25, 0.62, heat));
      c = mix3(c, core, sstep(0.68, 0.98, heat));
      c = mix3(c, hot, sstep(1.0, 1.3, heat) * 0.6);
      c.push(sstep(0, 0.16, heat) * (0.7 + 0.3 * sstep(0.15, 0.5, heat)));
      HT.push(c);
    }
    const OUT = [0, 0, 0, 0];
    const reach = o.reach || 17, speed = o.speed || 1;
    return {
      id: o.id, name: o.name, group: 'Ogień', fallback: [o.core, o.band[2]],
      prep(F) {
        const Wd = Sil.W;
        if (!F.colN || F.colN.length !== Wd) F.colN = new Float32Array(Wd);
        F.ft = F.t * speed;
        // wolne migotanie wysokości płomieni wzdłuż szerokości
        for (let x = 0; x < Wd; x++) F.colN[x] = noise2(x * 0.09 + 3.1, F.ft * 2.2) * 0.65 + noise2(x * 0.21 + 9.7, F.ft * 4.1) * 0.35;
      },
      shade(d, x, y, F, u) {
        const flick = F.colN[x];
        const span = reach * (0.72 + 0.56 * flick);
        let a = 0, r = 0, g = 0, b = 0;
        if (u < span * 1.35) {
          const t = F.ft, qx = x * 0.16, qy = y * 0.16 + t * 2.6;
          const wx = fbm(qx * 0.6, qy * 0.6 + t * 0.35, 3), wy = fbm(qx * 0.6 + 5.3, qy * 0.6 + 2.8 + t * 0.35, 3);
          const n = fbm(qx * 1.7 + (wx - 0.5) * 2.4, qy + (wy - 0.5) * 2.4, 4);
          const h = 1 - u / span, tip = clamp(1 - h, 0, 1);
          const heat = h * 0.9 + (n - 0.5) * (0.55 + 1.6 * tip) - tip * tip * 0.3;
          if (heat > 0) {
            const c = HT[heat >= HMAX ? HN : (heat / HMAX * HN) | 0];
            a = c[3]; r = c[0] * a; g = c[1] * a; b = c[2] * a;
          }
        }
        const glow = Math.exp(-d / (reach * 0.28)) * 0.42 * (0.55 + 0.7 * flick);   // poświata pod płomieniami
        r += glowC[0] * glow * (1 - a); g += glowC[1] * glow * (1 - a); b += glowC[2] * glow * (1 - a);
        a += glow * (1 - a);
        if (a < 0.05) return null;
        OUT[0] = r / a * 255; OUT[1] = g / a * 255; OUT[2] = b / a * 255; OUT[3] = a * 255;
        return OUT;
      },
      ground(ctx, X) {
        const H = X.H, e = ellipse(H.rx, H.ry), t = X.t, f = o.ring.fill;
        for (let i = 0; i < e.fn; i++) {                      // żar: ditherowane wypełnienie
          const x = e.fx[i], y = e.fy[i];
          if (!chk(x, y, 0)) continue;
          const v = noise2(x * 0.35 + t * 1.5, y * 0.6 - t * 2);
          if (v > 0.3) px(ctx, H.cx + x, H.feetY + y, v > 0.55 ? f[0] : f[1]);   // bez ciemnego trzeciego koloru
        }
        for (let i = 0; i < e.n; i++) px(ctx, H.cx + e.xs[i], H.feetY + e.ys[i], (i % 5 === 0) ? o.ring.line2 : o.ring.line);
        const k = (t % 1.1) / 1.1;                             // rozchodzący się drugi pierścień (puls)
        const rx = H.rx + Math.round(k * 7), ry = Math.max(2, Math.round(rx / 3));
        const e2 = ellipse(rx, ry);
        for (let i = 0; i < e2.n; i++) {
          if (hash2(i, (t / 1.1) | 0) < k) continue;
          px(ctx, H.cx + e2.xs[i], H.feetY + e2.ys[i], o.ring.pulse);
        }
      },
      spawn(X) {
        X.rate('spark', o.sparkRate || 6, () => {
          const p = X.edge();
          X.emit(T_STREAK, p[0] + rand(-2, 2), p[1] - rand(2, 6), rand(-4, 4), rand(-40, -24), rand(0.35, 0.65), pick([2, 3]), pick(o.sparks));
        });
        X.rate('ember', o.emberRate || 8, () => {
          const p = X.edge();
          X.emit(T_EMBER, p[0] + rand(-3, 3), p[1] - rand(0, 4), rand(-7, 7), rand(-30, -14), rand(0.6, 1.1), 1, o.embers);
        });
        if (o.smoke) {
          X.rate('smoke', 7, () => {                          // ciemny dym unoszący się znad głowy
            const top = Sil.topEdge, H = X.H, i = ((Math.random() * top.length / 2) | 0) * 2;
            X.emit(T_PUFF, H.camX + H.x + top[i] + rand(-2, 2), H.camY + H.y + top[i + 1] - rand(4, 10), rand(-4, 4), rand(-18, -10), rand(0.8, 1.2), pick([2, 3]), pick(o.smoke), UNDER_L, 0, '#ff5a1a');
          });
        }
        if (o.stars) {
          X.rate('star', 5, () => {
            const p = Math.random() < 0.5 ? X.body() : X.edge();
            X.emit(T_STAR, p[0] + rand(-3, 3), p[1] + rand(-3, 3), rand(-2, 2), rand(-10, -4), rand(0.5, 0.9), pick([2, 3]), pick(o.stars));
          });
        }
      }
    };
  }

  /** Chmura burzowa w stylu pixel-art (jak grafiki gry): kłęby cieniowane jak kule światłem z lewej góry, 5 twardych
   *  tonów, przednie kłęby nachodzą na tylne (widać rąbki), ciemny spód i kontur. Błysk piorunu rozjaśnia ją od środka
   *  (najmocniej w miejscu fx). Bufor odświeżany najwyżej 30×/s. */
  const StormCloud = (() => {
    const CW = 58, CH = 28, CX = 29, CY = 16;
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
    const cctx = cv.getContext('2d');
    let img = null, lastT = -1, lastF = -1;
    const TONES = ['#232944', '#3b4570', '#606d9a', '#95a2c7', '#d2daee', '#f6f9ff'].map((h) => rgba(h));
    const OUTLINE = rgba('#11152a');
    // [u, v, r, przód?] – tylny rząd wyższych kopuł i przedni rząd niższych kłębów
    const B = [[-9, -3, 7, 0], [1, -6, 9, 0], [11, -3, 7.5, 0], [-16, 2, 5.5, 1], [-6, 2, 7, 1], [5, 2, 7.5, 1], [16, 2, 5.5, 1]];
    const mask = new Uint8Array(CW * CH);
    function render(t, fl, fx) {
      if (t - lastT < 1 / 30 && t >= lastT && Math.abs(fl - lastF) < 0.04) return cv;
      lastT = t; lastF = fl;
      if (!img) img = cctx.createImageData(CW, CH);
      const d = img.data;
      d.fill(0); mask.fill(0);
      const bx = [], by = [];
      for (let i = 0; i < B.length; i++) { bx.push(B[i][0] + Math.sin(t * 0.35 + i * 1.3) * 0.6); by.push(B[i][1] + Math.cos(t * 0.45 + i * 1.7) * 0.4); }
      for (let y = 0; y < CH; y++) {
        const v = y - CY;
        if (v > 7) break;                                     // płaski spód
        for (let x = 0; x < CW; x++) {
          const u = x - CX;
          const wob = (noise2(u * 0.35 + t * 0.25, v * 0.35) - 0.5) * 0.16;   // lekko nierówny brzeg
          let best = -1, bq = 0, front = 0;
          for (let i = 0; i < B.length; i++) {
            const dx = u - bx[i], dy = (v - by[i]) * 1.1, q = 1 - Math.sqrt(dx * dx + dy * dy) / B[i][2] + wob;
            if (q <= 0) continue;
            // przedni kłąb zasłania tylny; w obrębie rzędu wygrywa „bliższy środek”
            if (best < 0 || B[i][3] > front || (B[i][3] === front && q > bq)) { best = i; bq = q; front = B[i][3]; }
          }
          if (best < 0) continue;
          const k = y * CW + x;
          mask[k] = 1;
          const r = B[best][2], nx = (u - bx[best]) / r, ny = (v - by[best]) * 1.1 / r;
          let l = 0.42 - 0.42 * nx - 0.78 * ny;                  // światło z lewej góry
          if (!front) l -= 0.16;                                 // tylny rząd w cieniu przedniego
          l -= clamp((v - 1) / 6, 0, 1) * 0.32;                  // ciemny spód
          if (fl > 0.01) l += fl * (0.35 + 0.65 * Math.exp(-((u - fx) * (u - fx)) / 80)) * 0.62;
          const ti = l > 1.08 ? 5 : l > 0.84 ? 4 : l > 0.6 ? 3 : l > 0.36 ? 2 : l > 0.14 ? 1 : 0;
          const c = TONES[ti], o = k * 4;
          d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
        }
      }
      for (let y = 0; y < CH; y++) {                            // kontur 1 px
        for (let x = 0; x < CW; x++) {
          const k = y * CW + x;
          if (mask[k]) continue;
          if ((x > 0 && mask[k - 1]) || (x < CW - 1 && mask[k + 1]) || (y > 0 && mask[k - CW]) || (y < CH - 1 && mask[k + CW])) {
            const o = k * 4; d[o] = OUTLINE[0]; d[o + 1] = OUTLINE[1]; d[o + 2] = OUTLINE[2]; d[o + 3] = 235;
          }
        }
      }
      cctx.putImageData(img, 0, 0);
      return cv;
    }
    return { render, CX, CY };
  })();

  /** Ukośny deszcz spod chmury do stóp: kilka kropel, każda co cykl w innym miejscu. */
  function drawRain(ctx, X, cx, y0, y1) {
    const span = Math.max(8, y1 - y0);
    for (let i = 0; i < 9; i++) {
      const ph = hash2(i, 7), f = X.t * 2.3 + ph, cyc = Math.floor(f), k = f - cyc;
      const x = cx + Math.round((hash2(i, cyc) - 0.5) * 34 - k * 4);
      const y = y0 + Math.round(k * span);
      px(ctx, x, y, 'rgba(206,228,255,0.95)');
      px(ctx, x + 1, y - 1, 'rgba(176,206,246,0.7)');
      px(ctx, x + 2, y - 2, 'rgba(150,186,236,0.4)');
    }
  }

  /* ---------- Fabryka aur lodu i elektryczności ---------- */
  function makeIce(o) {
    const p = o.pal;
    const P_ = { core: rgba(p[0]), ice: rgba(p[1]), cyan: rgba(p[2]), glow: glowTab(p[3], 210), white: rgba('#ffffff') };
    const halo = o.halo || 6;
    return {
      id: o.id, name: o.name, group: 'Lód i błyskawice', fallback: [p[0], p[3]],
      prep(F) {
        F.halo = halo + 0.7 * Math.sin(F.t * TAU / 1.3);
        F.ph = o.calm ? 0 : ((F.t * 7) | 0) & 1;               // elektryczne migotanie ditheringu (mróz: spokojny)
        F.seed = (F.t * (o.calm ? 4 : 20)) | 0;
      },
      shade(d, x, y, F) {
        if (d <= 1.01) return P_.core;
        if (d > 1.5 && d <= F.halo && hash2(x * 31 + F.seed, y * 17) < (o.crackle == null ? 0.03 : o.crackle)) return P_.white;
        if (d <= 2.01) return P_.ice;
        if (d <= 3.01) return P_.cyan;
        return glowAt(P_.glow, d, 3.01, F.halo);
      },
      ground(ctx, X) {
        const H = X.H, e = ellipse(H.rx, H.ry), off = (X.t * 8) | 0, gl = (X.t * 6) | 0;
        if (o.frost) {
          for (let i = 0; i < e.fn; i++) {                    // szron: rzadkie jasne piksele + migoczące błyski
            const x = e.fx[i], y = e.fy[i];
            if (!chk(x, y, 0)) continue;
            if (hash2(x + 40, y * 3 + gl) < 0.05) px(ctx, H.cx + x, H.feetY + y, '#ffffff');
            else if (hash2(x * 5, y * 7) < o.frost) px(ctx, H.cx + x, H.feetY + y, o.ring.frost);
          }
        }
        for (let i = 0; i < e.n; i++) {
          if ((i + off) % 3 === 2) continue;
          px(ctx, H.cx + e.xs[i], H.feetY + e.ys[i], o.ring.line);
        }
      },
      tick(X, st) {
        const H = X.H;
        if (o.lightning) {
          if (st.next === undefined) { st.next = X.t + rand(1.2, 2.5); st.cloudFlash = 0; }
          if (!st.strike && X.t >= st.next) {
            st.strike = { t0: X.t, dur: rand(0.16, 0.24), pix: null, regen: 0 };
            st.shock = { t0: X.t };
            st.next = X.t + rand(3, 6);
            st.cloudFlash = 1;
            if (S.particles) {
              for (let i = 0; i < 8; i++) {
                const f = X.feet();
                X.emit(T_STREAK, f[0], f[1] - rand(0, 2), rand(-25, 25), rand(-30, -10), rand(0.2, 0.4), 2, pick(['#ffffff', o.glow]));
              }
            }
          }
          if (st.strike && X.t - st.strike.t0 > st.strike.dur) st.strike = null;
          if (st.shock && X.t - st.shock.t0 > 0.6) st.shock = null;
          st.cloudFlash = Math.max(0, st.cloudFlash - X.dt * 5);
        }
        if (o.shards && (!st.shards || st.shardRx !== H.rx)) {  // kryształy lodu przy stopach
          st.shardRx = H.rx; st.shards = [];
          const n = o.shards.n;
          for (let i = 0; i < n; i++) {
            const u = (i / (n - 1)) * 2 - 1;
            st.shards.push({ dx: Math.round(u * H.rx * 0.95 + rand(-1, 1)), dy: Math.round(rand(-2, 2)),
              h: Math.max(3, Math.round(rand(o.shards.h[0], o.shards.h[1]) * (1 - Math.abs(u) * 0.35))), lean: u * rand(0.15, 0.5), ph: rand(0, TAU) });
          }
        }
        if (o.arcs && (!st.arcs || X.t >= st.arcs.until)) {    // łuki po ziemi: krótko, z przerwami, z iglicami
          const on = !st.arcs || !st.arcs.on;
          st.arcs = { on, until: X.t + (on ? rand(0.06, 0.12) : rand(0.04, 0.2)), pix: [] };
          if (on) {
            const n = 2 + (Math.random() * 2 | 0);
            for (let i = 0; i < n; i++) {
              const s = Math.random() < 0.5 ? -1 : 1;
              const arc = boltPixels(s * 2, rand(-1, 1), s * rand(H.rx * 0.5, H.rx * 1.25), rand(-2, 2), 4, 3, true);
              const spikes = [];
              for (let j = 0; j < arc.length; j += 2) if (Math.random() < 0.15) spikes.push(arc[j], arc[j + 1] - 1, arc[j], arc[j + 1] - 2);
              st.arcs.pix.push(arc.concat(spikes));
            }
          }
        }
        if (o.crawl && (!st.crawl || X.t >= st.crawl.until)) { // trzaski skaczące po krawędzi sylwetki
          st.crawl = { until: X.t + rand(0.05, 0.1), arcs: [] };
          const n = Math.random() * (o.crawl + 1) | 0, e = Sil.edge;
          for (let i = 0; i < n && e.length; i++) {
            const j = ((Math.random() * e.length / 2) | 0) * 2;
            const dx = e[j] - Sil.fw / 2, dy = e[j + 1] - Sil.fh * 0.55;
            const len = Math.hypot(dx, dy) || 1, L = rand(4, 8);
            st.crawl.arcs.push({ x: e[j], y: e[j + 1], pix: boltPixels(0, 0, dx / len * L, dy / len * L, 3, 2, false) });
          }
        }
        if (o.zaps && (!st.zap || X.t >= st.zap.until)) {      // przeskoki: z powietrza w krawędź postaci
          const on = !st.zap || !st.zap.on;
          st.zap = { on, until: X.t + (on ? rand(0.08, 0.14) : rand(0.15, 0.5)), list: [] };
          if (on) {
            const n = 1 + (Math.random() * 2 | 0), e = Sil.edge;
            for (let i = 0; i < n && e.length; i++) {
              const j = ((Math.random() * e.length / 2) | 0) * 2;
              const dx = e[j] - Sil.fw / 2, dy = e[j + 1] - Sil.fh * 0.5;
              const len = Math.hypot(dx, dy) || 1, L = rand(10, 16);
              const sx = e[j] + dx / len * L, sy = e[j + 1] + dy / len * L;
              st.zap.list.push({ x: sx, y: sy, pix: boltPixels(0, 0, e[j] - sx, e[j + 1] - sy, 5, 3, false) });
            }
          }
        }
        if (o.lightning && !st.strike && Math.random() < X.dt * 2.5) st.flashX = rand(-14, 14);   // błyski wewnątrz chmury
        if (o.lightning && Math.random() < X.dt * 3) st.cloudFlash = Math.max(st.cloudFlash, rand(0.15, 0.35));
        if (o.orbit) st.orbitA = (st.orbitA || 0) + X.dt * o.orbit.speed;
      },
      under(ctx, X, st) {
        const H = X.H;
        if (st.shards) for (const s of st.shards) if (s.dy < 0) drawShard(ctx, X, s, o.shardColors);
        if (o.orbit) drawOrbit(ctx, X, st, true);
        if (!st.shock) return;
        for (const lag of [0, 0.12]) {                         // podwójna fala uderzeniowa
          const k = (X.t - st.shock.t0 - lag) / 0.48;
          if (k < 0 || k >= 1) continue;
          const rx = Math.round(H.rx + k * H.rx * 1.4), ry = Math.max(2, Math.round(rx / 3));
          const e = ellipse(rx, ry);
          for (let i = 0; i < e.n; i++) {
            if (hash2(i, 77 + lag * 100) < k * 0.9) continue;
            px(ctx, H.cx + e.xs[i], H.feetY + e.ys[i], lag ? o.glow : '#ffffff');
          }
        }
      },
      over(ctx, X, st) {
        const H = X.H, t = X.t;
        if (st.shards) for (const s of st.shards) if (s.dy >= 0) drawShard(ctx, X, s, o.shardColors);
        if (o.orbit) drawOrbit(ctx, X, st, false);
        if (o.arcs && st.arcs && st.arcs.on) {
          for (const arc of st.arcs.pix) {
            for (let i = 0; i < arc.length; i += 2) {
              const x = H.cx + arc[i], y = H.feetY + arc[i + 1];
              if (chk(x, y, 0)) px(ctx, x, y - 1, o.glow);
              px(ctx, x, y, '#ffffff');
            }
          }
        }
        if (o.crawl && st.crawl) {
          for (const a of st.crawl.arcs) {
            const ox = H.x + Math.round(a.x), oy = H.y + Math.round(a.y);
            for (let i = 0; i < a.pix.length; i += 2) {
              const x = ox + a.pix[i], y = oy + a.pix[i + 1];
              if (chk(x, y, 1)) px(ctx, x + 1, y, o.glow);
              px(ctx, x, y, '#ffffff');
            }
          }
        }
        if (o.zaps && st.zap && st.zap.on) {
          for (const z of st.zap.list) drawBoltPix(ctx, z.pix, H.x + Math.round(z.x), H.y + Math.round(z.y), '#ffffff', o.glow, o.outer);
        }
        if (!o.lightning) return;
        // chmura burzowa: kłęby z szumu fbm, jasny wierzch, ciemny spód, rozświetlana od środka przy piorunie
        const cx = H.cx, cy = H.headY - 13 + Math.round(Math.sin(t * 1.1) * 0.8);
        const fl = Math.max(st.cloudFlash || 0, st.strike ? 0.7 : 0);
        drawRain(ctx, X, cx, cy + 5, H.feetY);
        const cv = StormCloud.render(t, fl, st.strike ? 0 : (st.flashX || 0));
        ctx.drawImage(cv, cx - StormCloud.CX, cy - StormCloud.CY);
        if (st.strike) {                                       // piorun z chmurki w postać
          const s = st.strike;
          if (!s.pix || t >= s.regen) {
            const targetY = Math.round((H.headY + (H.feetY - H.headY) * 0.35) - (cy + 4));
            s.pix = boltPixels(0, 0, rand(-2, 2), targetY, 10, 4, false);
            const m = 2 * ((s.pix.length / 4) | 0);
            s.branch = boltPixels(s.pix[m], s.pix[m + 1], s.pix[m] + rand(-8, 8), s.pix[m + 1] + rand(4, 8), 4, 2, false);
            s.regen = t + 0.06;
          }
          drawBoltPix(ctx, s.pix, cx, cy + 4, '#ffffff', o.glow, o.outer);
          drawBoltPix(ctx, s.branch, cx, cy + 4, '#ffffff', o.glow, o.outer);
        }
      },
      spawn(X) {
        X.rate('star', o.starRate || 4, () => {
          const q = Math.random() < 0.6 ? X.body() : X.edge();
          X.emit(T_STAR8, q[0] + rand(-2, 2), q[1] + rand(-2, 2), 0, rand(-5, -1), rand(0.45, 0.8), pick([3, 3, 4]), pick(o.stars));
        });
        X.rate('x', 3, () => {
          const q = Math.random() < 0.5 ? X.body() : X.edge();
          X.emit(T_XSTAR, q[0] + rand(-3, 3), q[1] + rand(-3, 3), 0, rand(-4, -1), rand(0.4, 0.7), 1, o.stars[0]);
        });
        if (o.arcs || o.lightning) {
          X.rate('spark', 7, () => {
            const f = X.feet();
            X.emit(T_STREAK, f[0], f[1] - rand(0, 3), rand(-6, 6), rand(-22, -10), rand(0.2, 0.4), pick([2, 3]), pick(['#ffffff', o.stars[0], o.glow]));
          });
        }
        if (o.snow) {                                          // płatki śniegu opadające wokół postaci
          X.rate('snow', o.snow, () => {
            const H = X.H;
            const sx = rand(-1, 1), side = Math.abs(sx) < 0.45 ? 0.45 * Math.sign(sx || 1) : sx;   // nie na twarzy
            X.emit(T_FLAKE, H.camX + H.cx + side * 26, H.camY + rand(H.headY - 18, H.feetY - 6), rand(-4, 4), rand(10, 18), rand(0.9, 1.5), pick([1, 2, 2]), pick(['#ffffff', '#ffffff', '#dcf6ff']));
          });
        }
      }
    };
  }

  /** Lodowe odłamki krążące wokół postaci na wysokości pasa (tylna połowa za postacią). */
  function drawOrbit(ctx, X, st, back) {
    const H = X.H, n = 5, a0 = st.orbitA || 0;
    const rx = H.rx + 5, ry = Math.max(3, Math.round(rx / 3));
    const cy = Math.round(H.headY + (H.feetY - H.headY) * 0.55);
    for (let i = 0; i < n; i++) {
      const a = a0 + i * TAU / n;
      const s = Math.sin(a);
      if (back ? s >= 0 : s < 0) continue;
      const x = H.cx + Math.round(Math.cos(a) * rx), y = cy + Math.round(s * ry) + Math.round(Math.sin(X.t * 2 + i) * 1.2);
      drawCrystal(ctx, x, y, back);
      if (!back && hash2(i, (X.t * 5) | 0) < 0.15) px(ctx, x + 2, y - 3, '#ffffff');   // błysk
    }
  }

  const FIRE_VARIANTS = [
    makeFire({
      id: 'fire', name: 'Ogień: płomienie nad głową',
      core: '#fffbe0', band: ['#ffe45a', '#ffbe32', '#ff8a1e', '#e8501a'], haze: ['#b03418', '#8a2614', '#6a1c10'],
      ramp: ['#d8400f', '#ff7418', '#ffae2a', '#ffe45a', '#fffbe0'], embers: 'fire', reach: 17,
      flame: { deep: '#e62d28', mid: '#ff8101', core: '#ffe279' },
      sparks: ['#fff4c0', '#ffe080', '#ffffff'],
      ring: { fill: ['#ffb02a', '#ff7a1a', '#c03412'], line: '#ffd860', line2: '#fff2b0', pulse: '#ffc850' }
    }),
    makeFire({
      id: 'hellfire', name: 'Piekielny ogień: czerwień i czarny dym',
      core: '#ffd8a8', band: ['#ff7a30', '#e8381a', '#c82014', '#a01410'], haze: ['#5a0a0a', '#3a0606', '#220404'], hazeDense: 0.7,
      ramp: ['#4a0606', '#9a1410', '#e0301a', '#ff7a2a', '#ffd8a8'], embers: 'hell', reach: 19, speed: 1.15,
      flame: { deep: '#8a1010', mid: '#e0301a', core: '#ff9a3a', hot: '#ffd8a8' },
      sparks: ['#ff8a40', '#ffc890'], smoke: ['#2a0808', '#3a0c0c', '#160404'],
      ring: { fill: ['#e0301a', '#b81c12'], line: '#ff6a2a', line2: '#ffc890', pulse: '#c02810' }
    }),
    makeFire({
      id: 'bluefire', name: 'Niebieski ogień: chłodne płomienie',
      core: '#ffffff', band: ['#c8f4ff', '#7fd8ff', '#3a9cff', '#2a5ae0'], haze: ['#2440b0', '#1a3090', '#122266'],
      ramp: ['#1e3aa0', '#2f7cf0', '#5cc8ff', '#bff0ff', '#ffffff'], embers: 'blue', reach: 16,
      flame: { deep: '#2a50d8', mid: '#3aa0ff', core: '#bff0ff', hot: '#ffffff' },
      sparks: ['#ffffff', '#bff0ff', '#7fd8ff'],
      ring: { fill: ['#7fd8ff', '#3a9cff', '#1e3aa0'], line: '#c8f4ff', line2: '#ffffff', pulse: '#5cc8ff' }
    }),
    makeFire({
      id: 'goldfire', name: 'Złoty żar: iskry i złote gwiazdki',
      core: '#ffffff', band: ['#fff4b0', '#ffe070', '#ffc840', '#e8a020'], haze: ['#c08a20', '#8a6018', '#5a4010'], hazeDense: 0.4, thick: 2.6,
      ramp: ['#c87a10', '#ffb020', '#ffd860', '#fff2b0', '#ffffff'], embers: 'gold',
      reach: 12, speed: 0.85, flame: { deep: '#c87a10', mid: '#ffb020', core: '#fff2b0', hot: '#ffffff' },
      emberRate: 14, sparkRate: 9,
      sparks: ['#ffffff', '#fff4b0', '#ffe070'], stars: ['#fff4b0', '#ffd860', '#ffffff'],
      ring: { fill: ['#ffe070', '#ffc840', '#c08a20'], line: '#fff4b0', line2: '#ffffff', pulse: '#ffd860' }
    })
  ];

  const ICE_SHARDS = ['#4aa0e0', '#a8ecff', '#ffffff', '#c8f4ff'];
  const ICE_VARIANTS = [
    makeIce({
      id: 'storm', name: 'Burza: chmura i pioruny',
      pal: ['#ffffff', '#dcfbff', '#9eeaff', '#6fd0ff', '#48b0f0', '#4aa8e8'], glow: '#6cc8ff', outer: '#2f6fe0',
      lightning: true, shards: { n: 7, h: [5, 10] }, shardColors: ICE_SHARDS, arcs: true, crawl: 2, frost: 0.32,
      stars: ['#c8f4ff', '#9fe6ff'], ring: { line: '#f0fcff', frost: '#a8e4f8' }
    }),
    makeIce({
      id: 'frost', name: 'Mróz: śnieg i kryształy lodu',
      pal: ['#ffffff', '#eefcff', '#c4f0ff', '#8ad4f4', '#6cb8e8', '#9cd4f0'], glow: '#bfeeff', calm: true, crackle: 0.02, mist: 0.6, halo: 7,
      shards: { n: 9, h: [7, 13] }, shardColors: ['#3c86c8', '#c8f4ff', '#ffffff', '#e8fbff'], frost: 0.45, snow: 18,
      stars: ['#ffffff', '#dcf6ff'], starRate: 3, ring: { line: '#ffffff', frost: '#c8eefc' }
    }),
    makeIce({
      id: 'volt', name: 'Elektryczność: fioletowe wyładowania',
      pal: ['#ffffff', '#ece0ff', '#b896ff', '#8a64ff', '#5a7cff', '#5a4ae8'], glow: '#a080ff', outer: '#4a30c0', crackle: 0.05,
      arcs: true, crawl: 4, zaps: true,
      stars: ['#e0d0ff', '#a8c0ff'], ring: { line: '#e8deff' }
    }),
    makeIce({
      id: 'iceshards', name: 'Lodowe odłamki: krążące kryształy',
      pal: ['#ffffff', '#dcfbff', '#9eeaff', '#6fd0ff', '#48b0f0', '#4aa8e8'], glow: '#6cc8ff', calm: true, crackle: 0.01,
      orbit: { speed: 1.8 }, frost: 0.3, shards: { n: 5, h: [4, 7] }, shardColors: ICE_SHARDS, snow: 4,
      stars: ['#c8f4ff', '#ffffff'], ring: { line: '#f0fcff', frost: '#a8e4f8' }
    })
  ];

  /* ---------- Fabryka pozostałych żywiołów ----------
   * pal: 6 kolorów obrysu (rdzeń → poświata), wave: falujący zasięg poświaty, orbit: krążące obiekty (wzór pikselowy),
   * swirl: wirujące podmuchy, ripples: kręgi na ziemi, cracks: pęknięcia ziemi, halo: aureola, rays: promienie z góry,
   * emit: lista emiterów cząsteczek { type, rate, from, vx, vy, life, size, colors, layer, c2 }. */
  function drawPattern(ctx, pat, x, y, cols) {
    const ox = x - (pat[0].length >> 1), oy = y - (pat.length >> 1);
    for (let r = 0; r < pat.length; r++) {
      const row = pat[r];
      for (let i = 0; i < row.length; i++) if (row[i] !== '.') px(ctx, ox + i, oy + r, cols[row[i]]);
    }
  }
  const PAT = {
    rock: ['.ooo..', 'oaaabo', 'oaabbo', 'obbbco', '.occo.'],
    rockS: ['.ooo.', 'oaabo', 'obbco', '.oo..'],
    leaf: ['....aa', '...aab', '..aab.', '.aab..', 'aab...', 'c.....'],
    leafS: ['...aa', '..aab', '.aab.', 'c....']
  };

  function emitFrom(X, from) {
    const H = X.H;
    switch (from) {
      case 'body': return X.body();
      case 'feet': return X.feet();
      case 'ring': return X.ringPoint();
      case 'top': {
        const t = Sil.topEdge && Sil.topEdge.length ? Sil.topEdge : Sil.edge, i = ((Math.random() * t.length / 2) | 0) * 2;
        tmp2[0] = H.camX + H.x + t[i]; tmp2[1] = H.camY + H.y + t[i + 1]; return tmp2;
      }
      case 'above': tmp2[0] = H.camX + H.cx + rand(-16, 16); tmp2[1] = H.camY + H.headY - rand(4, 18); return tmp2;
      case 'around': {
        const s = Math.random() < 0.5 ? -1 : 1;
        tmp2[0] = H.camX + H.cx + s * rand(14, 26); tmp2[1] = H.camY + rand(H.headY - 6, H.feetY); return tmp2;
      }
      default: return X.edge();
    }
  }

  function makeElement(o) {
    const p = o.pal;
    const C = { core: rgba(p[0]), l1: rgba(p[1]), l2: rgba(p[2]), glow: glowTab(p[3], 210), crack: rgba(o.crackle && o.crackle.color || '#ffffff') };
    const halo = o.halo || 6;
    let cracks = null;
    return {
      id: o.id, name: o.name, group: o.group, fallback: [p[0], p[3]],
      prep(F) {
        F.halo = halo + 0.7 * Math.sin(F.t * TAU / 1.5);
        F.ph = o.flicker ? ((F.t * 6) | 0) & 1 : 0;
        F.seed = (F.t * 12) | 0;
      },
      shade(d, x, y, F) {
        let hl = F.halo;
        if (o.wave) hl += o.wave * Math.sin(y * 0.45 + x * (o.waveX || 0) - F.t * 5);
        if (d <= 1.01) return C.core;
        if (o.crackle && d > 1.5 && d <= hl && hash2(x * 31 + F.seed, y * 17) < o.crackle.p) return C.crack;
        if (d <= 2.01) return C.l1;
        if (d <= 3.01) return C.l2;
        return glowAt(C.glow, d, 3.01, hl);
      },
      ground(ctx, X) {
        const H = X.H, e = ellipse(H.rx, H.ry), t = X.t, r = o.ring;
        if (r.fill) {
          for (let i = 0; i < e.fn; i++) {
            const x = e.fx[i], y = e.fy[i];
            if (!chk(x, y, 0) || hash2(x * 5, y * 7) > r.density) continue;
            const v = noise2(x * 0.35 + t * (r.flow || 0.6), y * 0.6);
            px(ctx, H.cx + x, H.feetY + y, v > 0.5 ? r.fill[0] : r.fill[1]);
          }
        }
        if (r.dots) {                                          // kwiatki / kamyki rozsiane w pierścieniu
          for (let i = 0; i < e.fn; i += 7) {
            const x = e.fx[i], y = e.fy[i];
            if (hash2(x * 13, y * 11) < 0.25) px(ctx, H.cx + x, H.feetY + y, r.dots[(hash2(x, y * 3) * r.dots.length) | 0]);
          }
        }
        if (o.cracks) {                                        // pęknięcia ziemi (stałe), lekko żarzące się
          if (!cracks || cracks.rx !== H.rx) {
            cracks = { rx: H.rx, pix: [] };
            for (let c = 0; c < 6; c++) {
              const a = c / 6 * TAU + rand(-0.3, 0.3), L = H.rx * rand(0.7, 1.05);
              cracks.pix.push(boltPixels(0, 0, Math.cos(a) * L, Math.sin(a) * L / 3, 3, 3, false));
            }
          }
          const glow = 0.5 + 0.5 * Math.sin(t * 2);
          for (const arr of cracks.pix) for (let i = 0; i < arr.length; i += 2) {
            px(ctx, H.cx + arr[i], H.feetY + arr[i + 1], (i % 6 === 0 && glow > 0.6) ? o.cracks.glow : o.cracks.color);
          }
        }
        if (o.ripples) {                                       // rozchodzące się kręgi na wodzie
          for (let j = 0; j < 2; j++) {
            const k = ((t / o.ripples.period) + j * 0.5) % 1;
            const rx = Math.round(H.rx * (0.5 + k * 0.9)), ry = Math.max(2, Math.round(rx / 3));
            const e2 = ellipse(rx, ry);
            for (let i = 0; i < e2.n; i++) {
              if (hash2(i, ((t / o.ripples.period) + j * 0.5) | 0) < k * 0.85) continue;
              px(ctx, H.cx + e2.xs[i], H.feetY + e2.ys[i], o.ripples.color);
            }
          }
        }
        const off = (t * (r.spin || 6)) | 0;
        for (let i = 0; i < e.n; i++) {
          if (r.dash && (i + off) % 3 === 2) continue;
          px(ctx, H.cx + e.xs[i], H.feetY + e.ys[i], (r.line2 && i % 5 === 0) ? r.line2 : r.line);
        }
      },
      tick(X, st) {
        if (o.orbit) st.orbitA = (st.orbitA || 0) + X.dt * o.orbit.speed;
        if (o.swirl) st.swirlA = (st.swirlA || 0) + X.dt * o.swirl.speed;
      },
      under(ctx, X, st) {
        if (o.rays) drawRays(ctx, X, o.rays);
        if (o.halo2) drawHalo(ctx, X, o.halo2, true);
        if (o.orbit) drawOrbitPat(ctx, X, st, o.orbit, true);
        if (o.swirl) drawSwirl(ctx, X, st, o.swirl, true);
      },
      over(ctx, X, st) {
        if (o.orbit) drawOrbitPat(ctx, X, st, o.orbit, false);
        if (o.swirl) drawSwirl(ctx, X, st, o.swirl, false);
        if (o.halo2) drawHalo(ctx, X, o.halo2, false);
      },
      spawn(X) {
        for (const em of o.emit || []) {
          X.rate(em.key || ('e' + em.type), em.rate, () => {
            const q = emitFrom(X, em.from);
            X.emit(em.type, q[0] + rand(-2, 2), q[1] + rand(-2, 2), rand(em.vx[0], em.vx[1]), rand(em.vy[0], em.vy[1]),
              rand(em.life[0], em.life[1]), pick(em.size), pick(em.colors), em.layer === undefined ? OVER_L : em.layer, em.ay || 0, em.c2);
          });
        }
      }
    };
  }

  /** Krążące obiekty (kamienie, liście) – tylna połowa za postacią, przednia przed. */
  function drawOrbitPat(ctx, X, st, ob, back) {
    const H = X.H, a0 = st.orbitA || 0;
    const rx = H.rx + (ob.extra || 5), ry = Math.max(3, Math.round(rx / 3));
    const cy = Math.round(H.headY + (H.feetY - H.headY) * (ob.height || 0.55));
    for (let i = 0; i < ob.n; i++) {
      const a = a0 + i * TAU / ob.n, s = Math.sin(a);
      if (back ? s >= 0 : s < 0) continue;
      const x = H.cx + Math.round(Math.cos(a) * rx), y = cy + Math.round(s * ry) + Math.round(Math.sin(X.t * 2 + i * 1.7) * (ob.bob || 1.5));
      const pat = PAT[i % 2 && ob.patS ? ob.patS : ob.pat];
      drawPattern(ctx, pat, x, y, back ? ob.back : ob.cols);
    }
  }

  /** Wirujące podmuchy: łuki elips na kilku wysokościach z ditherowanym ogonem. */
  function drawSwirl(ctx, X, st, sw, back) {
    const H = X.H, span = H.feetY - H.headY;
    for (let i = 0; i < sw.n; i++) {
      const hf = 0.15 + 0.7 * i / Math.max(1, sw.n - 1);
      const cy = Math.round(H.headY + span * hf + Math.sin(X.t * 1.3 + i * 2) * 2);
      const rx = H.rx + 1 + i * 2 - (i === sw.n - 1 ? 3 : 0), ry = Math.max(2, Math.round(rx / 3.2));
      const a0 = (st.swirlA || 0) * (i & 1 ? -1 : 1) + i * 2.1;
      const L = 34;
      for (let s = 0; s < L; s++) {
        const a = a0 + s * 0.085, sn = Math.sin(a);
        if (back ? sn >= 0 : sn < 0) continue;
        const x = H.cx + Math.round(Math.cos(a) * rx), y = cy + Math.round(sn * ry);
        if (s < L * 0.4 && !chk(x, y, 0)) continue;           // ogon w ditheringu
        const head = s > L * 0.7;
        px(ctx, x, y, head ? sw.head : sw.color);
        if (head) px(ctx, x, y - 1, sw.color);                 // grubsze czoło podmuchu
      }
    }
  }

  /** Aureola nad głową (tylna połowa za postacią). */
  function drawHalo(ctx, X, hl, back) {
    const H = X.H, cy = H.headY - 4 + Math.round(Math.sin(X.t * 1.6) * 1);
    const e = ellipse(7, 2);
    for (let i = 0; i < e.n; i++) {
      const y = e.ys[i];
      if (back ? y >= 0 : y < 0) continue;
      px(ctx, H.cx + e.xs[i], cy + y, back ? hl.back : ((i + ((X.t * 8) | 0)) % 7 === 0 ? '#ffffff' : hl.color));
    }
  }

  /** Promienie światła z góry: ditherowane kolumny gęstniejące ku postaci. */
  function drawRays(ctx, X, ry) {
    const H = X.H, top = H.headY - 34, bot = H.headY + 4, fr = (X.t * 8) | 0;
    for (let i = 0; i < 3; i++) {
      const x0 = H.cx + Math.round(Math.sin(X.t * 0.6 + i * 2.1) * 9) - 1;
      const w = i === 1 ? 3 : 2;
      for (let y = top; y <= bot; y++) {
        const k = (y - top) / (bot - top);
        for (let dx = 0; dx < w; dx++) {
          const x = x0 + dx;
          if (!chk(x, y, 0) || hash2(x * 7 + fr, y) > k * 0.85) continue;
          px(ctx, x, y, k > 0.7 ? ry.bright : ry.color);
        }
      }
    }
  }

  const ROCK_COLS = { o: '#2a1c0c', a: '#dcbc90', b: '#9a7a54', c: '#64482c' };
  const ROCK_BACK = { o: '#24180c', a: '#7a6248', b: '#56402a', c: '#3c2c1c' };
  const LEAF_COLS = { a: '#c8ff80', b: '#5ac03e', c: '#8a6a30' };
  const LEAF_BACK = { a: '#5a9a40', b: '#2e6a26', c: '#4a3418' };

  const ELEMENT_VARIANTS = [
    makeElement({
      id: 'water', group: 'Żywioły', name: 'Woda: bąbelki i kręgi na wodzie',
      pal: ['#f0fdff', '#a8f0ff', '#4ad0f0', '#2aa0e0', '#1a70c0', '#2a8ad0'], wave: 1.2, mist: 0.6,
      ring: { line: '#c8f6ff', fill: ['#3aa8e8', '#1a70c0'], density: 0.5, flow: 1.2, dash: true },
      ripples: { color: '#e0faff', period: 1.6 },
      emit: [
        { key: 'bub', type: T_BUBBLE, rate: 7, from: 'around', vx: [-3, 3], vy: [-20, -12], life: [0.9, 1.4], size: [1, 2, 2], colors: ['#dff8ff', '#8ee8ff'] },
        { key: 'drop', type: T_STREAK, rate: 3, from: 'edge', vx: [-2, 2], vy: [22, 34], life: [0.35, 0.6], size: [2], colors: ['#8ee8ff', '#dff8ff'] }
      ]
    }),
    makeElement({
      id: 'earth', group: 'Żywioły', name: 'Ziemia: krążące kamienie i pęknięcia',
      pal: ['#f4dcaa', '#c8a060', '#9a7444', '#6e5232', '#4e3a22', '#5e4630'], mist: 0.55,
      ring: { line: '#b08a58', fill: ['#6e5232', '#4e3a22'], density: 0.55, flow: 0.2, dots: ['#8a8a80', '#a89a80', '#6a6458'] },
      cracks: { color: '#2a1c0c', glow: '#ff9a3a' },
      orbit: { n: 5, speed: 1.0, height: 0.6, extra: 8, pat: 'rock', patS: 'rockS', cols: ROCK_COLS, back: ROCK_BACK, bob: 2 },
      emit: [
        { key: 'dust', type: T_PUFF, rate: 5, from: 'feet', vx: [-8, 8], vy: [-8, -3], life: [0.7, 1.1], size: [2, 3], colors: ['#8a7050', '#6a5438', '#a08660'], layer: UNDER_L },
        { key: 'peb', type: T_PIX, rate: 3, from: 'ring', vx: [-4, 4], vy: [-26, -16], life: [0.4, 0.6], size: [1, 2], colors: ['#7a5c3c', '#a08060'], ay: 70 }
      ]
    }),
    makeElement({
      id: 'wind', group: 'Żywioły', name: 'Wiatr: wirujące podmuchy',
      pal: ['#ffffff', '#ecfff6', '#c0f2de', '#8edcc4', '#6cc4ac', '#a4e6d2'], wave: 1.4, waveX: 0.3, mist: 0.5,
      ring: { line: '#eafff6', dash: true, spin: 14 },
      swirl: { n: 3, speed: 4.2, color: '#e8fff6', head: '#ffffff' },
      emit: [
        { key: 'gust', type: T_DASH, rate: 14, from: 'around', vx: [40, 60], vy: [-6, -2], life: [0.3, 0.5], size: [4, 5, 6], colors: ['#ffffff', '#d8fff0'] },
        { key: 'gust2', type: T_DASH, rate: 10, from: 'around', vx: [-60, -40], vy: [-6, -2], life: [0.3, 0.5], size: [4, 5], colors: ['#ffffff', '#c0f2de'] },
        { key: 'leafw', type: T_LEAF, rate: 1.5, from: 'around', vx: [-30, 30], vy: [-14, -6], life: [0.8, 1.2], size: [1], colors: ['#a8ec70'], c2: '#4aa83a' }
      ]
    }),
    makeElement({
      id: 'nature', group: 'Żywioły', name: 'Natura: liście i kwiaty',
      pal: ['#fbffe0', '#cff088', '#86d84a', '#56b034', '#3a8a2a', '#4a9a34'], mist: 0.6,
      ring: { line: '#a8e070', fill: ['#56b034', '#3a8a2a'], density: 0.6, flow: 0.3, dots: ['#ff9ad0', '#fff27a', '#ffffff', '#b890ff'] },
      orbit: { n: 4, speed: 1.3, height: 0.45, extra: 7, pat: 'leaf', patS: 'leafS', cols: LEAF_COLS, back: LEAF_BACK, bob: 2 },
      emit: [
        { key: 'leaf', type: T_LEAF, rate: 7, from: 'above', vx: [-4, 4], vy: [10, 16], life: [1.4, 2], size: [1], colors: ['#8ee060', '#c8e050', '#e8c040'], c2: '#3c7a28' },
        { key: 'pollen', type: T_PIX, rate: 5, from: 'edge', vx: [-4, 4], vy: [-14, -6], life: [0.7, 1.1], size: [1], colors: ['#fff8a0', '#ffffff', '#ffd0f0'] }
      ]
    }),
    makeElement({
      id: 'poison', group: 'Żywioły', name: 'Trucizna: kwaśna zieleń i fioletowe opary',
      pal: ['#f4ffd0', '#d8ff50', '#a0e020', '#8a48c0', '#5e2a90', '#7a38b0'], flicker: true, mist: 0.75, halo: 6.5, wave: 0.8,
      ring: { line: '#c8f040', fill: ['#8a48c0', '#a0e020'], density: 0.65, flow: 1, line2: '#e8ff90' },
      emit: [
        { key: 'bub', type: T_BUBBLE, rate: 6, from: 'ring', vx: [-2, 2], vy: [-16, -8], life: [0.7, 1.1], size: [1, 2], colors: ['#d8ff50', '#c080ff'] },
        { key: 'fume', type: T_PUFF, rate: 6, from: 'edge', vx: [-5, 5], vy: [-12, -6], life: [0.9, 1.3], size: [2, 3], colors: ['#7a38b0', '#5e2a90', '#9a58d0'], layer: UNDER_L, c2: '#d8ff50' },
        { key: 'drip', type: T_STREAK, rate: 4, from: 'body', vx: [0, 0], vy: [18, 28], life: [0.4, 0.7], size: [2, 3], colors: ['#a8f040', '#c8ff60'] }
      ]
    }),
    makeElement({
      id: 'shadow', group: 'Żywioły', name: 'Mrok: czarno-fioletowy dym',
      pal: ['#120818', '#2a1038', '#4a1c64', '#3a1450', '#24102e', '#2c0e3a'], flicker: true, mist: 0.8, halo: 7, wave: 1,
      crackle: { p: 0.02, color: '#c070ff' },
      ring: { line: '#7a34a8', fill: ['#2a1038', '#120818'], density: 0.8, flow: 0.4 },
      emit: [
        { key: 'smk', type: T_PUFF, rate: 9, from: 'edge', vx: [-6, 6], vy: [-14, -6], life: [0.9, 1.4], size: [2, 3, 3], colors: ['#1a0a24', '#2a1038', '#0c0610'], layer: UNDER_L, c2: '#c070ff' },
        { key: 'smk2', type: T_PUFF, rate: 3, from: 'top', vx: [-4, 4], vy: [-18, -10], life: [1, 1.4], size: [2, 3], colors: ['#1a0a24', '#2a1038'], layer: OVER_L },
        { key: 'spk', type: T_XSTAR, rate: 2, from: 'edge', vx: [-2, 2], vy: [-6, -2], life: [0.4, 0.7], size: [1], colors: ['#c070ff', '#e0a0ff'] }
      ]
    }),
    makeElement({
      id: 'light', group: 'Żywioły', name: 'Światło: aureola i promienie',
      pal: ['#ffffff', '#fffbe0', '#fff0a0', '#ffe070', '#f0c040', '#ffe898'], mist: 0.55, halo: 6.5,
      ring: { line: '#fff4b0', line2: '#ffffff', fill: ['#fff0a0', '#ffe070'], density: 0.35, flow: 0.8 },
      halo2: { color: '#ffe070', back: '#c8a030' }, rays: { color: '#fff2b0', bright: '#ffffff' },
      emit: [
        { key: 'st8', type: T_STAR8, rate: 3, from: 'body', vx: [0, 0], vy: [-6, -2], life: [0.5, 0.8], size: [3, 3, 4], colors: ['#fff4b0', '#ffe070'] },
        { key: 'feat', type: T_LEAF, rate: 2, from: 'above', vx: [-3, 3], vy: [8, 12], life: [1.4, 2], size: [1], colors: ['#ffffff'], c2: '#e8dcb8' },
        { key: 'mote', type: T_PIX, rate: 6, from: 'around', vx: [-2, 2], vy: [-12, -5], life: [0.8, 1.2], size: [1], colors: ['#fffbe0', '#ffffff', '#ffe070'] }
      ]
    })
  ];
  // Tęcza: poziomy jasności dla warstw obrysu
  const RB = [hueTable(100, 82, 255), hueTable(100, 64, 255), hueTable(95, 54, 245), hueTable(90, 50, 215)];
  const RBG = [null];                                          // poświata tęczy: odcienie × poziomy przezroczystości
  for (let k = 1; k <= GL; k++) RBG.push(hueTable(95, 58, Math.round(200 * k / GL)));

  /** Wspólne: pierścień „wznoszący się” – tylna połowa pod postacią, przednia nad. */
  function drawRisingRing(ctx, X, ring, front) {
    const H = X.H;
    const k = (X.t - ring.t0) / ring.dur;
    if (k < 0 || k >= 1) return;
    const span = H.feetY - H.headY + 3;
    const cy = Math.round(H.feetY - span * k);
    const rx = Math.round(H.rx * (1 - 0.12 * k)), ry = Math.max(2, Math.round(rx / 3.3));
    const e = ellipse(rx, ry);
    const fade = k > 0.7 ? (k - 0.7) / 0.3 : 0;
    for (let i = 0; i < e.n; i++) {
      const y = e.ys[i];
      if (front ? y < 0 : y >= 0) continue;
      if (fade && hash2(i, ring.id) < fade) continue;
      px(ctx, H.cx + e.xs[i], cy + y, (i % 6 === 0) ? '#ffb8f4' : '#ffffff');
    }
  }

  const AURAS = [
    {
      id: 'arcane',
      name: 'Arkana: wznoszące się pierścienie', group: 'Magia',
      fallback: ['#ffd8ff', '#c050ff'],
      prep(F) {
        F.pulse = 0.5 + 0.5 * Math.sin(F.t * TAU / 1.6);
        F.halo = 5.3 + 1.1 * F.pulse;
        F.ph = 0;
      },
      shade(d, x, y, F) {
        if (d <= 1.01) return F.pulse > 0.55 ? A.core1 : A.core2;
        if (d <= 2.01) return A.mag;
        if (d <= 2.9) return A.vio;
        return glowAt(A.glow, d, 2.9, F.halo);
      },
      ground(ctx, X) {
        const H = X.H, e = ellipse(H.rx, H.ry), t = X.t;
        for (let i = 0; i < e.fn; i++) {                      // wnętrze: ditherowane, wędrujące „runy”
          const x = e.fx[i], y = e.fy[i];
          if (!chk(x, y, 0)) continue;
          const a = Math.atan2(y * 3, x);
          const v = Math.sin(a * 4 - t * 3) + 0.6 * (noise2(x * 0.5 + t * 2, y * 0.8) - 0.5);
          if (v < -0.2) continue;
          px(ctx, H.cx + x, H.feetY + y, v > 0.55 ? '#ff8af0' : '#a24ce8');
        }
        for (let i = 0; i < e.n; i++) px(ctx, H.cx + e.xs[i], H.feetY + e.ys[i], '#f6e8ff');
      },
      tick(X, st) {
        if (!st.rings) { st.rings = []; st.next = X.t + 0.2; st.id = 0; }
        if (X.t >= st.next) { st.rings.push({ t0: X.t, dur: 1.25, id: ++st.id }); st.next = X.t + 1.45; }
        while (st.rings.length && X.t - st.rings[0].t0 > st.rings[0].dur) st.rings.shift();
      },
      under(ctx, X, st) { if (st.rings) for (const r of st.rings) drawRisingRing(ctx, X, r, false); },
      over(ctx, X, st) { if (st.rings) for (const r of st.rings) drawRisingRing(ctx, X, r, true); },
      spawn(X) {
        X.rate('star', 6, () => {
          const p = Math.random() < 0.55 ? X.body() : X.edge();
          X.emit(T_STAR, p[0] + rand(-2, 2), p[1] + rand(-2, 2), rand(-3, 3), rand(-10, -3), rand(0.5, 0.9), pick([2, 2, 3]),
            pick(['#ffffff', '#c8ffff', '#ffb0f0', '#e8a0ff']));
        });
        X.rate('tri', 1.8, () => {
          const p = X.edge(), s = p[0] < X.H.camX + X.H.cx ? -1 : 1;
          X.emit(T_TRI, p[0] + s * rand(4, 9), p[1] + rand(-3, 3), s * rand(4, 9), rand(-6, -1), rand(0.6, 1), 1, pick(['#ff9ae6', '#ffc8f4']));
        });
        X.rate('x', 1.5, () => {
          const p = X.edge(), s = p[0] < X.H.camX + X.H.cx ? -1 : 1;
          X.emit(T_XSTAR, p[0] + s * rand(5, 11), p[1] + rand(-3, 3), 0, rand(-6, -2), rand(0.5, 0.8), 1, '#ffc0f0');
        });
        X.rate('o', 0.6, () => {
          const H = X.H;
          X.emit(T_ORING, H.camX + H.cx + pick([-1, 1]) * rand(7, 12), H.camY + H.headY + rand(-2, 4), 0, rand(-5, -2), rand(0.7, 1.1), 1, '#e070ff');
        });
      }
    },
    {
      id: 'rainbow',
      name: 'Tęcza: kolory płynące po spektrum', group: 'Magia',
      fallback: ['#ffffff', '#ff60c0'],
      prep(F) {
        F.hue = (F.t / 2.6 * 360) % 360;
        F.halo = 5.2 + 0.8 * Math.sin(F.t * TAU / 1.4);
      },
      shade(d, x, y, F) {
        const h = F.hue + ((y - Sil.P) / Sil.fh) * 100;      // góra i dół sylwetki w innych odcieniach
        if (d <= 1.01) return RB[0][hueIdx(h)];
        if (d <= 2.01) return RB[1][hueIdx(h + 35)];
        if (d <= 2.9) return RB[2][hueIdx(h + 70)];
        if (d > F.halo) return null;
        const k = Math.ceil(GL * (F.halo - d) / (F.halo - 2.9));
        return k > 0 ? RBG[k > GL ? GL : k][hueIdx(h + 100)] : null;
      },
      ground(ctx, X) {
        const H = X.H, e = ellipse(H.rx, H.ry), rot = X.t * 120;
        for (let i = 0; i < e.n; i++) {                      // kolorowe kreski obracające się wokół
          if ((i + ((X.t * 10) | 0)) % 3 === 2) continue;
          const a = Math.atan2(e.ys[i] * 3, e.xs[i]) * 180 / Math.PI;
          px(ctx, H.cx + e.xs[i], H.feetY + e.ys[i], hsl(a + rot, 100, 66));
        }
      },
      spawn(X) {
        const h = (X.t / 2.6 * 360) % 360;
        X.rate('star', 7, () => {
          const p = Math.random() < 0.4 ? X.body() : (Math.random() < 0.5 ? X.edge() : X.ringPoint());
          X.emit(T_STAR, p[0] + rand(-3, 3), p[1] + rand(-2, 2), rand(-3, 3), rand(-9, -2), rand(0.55, 0.95), pick([2, 3, 3]),
            pick(['#fff6b0', '#ffc8f0', '#c8fff0', '#ffffff', hsl(h + rand(-40, 40), 100, 82)]));
        });
      }
    },
    ...FIRE_VARIANTS,
    ...ICE_VARIANTS,
    ...ELEMENT_VARIANTS
  ];
  const auraById = (id) => AURAS.find((a) => a.id === id) || null;

  /* =====================================================================
   * 6. STAN KLATKI I RYSOWANIE
   * ===================================================================== */
  const R = {
    t: 0, dt: 0.016, last: 0, active: false, disabled: false,
    H: null, order: 0, aura: null, auraId: null, st: {}, acc: {},
    prevRx: null, prevRy: null, movingT: 0, mapId: undefined,
    topS: null, feetS: null,
    errCount: 0, errWindow: 0, errLogged: 0
  };
  const F = { t: 0 };                                   // dane klatki dla shade/prep

  function reportError(where, e) {
    const now = performance.now();
    if (now - R.errWindow > 5000) { R.errWindow = now; R.errCount = 0; }
    R.errCount++;
    if (R.errLogged < 5) { R.errLogged++; console.warn(LOG, where, e); }
    if (R.errCount > 60 && !R.disabled) {
      R.disabled = true;
      Particles.clear();
      console.warn(LOG, 'zbyt wiele błędów – efekty wyłączone do przeładowania strony.');
      UI.status('Błąd – efekty wyłączone do przeładowania (szczegóły w konsoli F12).');
    }
  }

  function resetScene() {
    Particles.clear();
    R.st = {}; R.acc = {};
    R.topS = R.feetS = null;
    Sil.reset();
  }

  /** Klatka sprite'a dokładnie tak, jak wybiera ją hero.drawIcon(). */
  function heroFrame(h) {
    const bgY = typeof h.getBgY === 'function' ? h.getBgY() : 0;
    const sx = (h.frame || 0) * h.fw;
    if (h.img || h.staticAnimation) return { img: h.img || h.sprite, sx, sy: bgY };
    if (h.sprite && h.activeFrame !== undefined && h.frames && h.frames.length > 0) {
      return { img: h.sprite, sx, sy: bgY + h.activeFrame * h.fh * 4 };
    }
    return null;
  }

  // Kontekst przekazywany aurom (jeden obiekt, bez alokacji co klatkę).
  const tmp2 = [0, 0];
  const X = {
    t: 0, dt: 0, I: 1, H: null, F,
    /** Losowy punkt krawędzi sylwetki (świat). */
    edge() {
      const e = Sil.edge, H = X.H, i = ((Math.random() * (e.length / 2)) | 0) * 2;
      tmp2[0] = H.camX + H.x + e[i]; tmp2[1] = H.camY + H.y + e[i + 1];
      return tmp2;
    },
    /** Losowy punkt na postaci (świat). */
    body() {
      const e = Sil.body, H = X.H, i = ((Math.random() * (e.length / 2)) | 0) * 2;
      tmp2[0] = H.camX + H.x + e[i]; tmp2[1] = H.camY + H.y + e[i + 1];
      return tmp2;
    },
    /** Losowy punkt przy stopach (świat). */
    feet() {
      const H = X.H;
      tmp2[0] = H.camX + H.cx + rand(-H.rx * 0.8, H.rx * 0.8);
      tmp2[1] = H.camY + H.feetY + rand(-1, 1);
      return tmp2;
    },
    /** Losowy punkt na pierścieniu pod stopami (świat). */
    ringPoint() {
      const H = X.H, a = Math.random() * TAU;
      tmp2[0] = H.camX + H.cx + Math.cos(a) * H.rx;
      tmp2[1] = H.camY + H.feetY + Math.sin(a) * H.ry;
      return tmp2;
    },
    emit: (type, x, y, vx, vy, life, size, color, layer, ay, c2) => Particles.spawn(type, x, y, vx, vy, life, size, color, layer, ay, c2),
    rate(key, perSec, fn) {
      let a = (R.acc[key] || 0) + perSec * X.dt;
      if (a > 5) a = 5;
      while (a >= 1) { a--; fn(); }
      R.acc[key] = a;
    }
  };

  /** Wołane raz na klatkę gry, zanim gra narysuje scenę. Zwraca true, gdy mamy co rysować. */
  function tick() {
    R.active = false;
    if (R.disabled) return false;
    const aura = auraById(S.aura);
    if (!aura || !S.enabled) { if (Particles.count()) Particles.clear(); return false; }

    const E = W.Engine, h = E && E.hero;
    if (!h || !h.imgLoaded || !(h.fw > 0) || !(h.fh > 0) || !E.map || !E.map.offset) return false;
    if (typeof W.checkBattleWindowActive === 'function' && W.checkBattleWindowActive()) return false;
    if (E.rajCharacterHide && typeof E.rajCharacterHide.checkHideObject === 'function' && E.rajCharacterHide.checkHideObject(h)) return false;
    const fr = heroFrame(h);
    if (!fr || !fr.img) return false;
    const rx = +h.rx, ry = +h.ry;
    if (!isFinite(rx) || !isFinite(ry)) return false;

    const now = performance.now();
    const dt = clamp(R.last ? (now - R.last) / 1000 : 0.016, 0, 0.1);
    R.last = now; R.t += dt; R.dt = dt;

    // Zmiana mapy / teleport / zmiana aury → czysta scena.
    const mapId = E.map.d && E.map.d.id;
    if (R.mapId !== undefined && mapId !== R.mapId) resetScene();
    R.mapId = mapId;
    if (R.prevRx !== null) {
      const d = Math.abs(rx - R.prevRx) + Math.abs(ry - R.prevRy);
      if (d > 3) resetScene();
      else if (d > 0.002) R.movingT = 0.15;
    }
    R.prevRx = rx; R.prevRy = ry;
    R.movingT = Math.max(0, R.movingT - dt);
    if (R.auraId !== aura.id) { R.auraId = aura.id; R.st = {}; R.acc = {}; Particles.clear(); }

    // Geometria – to samo, co liczy gra w hero.drawIcon().
    const fw = h.fw, fh = h.fh;
    const halffw = h.halffw != null ? h.halffw : fw / 2;
    const worldLeft = rx * 32 + 16 - halffw + (h.ofsetX || 0) + (h.leftPosMod || 0);
    const worldTop = ry * 32 - fh + 32;
    let left, top;
    if (typeof h.getCharacterLeft === 'function' && typeof h.getCharacterTop === 'function') {
      left = h.getCharacterLeft(); top = h.getCharacterTop();
    } else {
      const sh = E.mapShift && typeof E.mapShift.getShift === 'function' ? E.mapShift.getShift() : [0, 0];
      left = worldLeft - E.map.offset[0] - sh[0];
      top = worldTop - E.map.offset[1] - sh[1];
    }
    if (!isFinite(left) || !isFinite(top)) return false;

    Sil.update(fr.img, fr.sx, fr.sy, fw, fh);
    const bb = Sil.bbox;
    const k = Math.min(1, dt * 8);
    R.topS = R.topS === null ? bb.minY : R.topS + (bb.minY - R.topS) * k;
    R.feetS = R.feetS === null ? bb.maxY : R.feetS + (bb.maxY - R.feetS) * k;

    const x = Math.round(left), y = Math.round(top);
    const ringRx = clamp(Math.round((bb.maxX - bb.minX + 1) * 0.62) + 3, 12, 32);
    R.H = {
      x, y, fw, fh, camX: worldLeft - left, camY: worldTop - top,
      cx: x + Math.round(fw / 2), headY: y + Math.round(R.topS), feetY: y + Math.round(R.feetS) + 1,
      rx: ringRx, ry: Math.max(3, Math.round(ringRx / 3))
    };
    R.order = typeof h.getOrder === 'function' ? h.getOrder() : ry + 0.5;
    R.aura = aura;

    X.t = R.t; X.dt = dt; X.I = clamp(+S.intensity || 1, 0.2, 1); X.H = R.H;
    F.t = R.t;
    if (aura.prep) aura.prep(F, X);
    if (S.particles && aura.spawn) aura.spawn(X, R.st);
    if (aura.tick) aura.tick(X, R.st);
    if (S.trail && R.movingT > 0) {
      X.rate('trail', 16, () => {
        const f = X.feet();
        X.emit(T_SMOKE, f[0] + rand(-3, 3), f[1] - rand(1, 8), rand(-4, 4), rand(-6, -1), rand(0.8, 1.1), pick([3, 4]),
          pick(['#2a1838', '#3d2158', '#4a2766']), UNDER_L);
      });
    }
    Particles.update(dt);
    R.active = true;
    return true;
  }

  function drawOutline(ctx, aura, H) {
    if (!Sil.ready) return;
    const P = Sil.P;
    if (Sil.readable) {
      ctx.drawImage(Sil.render(aura.shade, F), H.x - P, H.y - P);
    } else {
      ctx.drawImage(Sil.tinted(Sil.thick, aura.fallback[1]), H.x - P, H.y - P);
      ctx.drawImage(Sil.tinted(Sil.thin, aura.fallback[0]), H.x - P, H.y - P);
    }
  }

  // Pierścień na ziemi: rysowany do małego bufora najwyżej 30×/s, potem jeden drawImage co klatkę.
  const ground = { cv: document.createElement('canvas'), t: -1, aura: null, rx: 0, ry: 0 };
  ground.ctx = ground.cv.getContext('2d');
  function drawGround(ctx, aura, H) {
    const mx = H.rx + 10, my = H.ry + 6, w = mx * 2 + 1, h = my * 2 + 1;
    const g = ground;
    if (g.aura !== aura || g.rx !== H.rx || g.ry !== H.ry || R.t - g.t >= 1 / 30 || R.t < g.t) {
      if (g.cv.width !== w || g.cv.height !== h) { g.cv.width = w; g.cv.height = h; } else { g.ctx.setTransform(1, 0, 0, 1, 0, 0); g.ctx.clearRect(0, 0, w, h); }
      g.ctx.setTransform(1, 0, 0, 1, mx - H.cx, my - H.feetY);   // aura rysuje we współrzędnych ekranu
      aura.ground(g.ctx, X, R.st);
      g.aura = aura; g.rx = H.rx; g.ry = H.ry; g.t = R.t;
    }
    ctx.drawImage(g.cv, H.cx - mx, H.feetY - my);
  }

  function beginPixels(ctx) {
    lastFill = null;
    ctx.imageSmoothingEnabled = false;
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    ctx.globalAlpha = X.I;
  }

  // Obiekty wstawiane do renderera gry (interfejs jak obiekty gry: getOrder + draw(ctx)).
  const UNDER = {
    rx: 0, ry: 0,
    getAlwaysDraw: () => true,
    getOrder: () => R.order - 0.001,
    draw(ctx) {
      if (!R.active || !R.H) return;
      ctx.save();
      try {
        beginPixels(ctx);
        Particles.draw(ctx, UNDER_L, R.H.camX, R.H.camY, X.I);
        ctx.globalAlpha = X.I;
        if (S.ring && R.aura.ground) drawGround(ctx, R.aura, R.H);
        drawOutline(ctx, R.aura, R.H);
        if (R.aura.under) R.aura.under(ctx, X, R.st);
      } catch (e) { reportError('rysowanie (pod postacią)', e); } finally { ctx.restore(); lastFill = null; }
    }
  };
  const OVER = {
    rx: 0, ry: 0,
    getAlwaysDraw: () => true,
    getOrder: () => R.order + 0.001,
    draw(ctx) {
      if (!R.active || !R.H) return;
      ctx.save();
      try {
        beginPixels(ctx);
        if (R.aura.over) R.aura.over(ctx, X, R.st);
        Particles.draw(ctx, OVER_L, R.H.camX, R.H.camY, X.I);
      } catch (e) { reportError('rysowanie (nad postacią)', e); } finally { ctx.restore(); lastFill = null; }
    }
  };

  function frameTick() {
    try {
      if (!tick()) return false;
      UNDER.rx = OVER.rx = R.prevRx; UNDER.ry = OVER.ry = R.prevRy;
      return true;
    } catch (e) { reportError('klatka', e); R.active = false; return false; }
  }

  /* =====================================================================
   * 7. PODPIĘCIE POD GRĘ
   * ===================================================================== */
  let hookMode = null;

  function onAddToRenderer() {
    if (!frameTick()) return;
    try { W.Engine.renderer.add(UNDER, OVER); } catch (e) { reportError('renderer.add', e); }
  }

  let hookTimer = 0;
  function installApi() {
    const E = W.Engine, API = W.API;
    const ev = E && E.apiData && E.apiData.CALL_DRAW_ADD_TO_RENDERER;
    if (!ev || !API || typeof API.addCallbackToEvent !== 'function') return false;
    API.addCallbackToEvent(ev, onAddToRenderer);
    return true;
  }

  /** Pełne odłączenie (konsola: __mgaAury.destroy()). */
  function uninstall() {
    R.disabled = true;
    Particles.clear();
    try {
      const ev = W.Engine && W.Engine.apiData && W.Engine.apiData.CALL_DRAW_ADD_TO_RENDERER;
      if (hookMode === 'api' && ev && W.API && W.API.removeCallbackFromEvent) W.API.removeCallbackFromEvent(ev, onAddToRenderer);
    } catch (e) { /* ignore */ }
    clearInterval(hookTimer);
    try {
      const h = W.Engine && W.Engine.hero;
      if (h && h.getDrawableList && h.getDrawableList.__mga) h.getDrawableList = h.getDrawableList.__orig;
    } catch (e) { /* ignore */ }
  }

  // Zapas: gdyby zdarzenie API zniknęło – dokładamy obiekty do listy, którą gra i tak dodaje do renderera.
  function ensureHeroHook() {
    try {
      const h = W.Engine && W.Engine.hero;
      if (!h || typeof h.getDrawableList !== 'function' || h.getDrawableList.__mga) return;
      const orig = h.getDrawableList;
      const wrapped = function () {
        const list = orig.apply(this, arguments);
        if (Array.isArray(list) && frameTick()) list.push(UNDER, OVER);
        return list;
      };
      wrapped.__mga = true;
      wrapped.__orig = orig;
      h.getDrawableList = wrapped;
    } catch (e) { reportError('hook', e); }
  }

  function install() {
    try {
      if (installApi()) { hookMode = 'api'; return; }
    } catch (e) { console.warn(LOG, 'API.addCallbackToEvent nie zadziałało, używam zapasowego podpięcia.', e); }
    hookMode = 'hook';
    ensureHeroHook();
    hookTimer = setInterval(ensureHeroHook, 1000);
  }

  /* =====================================================================
   * 8. UI: ustawienia w Centrum dodatków (wspólny przycisk-widżet „Dodatki”) + skrót klawiszowy
   * ===================================================================== */
  let statusMsg = '';
  const UI = {
    status(msg) { statusMsg = msg || ''; UI.sync(); },
    sync() { const h = W.MargonemDodatki; if (h && h.refresh) h.refresh(); }
  };

  function renderSettings(box) {
    const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

    const fSel = mk('label', 'mgd-field');
    fSel.appendChild(mk('span', null, 'Aura'));
    const sel = mk('select');
    const groups = {};                                      // grupy w liście: Magia, Ogień, Lód i błyskawice, Żywioły
    AURAS.forEach((a) => {
      const g = a.group || 'Inne';
      if (!groups[g]) { groups[g] = document.createElement('optgroup'); groups[g].label = g; sel.appendChild(groups[g]); }
      const o = mk('option', null, a.name); o.value = a.id;
      groups[g].appendChild(o);
    });
    sel.value = auraById(S.aura) ? S.aura : AURAS[0].id;
    sel.addEventListener('change', () => { S.aura = sel.value; S.enabled = true; saveSettings(); UI.sync(); });
    fSel.appendChild(sel);

    const fRng = mk('label', 'mgd-field');
    fRng.appendChild(mk('span', null, 'Intensywność'));
    const rng = mk('input'); rng.type = 'range'; rng.min = '20'; rng.max = '100'; rng.step = '5';
    rng.value = String(Math.round(clamp(+S.intensity || 1, 0.2, 1) * 100));
    const val = mk('span', 'mgd-val', rng.value + '%');
    rng.addEventListener('input', () => { S.intensity = (+rng.value) / 100; val.textContent = rng.value + '%'; saveSettings(); });
    fRng.append(rng, val);

    box.append(fSel, fRng);
    [['particles', 'Cząsteczki'], ['ring', 'Pierścień na ziemi'], ['trail', 'Ślad cienia przy ruchu']].forEach(([k, label]) => {
      const c = mk('label', 'mgd-check');
      const cb = mk('input'); cb.type = 'checkbox'; cb.checked = !!S[k];
      cb.addEventListener('change', () => { S[k] = cb.checked; saveSettings(); });
      c.append(cb, document.createTextNode(label));
      box.appendChild(c);
    });
    if (detectChar()) {                                     // zapis per postać
      const c = mk('label', 'mgd-check');
      const cb = mk('input'); cb.type = 'checkbox'; cb.checked = Char.own;
      cb.addEventListener('change', () => { setCharOwn(cb.checked); UI.sync(); });
      c.append(cb, document.createTextNode('Zapisz osobno dla postaci ' + (Char.nick || 'tej postaci')));
      box.appendChild(c);
      box.appendChild(mk('div', 'mgd-note', Char.own
        ? 'Ta postać ma własną aurę i ustawienia. Odznacz, by wrócić do wspólnych.'
        : 'Ustawienia wspólne dla wszystkich postaci bez własnego zapisu.'));
    }
    box.appendChild(mk('div', 'mgd-note', 'Alt+A – następna aura · Alt+Shift+A – okno Dodatki'));
    if (statusMsg) { const s = mk('div', 'mgd-note', statusMsg); s.style.color = '#ff9a9a'; box.appendChild(s); }
  }

  function registerInHub() {
    (W.MargonemDodatki = W.MargonemDodatki || { queue: [], register(d) { this.queue.push(d); } }).register({
      id: 'aury', order: 20, icon: '✦',
      name: 'Aury postaci',
      description: 'Pixel-artowe aury wokół Twojej postaci (17 do wyboru).',
      isEnabled: () => !!S.enabled,
      setEnabled: (v) => { S.enabled = !!v; saveSettings(); if (!v) Particles.clear(); },
      renderSettings
    });
  }

  function isTyping(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') return !/^(checkbox|radio|range|button|submit|reset|color)$/i.test(el.type || '');
    return false;
  }

  function cycleAura() {
    const ids = AURAS.map((a) => a.id);
    if (!S.enabled) S.enabled = true;                       // wyłączony dodatek: Alt+A go włącza
    else S.aura = ids[(ids.indexOf(S.aura) + 1) % ids.length];
    saveSettings();
    UI.sync();
  }

  let keyHandler = null;
  function bindKeys() {
    W.addEventListener('keydown', keyHandler = (e) => {
      // Alt+A (bez Ctrl: AltGr+A = „ą” w polskim układzie). Nie działa, gdy fokus jest w polu tekstowym (czat).
      if (!e.altKey || e.ctrlKey || e.metaKey || e.code !== 'KeyA' || e.repeat) return;
      if (isTyping(e.target) || isTyping(document.activeElement)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) { if (W.MargonemDodatki && W.MargonemDodatki.toggle) W.MargonemDodatki.toggle(); }
      else cycleAura();
    }, true);
  }

  /* =====================================================================
   * 9. START
   * ===================================================================== */
  W.__mgaAury = {
    version: VERSION, settings: S, state: R, char: Char, auras: AURAS, mode: () => hookMode,
    set(k, v) { S[k] = v; saveSettings(); UI.sync(); },
    destroy() {
      uninstall();
      clearInterval(boot);
      if (keyHandler) W.removeEventListener('keydown', keyHandler, true);
      if (W.MargonemDodatki && W.MargonemDodatki.unregister) W.MargonemDodatki.unregister('aury');
      delete W.__mgaAury;
    }
  };

  const started = Date.now();
  let installed = false;
  const boot = setInterval(() => {
    try {
      const E = W.Engine;
      if (!installed) {
        if (!E || !E.renderer || typeof E.renderer.add !== 'function') {
          if (Date.now() - started > 90000) clearInterval(boot);   // to nie jest strona świata gry (NI)
          return;
        }
        install();
        bindKeys();
        registerInHub();
        installed = true;
      }
      // czekamy też, aż gra poda postać – wtedy wczytujemy jej własną aurę (jeśli zapisana)
      if (detectChar()) { clearInterval(boot); UI.sync(); }
      else if (Date.now() - started > 90000) clearInterval(boot);
    } catch (e) {
      console.warn(LOG, 'start', e);
      clearInterval(boot);
    }
  }, 500);
})();
