// ==UserScript==
// @name         Margonem – Dodatki (wszystkie w jednym)
// @namespace    https://github.com/Harkryn/Dodatki
// @version      1.1.0
// @description  Jeden skrypt do wszystkich dodatków z Harkryn/Dodatki. Dodatki włączasz w oknie „Dodatki” w grze (sekcja „Biblioteka dodatków”), potem odświeżasz stronę (F5). Aktualizacje pobierają się same.
// @author       Harkryn
// @match        https://*.margonem.pl/*
// @match        https://margonem.pl/*
// @match        https://*.margonem.com/*
// @match        https://margonem.com/*
// @run-at       document-start
// @noframes
// @sandbox      JavaScript
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// @require      https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-centrum/centrum-dodatkow.js?v=4
// @downloadURL  https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-centrum/dodatki.user.js
// @updateURL    https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-centrum/dodatki.user.js
// ==/UserScript==

/*
 * Loader dodatków.
 * - Lista dostępnych dodatków: margonem-centrum/dodatki.json w repozytorium.
 * - Włączony dodatek jest pobierany do pamięci Tampermonkeya; przy każdym wczytaniu strony uruchamia się od razu
 *   z tej pamięci (z zachowaniem @run-at, więc motywy startują na document-start bez mrugnięcia).
 * - W tle (najwyżej co 10 min) sprawdzamy nowe wersje (ETag) – nowa wersja działa po kolejnym odświeżeniu.
 * - Każdy dodatek dostaje własne GM_getValue/GM_setValue (osobna przestrzeń nazw), GM_addStyle, menu Tampermonkeya
 *   i GM_getResourceURL z adresami z jego nagłówka @resource. Kod dodatku działa w kontekście strony (jak @grant none),
 *   więc widzi grę (Engine) i wspólne okno „Dodatki”.
 */
(function () {
  'use strict';

  const PW = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  if (PW.__mgdLoader) return;
  const VERSION = '1.1.0';
  const LOG = '[Dodatki]';
  const REPO = 'https://raw.githubusercontent.com/Harkryn/Dodatki/';
  const CHECK_EVERY = 10 * 60 * 1000;

  /* ---------- pamięć ---------- */
  const get = (k, d) => { try { const v = GM_getValue(k); return v === undefined ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { GM_setValue(k, v); } catch (e) { console.warn(LOG, 'zapis', k, e); } };
  const ref = () => get('ref', 'main');                       // gałąź/commit (do testów); domyślnie main
  const base = () => REPO + ref() + '/';

  let enabled = get('enabled', {});
  let manifest = get('manifest', null);                       // { data, etag, t }
  const status = {};                                          // id → 'running' | 'error' | 'loading' | 'failed' | 'updated'

  /* ---------- nagłówek userscriptu ---------- */
  function parseMeta(code) {
    const m = { match: [], include: [], exclude: [], resources: {}, runAt: 'document-idle', version: '', name: '' };
    const head = /\/\/\s*==UserScript==([\s\S]*?)\/\/\s*==\/UserScript==/.exec(code);
    if (!head) return m;
    head[1].split(/\r?\n/).forEach((line) => {
      const r = /^\s*\/\/\s*@(\S+)\s*(.*?)\s*$/.exec(line);
      if (!r) return;
      const k = r[1], v = r[2];
      if (k === 'match' || k === 'include' || k === 'exclude') m[k].push(v);
      else if (k === 'run-at') m.runAt = v;
      else if (k === 'version') m.version = v;
      else if (k === 'name') m.name = v;
      else if (k === 'resource') { const p = /^(\S+)\s+(\S+)/.exec(v); if (p) m.resources[p[1]] = p[2]; }
    });
    return m;
  }
  function patternRe(p) {
    if (p.length > 2 && p[0] === '/' && p[p.length - 1] === '/') { try { return new RegExp(p.slice(1, -1)); } catch (e) { return null; } }
    const esc = p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*\\\./g, '(?:[^/]*\\.)?').replace(/\*/g, '.*');
    return new RegExp('^' + esc + '$');
  }
  function matchesHere(meta, url) {
    const test = (list) => list.some((p) => { const re = patternRe(p); return !!re && re.test(url); });
    if (test(meta.exclude)) return false;
    if (!meta.match.length && !meta.include.length) return true;
    return test(meta.match) || test(meta.include);
  }

  /* ---------- sieć ---------- */
  function http(url, etag) {
    return new Promise((resolve) => {
      try {
        GM_xmlhttpRequest({
          method: 'GET', url, timeout: 20000,
          headers: etag ? { 'If-None-Match': etag } : {},
          onload: (r) => {
            const e = /^etag:\s*(.+)$/im.exec(r.responseHeaders || '');
            resolve({ status: r.status, text: r.responseText, etag: e ? e[1].trim() : '' });
          },
          onerror: () => resolve({ status: 0 }), ontimeout: () => resolve({ status: 0 })
        });
      } catch (e) { resolve({ status: 0 }); }
    });
  }

  async function fetchManifest() {
    const r = await http(base() + 'margonem-centrum/dodatki.json', manifest && manifest.etag);
    if (r.status === 200) {
      try { manifest = { data: JSON.parse(r.text), etag: r.etag, t: Date.now() }; set('manifest', manifest); } catch (e) { console.warn(LOG, 'lista dodatków', e); }
    }
    return manifest;
  }
  const addonsList = () => (manifest && manifest.data && Array.isArray(manifest.data.addons) ? manifest.data.addons : []);
  const addonDef = (id) => addonsList().find((a) => a.id === id);

  /** Pobiera kod dodatku (z ETag). Zwraca true, gdy zapisano nową wersję. */
  async function fetchAddon(id) {
    const def = addonDef(id);
    if (!def) return false;
    const old = get('code:' + id, null);
    const r = await http(base() + def.path, old && old.ref === ref() ? old.etag : '');
    if (r.status === 304 && old) { old.t = Date.now(); set('code:' + id, old); return false; }
    if (r.status !== 200 || !/==UserScript==/.test(r.text || '')) { if (!old) status[id] = 'failed'; return false; }
    if (old && old.code === r.text) { old.t = Date.now(); old.etag = r.etag; set('code:' + id, old); return false; }
    set('code:' + id, { code: r.text, etag: r.etag, t: Date.now(), ref: ref(), version: parseMeta(r.text).version });
    return true;
  }

  async function checkUpdates(force) {
    if (!force && Date.now() - get('lastCheck', 0) < CHECK_EVERY) return;
    set('lastCheck', Date.now());
    await fetchManifest();
    for (const id of Object.keys(enabled)) {
      if (!enabled[id]) continue;
      const fresh = await fetchAddon(id);
      if (fresh && status[id] === 'running') status[id] = 'updated';
      else if (fresh && !status[id]) status[id] = 'ready';
    }
    refresh();
  }

  /* ---------- uruchamianie dodatku ---------- */
  function shims(id, meta) {
    const ns = 'a:' + id + ':';
    return [
      (k, d) => get(ns + k, d),                                           // GM_getValue
      (k, v) => set(ns + k, v),                                           // GM_setValue
      (k) => { try { GM_deleteValue(ns + k); } catch (e) { /* ignore */ } }, // GM_deleteValue
      () => { try { return GM_listValues().filter((k) => k.indexOf(ns) === 0).map((k) => k.slice(ns.length)); } catch (e) { return []; } },
      (css) => { try { return GM_addStyle(css); } catch (e) { const s = document.createElement('style'); s.textContent = css; (document.head || document.documentElement).appendChild(s); return s; } },
      (name, fn, key) => { try { return GM_registerMenuCommand(name, fn, key); } catch (e) { return null; } },
      (mid) => { try { GM_unregisterMenuCommand(mid); } catch (e) { /* ignore */ } },
      (name) => meta.resources[name] || '',                               // GM_getResourceURL → adres z @resource
      { script: { name: meta.name, version: meta.version, namespace: 'https://github.com/Harkryn/Dodatki' }, scriptHandler: 'Dodatki loader', version: VERSION },
      PW                                                                   // unsafeWindow = okno strony
    ];
  }
  const SHIM_NAMES = ['GM_getValue', 'GM_setValue', 'GM_deleteValue', 'GM_listValues', 'GM_addStyle', 'GM_registerMenuCommand',
    'GM_unregisterMenuCommand', 'GM_getResourceURL', 'GM_info', 'unsafeWindow'];

  function execute(id, rec, meta) {
    try {
      const fn = new PW.Function(...SHIM_NAMES, rec.code + '\n//# sourceURL=dodatki/' + id + '.user.js');
      fn(...shims(id, meta));
      status[id] = 'running';
    } catch (e) {
      status[id] = 'error';
      console.error(LOG, 'błąd dodatku', id, e);
    }
    refresh();
  }

  function whenReady(runAt, fn) {
    if (runAt === 'document-start' || runAt === 'document-body' && document.body) return fn();
    const go = runAt === 'document-idle' ? () => setTimeout(fn, 0) : fn;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true });
    else go();
  }

  function startEnabled() {
    const url = location.href;
    for (const id of Object.keys(enabled)) {
      if (!enabled[id]) continue;
      const rec = get('code:' + id, null);
      if (!rec || !rec.code) continue;                                     // brak kodu – pobierze się w tle
      const meta = parseMeta(rec.code);
      if (!matchesHere(meta, url)) { status[id] = 'elsewhere'; continue; }
      whenReady(meta.runAt, () => execute(id, rec, meta));
    }
  }

  /* ---------- okno „Dodatki”: Biblioteka ---------- */
  const hub = () => PW.MargonemDodatki;
  let changed = false;                                                     // zmiany czekające na F5
  function refresh() { const h = hub(); if (h && h.refresh) h.refresh(); }

  async function toggle(id, on) {
    const def = addonDef(id);
    if (on && def && def.exclusive) {                                      // np. motywy: włączony tylko jeden
      for (const o of addonsList()) if (o.id !== id && o.exclusive === def.exclusive && enabled[o.id]) enabled[o.id] = false;
    }
    enabled[id] = on;
    set('enabled', enabled);
    changed = true;
    refresh();
    if (on && !get('code:' + id, null)) {
      status[id] = 'loading'; refresh();
      await fetchAddon(id);
      if (status[id] === 'loading') status[id] = get('code:' + id, null) ? 'ready' : 'failed';
      refresh();
    }
  }

  function statusText(id) {
    const on = !!enabled[id], s = status[id];
    if (on) {
      if (s === 'running') return 'działa';
      if (s === 'updated') return 'działa · nowa wersja po odświeżeniu (F5)';
      if (s === 'loading') return 'pobieranie…';
      if (s === 'failed') return 'nie udało się pobrać – spróbuj ponownie';
      if (s === 'error') return 'błąd uruchomienia (szczegóły w konsoli F12)';
      if (s === 'elsewhere') return 'włączony (działa na innej stronie)';
      return 'włączony – odśwież stronę (F5)';
    }
    if (s === 'running' || s === 'updated') return 'wyłączony – zniknie po odświeżeniu (F5)';
    return '';
  }

  /** Otwarte okno: lista dodatków starsza niż minuta pobiera się od nowa, więc nowe dodatki widać od razu. */
  let listCheck = 0;
  function refreshList() {
    if (Date.now() - listCheck < 60000) return;
    listCheck = Date.now();
    const old = manifest && manifest.etag;
    fetchManifest().then(() => { if (manifest && manifest.etag !== old) refresh(); });
  }

  /** ctx.tab – zakładka okna (centrum v4+); starsze centrum pokazuje całą listę naraz. */
  function renderLibrary(box, ctx) {
    const H = hub(), ui = H && H.ui;
    const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const all = addonsList(), tab = ctx && ctx.tab;
    const list = tab && H.tabOf ? all.filter((a) => H.tabOf(a.group) === tab) : all;
    if (all.length) refreshList();
    if (!all.length) {
      box.appendChild(mk('div', 'mgd-note', 'Pobieranie listy dodatków…'));
      fetchManifest().then(refresh);
      return;
    }
    if (!list.length) box.appendChild(mk('div', 'mgd-note', 'Brak dodatków w tej zakładce.'));
    const groups = [];
    for (const a of list) if (!groups.includes(a.group || 'Dodatki')) groups.push(a.group || 'Dodatki');
    for (const g of groups) {
      const one = list.some((a) => (a.group || 'Dodatki') === g && a.exclusive);
      const head = mk('div', 'mgd-note', tab ? 'Można włączyć jeden naraz' : g + (one ? ' · jeden naraz' : ''));
      head.style.cssText = 'margin-top:8px;color:#d8b26a;font-weight:bold';
      if (!tab || one) box.appendChild(head);
      for (const a of list.filter((x) => (x.group || 'Dodatki') === g)) {
        const row = ui.check(a.name, () => !!enabled[a.id], (v) => toggle(a.id, v));
        row.title = a.description || '';
        row.style.margin = '4px 0 0';
        box.appendChild(row);
        const st = statusText(a.id);
        const note = mk('div', 'mgd-note', st || a.description || '');
        note.style.cssText = 'margin:0 0 2px 20px' + (st ? ';color:' + (/działa$/.test(st) ? '#9fcf6a' : /nie udało|błąd/.test(st) ? '#ff9a9a' : '#e8c070') : '');
        box.appendChild(note);
      }
    }
    const btns = mk('div', 'mgd-btns');
    const pending = changed || Object.keys(status).some((id) => (enabled[id] && status[id] === 'ready') || status[id] === 'updated');
    if (pending) btns.appendChild(ui.button('Odśwież stronę (F5)', () => location.reload()));
    btns.appendChild(ui.button('Sprawdź aktualizacje', () => checkUpdates(true)));
    box.appendChild(btns);
    box.appendChild(ui.note('Jeśli masz któryś dodatek zainstalowany osobno w Tampermonkey, wyłącz tam jego osobną kopię, żeby nie działał podwójnie.'));
  }

  function registerLibrary() {
    (PW.MargonemDodatki = PW.MargonemDodatki || { queue: [], register(d) { this.queue.push(d); } }).register({
      id: 'biblioteka', order: -100, inline: true, icon: '⇩',
      expanded: !Object.keys(enabled).some((k) => enabled[k]),          // rozwinięta, dopóki nic nie jest włączone
      name: 'Biblioteka dodatków',
      description: 'Zaznacz dodatki, które mają działać, i odśwież stronę (F5).',
      renderSettings: renderLibrary
    });
  }

  /* ---------- start ---------- */
  PW.__mgdLoader = {
    version: VERSION, status, enabled: () => Object.assign({}, enabled), check: () => checkUpdates(true),
    setRef(r) { set('ref', r || 'main'); set('lastCheck', 0); }
  };
  startEnabled();
  registerLibrary();
  // po starcie strony: lista dodatków + brakujący kod włączonych dodatków + aktualizacje
  const later = () => setTimeout(async () => {
    if (!manifest) await fetchManifest();
    for (const id of Object.keys(enabled)) {
      if (enabled[id] && !get('code:' + id, null)) { status[id] = 'loading'; await fetchAddon(id); status[id] = get('code:' + id, null) ? 'ready' : 'failed'; }
    }
    refresh();
    checkUpdates(false);
  }, 3000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later, { once: true }); else later();
  try { GM_registerMenuCommand('Dodatki: sprawdź aktualizacje', () => checkUpdates(true)); } catch (e) { /* ignore */ }
})();
