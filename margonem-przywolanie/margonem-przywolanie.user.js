// ==UserScript==
// @name         Margonem – Dodaj na przywołanie
// @namespace    https://github.com/Harkryn/Dodatki
// @version      1.0.0
// @description  Po kliknięciu przycisku zaprasza do grupy graczy piszących „.” na czacie lub w wiadomości prywatnej, w kolejności pisania. Kogo nie da się zaprosić, temu najpierw wysyła zaproszenie do przyjaciół.
// @author       Harkryn
// @match        https://*.margonem.pl/*
// @match        https://*.margonem.com/*
// @exclude      https://www.margonem.*/*
// @exclude      https://forum.margonem.*/*
// @exclude      https://commons.margonem.*/*
// @noframes
// @run-at       document-end
// @grant        none
// @require      https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-centrum/centrum-dodatkow.js?v=3
// @updateURL    https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-przywolanie/margonem-przywolanie.user.js
// @downloadURL  https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-przywolanie/margonem-przywolanie.user.js
// @supportURL   https://github.com/Harkryn/Dodatki
// ==/UserScript==

/*
 * Jak to działa:
 * - Podsłuchujemy odpowiedzi serwera (Engine.communication.parseJSON); gra przetwarza je normalnie.
 * - Kropka → wpis w kolejce (kolejność = kolejność wiadomości z serwera).
 * - Naraz wysyłamy jedno zaproszenie i czekamy na odpowiedź serwera (kody niżej), dopiero potem następne.
 * - „Za daleko” / brak zgody na zaproszenia od obcych → zaproszenie do przyjaciół; po przyjęciu gracz wraca na swoje
 *   miejsce w kolejce i dostaje zaproszenie do grupy.
 */
(function () {
  'use strict';

  const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  if (W.__mpzPrzywolanie) return;                 // drugi egzemplarz (osobna kopia + panel) nic nie robi
  const VERSION = '1.0.0';
  const LOG = '[Przywołanie]';

  const CODE = {
    PARTY_SENT: 2803001, PARTY_ADDED: 2805001, PARTY_JOIN: 2801001, PARTY_DECLINED: 2802001,
    PARTY_FAR: 2806001, PARTY_COOLDOWN: 2806002,
    FRIEND_SENT: 2703001, FRIEND_ADDED: 2706001, FRIEND_DECLINED: 2702001, FRIEND_ALREADY: 2704001
  };
  const FRIEND_ERRORS = {
    2704002: 'Twoja lista przyjaciół jest pełna', 2704003: 'ma pełną listę przyjaciół', 2704004: 'nie przyjmuje nowych przyjaciół',
    2704005: 'to Ty', 2704006: 'wrogowie', 2704007: 'wrogowie'
  };
  const REL_FRIEND = 2;
  const PARTY_MAX = 10;
  const GAP = 700;                                // przerwa między żądaniami
  const COOLDOWN = 2500;                          // przerwa po „Za szybko wysyłasz zaproszenia!”
  const REPLY_TIMEOUT = 3000;                     // tyle czekamy na odpowiedź serwera
  const INVITE_TTL = 40000;                       // po tym czasie bez reakcji ponawiamy zaproszenie
  const BUSY_RETRY = 20000;                       // gracz w innej grupie – kolejna próba
  const MAX_TRIES = 3;
  const LOOKBACK = 5 * 60;                        // s; ile wstecz szukać własnego ogłoszenia
  const DOT = /^\.+$/;

  /* ---------- ustawienia ---------- */
  const KEY = 'mpz-przywolanie';
  const S = { enabled: true, global: true, local: true, clan: true, personal: true, friends: true, minutes: 10, x: null, y: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };

  /* ---------- stan ---------- */
  let active = false, stopAt = 0, notice = '';
  let queue = [];                                 // wpisy w kolejności pisania
  let flight = null;                              // { kind: 'party'|'friend', entry, t }
  let nextAt = 0;
  let party = null;                               // ostatnie dane grupy z serwera: { id: {commander…} }
  let lastTs = 0;                                 // czas (serwera) najnowszej wiadomości
  const history = [];                             // ostatnie wiadomości: { id, ts, channel, sender, dot }
  const seen = new Set();

  const heroId = () => { const E = W.Engine; return E && E.hero && E.hero.d ? Number(E.hero.d.id) : 0; };
  const norm = (s) => String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/_/g, ' ').trim().toLowerCase();
  const card = (id) => { try { return W.Engine.businessCardManager.getCard(id) || null; } catch (e) { return null; } };
  function memberIds() {
    try {
      const p = W.Engine.party;
      const m = p && p.getMembers && p.getMembers();
      if (m) return new Set([...m.keys()].map(Number));
    } catch (e) { /* ignore */ }
    return new Set();
  }
  /** Zapraszać może tylko lider; bez grupy (albo gdy nie wiemy) – wolno. */
  function canInvite() {
    const me = party && party[heroId()];
    return !me || !memberIds().size || !!Number(me.commander);
  }

  /* ---------- kolejka ---------- */
  const DONE = { failed: 1, left: 1 };
  function enqueue(msg) {
    const id = Number(msg.sender);
    if (!id || id === heroId()) return;
    const old = queue.find((e) => e.id === id);
    if (old && !DONE[old.state]) return;          // już czeka albo jest w grupie
    if (old) queue.splice(queue.indexOf(old), 1); // po odmowie/wyjściu nowa kropka = nowe miejsce na końcu
    if (memberIds().has(id)) return;
    const c = card(id);
    if (!c || !c.getNick()) return;
    queue.push({ id, nick: c.getNick(), lvl: c.getLvl(), prof: c.getProf() || '', friend: c.getRelation() === REL_FRIEND,
      state: 'waiting', tries: 0, busy: 0, at: 0, note: '' });
  }
  function set(e, state, note) { e.state = state; e.note = note || ''; e.at = Date.now(); }
  const byNick = (nick) => { const n = norm(nick); return n ? queue.find((e) => norm(e.nick) === n) : undefined; };

  function start() {
    if (active) return;
    active = true; notice = ''; queue = []; flight = null; nextAt = 0;
    stopAt = S.minutes > 0 ? Date.now() + S.minutes * 60000 : 0;
    // kropki napisane, zanim kliknięto przycisk – tylko te po własnym ogłoszeniu (żeby nie zbierać z cudzych przywołań)
    const me = heroId();
    const own = history.filter((m) => m.sender === me && !m.dot && m.channel !== 'personal' && S[m.channel] && lastTs - m.ts <= LOOKBACK).pop();
    if (own) history.filter((m) => m.dot && S[m.channel] && m.ts >= own.ts).forEach(enqueue);
    render();
  }
  function stop(why) {
    if (!active) return;
    active = false; flight = null; notice = why || '';
    render();
  }

  function send(kind, entry) {
    flight = { kind, entry, t: Date.now() };
    set(entry, kind === 'party' ? 'inviting' : 'befriending');
    if (kind === 'party') { entry.tries++; W._g('party&a=inv&id=' + entry.id); }
    else W._g('friends&a=finvite&nick=' + entry.nick.trim().split(' ').join('_'));
  }
  function finish(state, note, wait) {
    const e = flight.entry;
    flight = null;
    nextAt = Date.now() + (wait || GAP);
    set(e, state, note);
  }
  /** Nie da się zaprosić do grupy: obcych prosimy najpierw o przyjaźń. */
  function partyRefused(reason) {
    const e = flight.entry;
    if (!e.friend && S.friends) finish('needFriend', reason);
    else finish('failed', reason);
  }

  function pump() {
    if (!active) return;
    const now = Date.now(), members = memberIds();
    if (stopAt && now >= stopAt) { stop('Wyłączono automatycznie po ' + S.minutes + ' min.'); return; }
    for (const e of queue) {
      if (members.has(e.id)) {
        if (flight && flight.entry === e) { flight = null; nextAt = now + GAP; }
        if (e.state !== 'joined') set(e, 'joined');
      } else if (e.state === 'joined' && now - e.at > 3000) set(e, 'left');
      else if (e.state === 'invited' && now - e.at > INVITE_TTL) {
        if (e.tries >= MAX_TRIES) set(e, 'failed', 'brak odpowiedzi'); else set(e, 'waiting');
      } else if (e.state === 'busy' && now - e.at > BUSY_RETRY) set(e, 'waiting');
    }
    notice = '';
    if (flight) {
      if (now - flight.t > REPLY_TIMEOUT) {       // serwer milczy: druga próba, potem jak odmowa
        if (flight.kind === 'friend') finish('failed', 'brak odpowiedzi serwera');
        else if (flight.entry.tries < 2) finish('waiting');
        else partyRefused('brak odpowiedzi serwera');
      }
    } else if (!canInvite()) notice = 'Nie jesteś liderem grupy – nie możesz zapraszać.';
    else if (members.size >= PARTY_MAX) notice = 'Grupa pełna (' + PARTY_MAX + '). Kolejni czekają na miejsce.';
    else if (now >= nextAt) {
      const size = Math.max(1, members.size);     // bez grupy: ja sam
      const slots = PARTY_MAX - size - queue.filter((e) => e.state === 'invited').length;
      const next = queue.find((e) => e.state === 'needFriend' || (e.state === 'waiting' && slots > 0));
      if (next) send(next.state === 'needFriend' ? 'friend' : 'party', next);
    }
    render();
  }

  /* ---------- odpowiedzi serwera ---------- */
  function onCode(id, params, related) {
    const who = () => (related && queue.find((e) => e.id === Number(related))) || byNick(params && params[0]);
    const f = flight;
    if (f && f.kind === 'party') {
      if (id === CODE.PARTY_SENT) return finish('invited');
      if (id === CODE.PARTY_FAR) return partyRefused('za daleko');
      if (id === CODE.PARTY_COOLDOWN) { f.entry.tries--; return finish('waiting', '', COOLDOWN); }
    }
    if (f && f.kind === 'friend') {
      if (id === CODE.FRIEND_SENT) return finish('friendSent');
      if (id === CODE.FRIEND_ALREADY) { f.entry.friend = true; f.entry.tries = 0; return finish('waiting'); }
      if (FRIEND_ERRORS[id]) return finish('failed', FRIEND_ERRORS[id]);
    }
    if (id === CODE.FRIEND_ADDED) {
      const e = who();
      if (!e) return;
      e.friend = true;
      if (e.state === 'friendSent' || e.state === 'befriending' || e.state === 'needFriend') {
        if (f && f.entry === e) flight = null;
        e.tries = 0; set(e, 'waiting');           // zachowuje miejsce w kolejce
      }
    } else if (id === CODE.FRIEND_DECLINED) {
      const e = who(); if (e && e.state === 'friendSent') set(e, 'failed', 'odrzucił(a) zaproszenie do przyjaciół');
    } else if (id === CODE.PARTY_DECLINED) {
      const e = who(); if (e && e.state === 'invited') set(e, 'failed', 'odrzucił(a) zaproszenie do grupy');
    } else if (id === CODE.PARTY_JOIN || id === CODE.PARTY_ADDED) {
      const e = who(); if (e) { if (f && f.entry === e) flight = null; set(e, 'joined'); }
    }
  }

  /** Błędy przysyłane zwykłym tekstem (bez kodu) – tylko gdy czekamy na odpowiedź. */
  function onErrorText(text) {
    if (!flight) return;
    const t = norm(text);
    if (!t || t === 'ok') return;
    const short = String(text).replace(/<[^>]*>/g, '').trim().slice(0, 80);
    if (flight.kind === 'friend') return finish('failed', short);
    if (/(grup|druż)/.test(t) && /(już|inne|należ)/.test(t)) {
      if (++flight.entry.busy > 5) return finish('failed', 'w innej grupie');
      flight.entry.tries = 0;
      return finish('busy', 'w innej grupie');
    }
    partyRefused(short);
  }

  function onPacket(d) {
    if (!d || typeof d !== 'object') return;
    if (d.party) party = d.party.members || null;
    const channels = d.chat && d.chat.channels;
    if (channels) {
      const msgs = [];
      for (const ch of Object.keys(channels)) {
        const list = channels[ch] && channels[ch].msg;
        if (!list) continue;
        for (const k of Object.keys(list)) msgs.push({ ch, m: list[k], n: msgs.length });
      }
      msgs.sort((a, b) => (a.m.ts - b.m.ts) || (a.n - b.n));
      for (const { ch, m } of msgs) {
        const uid = ch + ':' + m.id;
        if (seen.has(uid)) continue;              // gra potrafi przysłać tę samą wiadomość ponownie
        seen.add(uid);
        if (m.code) {
          if (active && ch === 'system') {
            try { for (const c of JSON.parse(m.code).message || []) onCode(Number(c.id), c.params, m.related && m.related[0]); } catch (e) { /* ignore */ }
          }
          continue;
        }
        if (!m.sender || !(ch in S)) continue;
        const rec = { id: m.id, ts: Number(m.ts) || 0, channel: ch, sender: Number(m.sender), dot: DOT.test(norm(m.msg)) };
        const fresh = rec.ts >= lastTs - 15;      // archiwum po ponownym połączeniu nie trafia do kolejki
        if (rec.ts > lastTs) lastTs = rec.ts;
        history.push(rec);
        if (history.length > 400) history.shift();
        if (active && rec.dot && fresh && S[ch]) enqueue(rec);
      }
      if (seen.size > 5000) { const keep = [...seen].slice(-2500); seen.clear(); keep.forEach((k) => seen.add(k)); }
    }
    if (!active) return;
    if (Array.isArray(d.message)) d.message.forEach((c) => onCode(Number(c.id), c.params));
    for (const k of ['alert', 'alert2', 'w', 'e']) if (typeof d[k] === 'string') onErrorText(d[k]);
  }

  let unhook = null;
  function hook() {
    const C = W.Engine && W.Engine.communication;
    if (!C || typeof C.parseJSON !== 'function') return false;
    const orig = C.parseJSON;
    const mine = function (d) {
      const r = orig.apply(this, arguments);
      try { onPacket(d); } catch (e) { console.warn(LOG, e); }
      return r;
    };
    C.parseJSON = mine;
    unhook = () => { if (C.parseJSON === mine) C.parseJSON = orig; };
    return true;
  }

  /* ---------- okienko ---------- */
  const CSS = `
#mpz{position:fixed;z-index:2147482000;width:226px;font:12px/1.35 Arial,Helvetica,sans-serif;color:#e8dfcf;user-select:none;
  background:linear-gradient(180deg,#1d1812f2,#110e0bf5);border:1px solid #7a5f36;border-radius:4px;box-shadow:0 0 0 1px #000,0 5px 16px #000a}
#mpz *{box-sizing:border-box}
#mpz .mpz-top{display:flex;gap:5px;padding:5px;align-items:stretch}
#mpz .mpz-grip{width:12px;flex:none;cursor:move;border-radius:2px;background:radial-gradient(circle,#7a5f36 1px,transparent 1.5px) 0 0/6px 6px}
#mpz .mpz-go{flex:1;min-height:26px;padding:3px 6px;border:1px solid #5a4528;border-radius:3px;background:#2c2217;color:#f0d9a6;font:bold 12px Arial;cursor:pointer}
#mpz .mpz-go:hover{border-color:#c9a35a;color:#fff}
#mpz.mpz-on .mpz-go{background:#33501d;border-color:#7aa850;color:#e2ffc0}
#mpz .mpz-list{max-height:230px;overflow:auto;padding:0 6px;scrollbar-width:thin;scrollbar-color:#6a5432 #15110d}
#mpz .mpz-row{display:flex;gap:6px;padding:3px 0;border-top:1px solid #3a2e1e}
#mpz .mpz-no{width:16px;flex:none;text-align:right;color:#8a7b64}
#mpz .mpz-who{flex:1;min-width:0;overflow-wrap:anywhere;color:#f2e6cc}
#mpz .mpz-st{display:block;font-size:10.5px;color:#b5a58a}
#mpz .mpz-row[data-s=joined] .mpz-st{color:#9fdc6a}
#mpz .mpz-row[data-s=friendSent] .mpz-st,#mpz .mpz-row[data-s=busy] .mpz-st{color:#e8c070}
#mpz .mpz-row[data-s=failed] .mpz-st{color:#ff9a9a}
#mpz .mpz-note{padding:4px 7px 6px;font-size:10.5px;color:#c8b896;border-top:1px solid #3a2e1e}
#mpz [hidden]{display:none}`;
  const STATE = {
    waiting: 'czeka w kolejce', inviting: 'zapraszanie…', invited: 'zaproszenie do grupy wysłane', needFriend: 'najpierw do przyjaciół',
    befriending: 'zapraszanie do przyjaciół…', friendSent: 'czeka na przyjęcie do przyjaciół', busy: 'ponowię za chwilę',
    joined: 'w grupie', left: 'poza grupą', failed: 'nie dodano'
  };
  let root = null, goBtn, listEl, noteEl, lastView = '';

  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function place(x, y) {
    root.style.left = Math.max(2, Math.min(W.innerWidth - 230, x)) + 'px';
    root.style.top = Math.max(2, Math.min(W.innerHeight - 40, y)) + 'px';
  }
  function build() {
    const st = mk('style', null, CSS); st.id = 'mpz-style'; document.head.appendChild(st);
    root = mk('div'); root.id = 'mpz';
    const top = mk('div', 'mpz-top'), grip = mk('div', 'mpz-grip');
    grip.title = 'Przeciągnij, aby przesunąć';
    goBtn = mk('button', 'mpz-go'); goBtn.type = 'button';
    goBtn.addEventListener('click', () => { goBtn.blur(); if (active) stop(); else start(); });
    top.append(grip, goBtn);
    listEl = mk('div', 'mpz-list'); noteEl = mk('div', 'mpz-note');
    root.append(top, listEl, noteEl);
    ['mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu', 'touchstart', 'pointerdown']
      .forEach((t) => root.addEventListener(t, (e) => e.stopPropagation()));
    let drag = null;
    grip.addEventListener('pointerdown', (e) => {
      const r = root.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      try { grip.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      e.preventDefault();
    });
    grip.addEventListener('pointermove', (e) => { if (drag) place(e.clientX - drag.dx, e.clientY - drag.dy); });
    const end = () => {
      if (!drag) return;
      drag = null;
      const r = root.getBoundingClientRect(); S.x = r.left; S.y = r.top; save();
    };
    grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
    document.body.appendChild(root);
    const home = () => place(S.x == null ? W.innerWidth / 2 - 113 : S.x, S.y == null ? 70 : S.y);
    home();
    W.addEventListener('resize', home);
  }
  function render() {
    if (!root) return;
    const left = active && stopAt ? Math.max(0, Math.ceil((stopAt - Date.now()) / 60000)) : 0;
    const note = notice || (active && !queue.length ? 'Czekam na kropki na czacie…' : '');
    const view = JSON.stringify([S.enabled, active, left, note, queue.map((e) => [e.id, e.state, e.note])]);
    if (view === lastView) return;                // bez zbędnego przerysowywania
    lastView = view;
    root.hidden = !S.enabled;
    root.style.display = S.enabled ? '' : 'none';
    root.classList.toggle('mpz-on', active);
    goBtn.textContent = active ? 'Zatrzymaj dodawanie' + (left ? ' (' + left + ' min)' : '') : 'Dodaj na przywołanie';
    goBtn.title = active ? 'Kończy zapraszanie' : 'Zaprasza do grupy graczy piszących „.” – w kolejności pisania';
    listEl.textContent = '';
    queue.forEach((e, i) => {
      const row = mk('div', 'mpz-row'); row.dataset.s = e.state;
      const who = mk('div', 'mpz-who', e.nick + (e.lvl ? ' (' + e.lvl + e.prof + ')' : ''));
      who.appendChild(mk('span', 'mpz-st', STATE[e.state] + (e.note ? ' – ' + e.note : '')));
      row.append(mk('span', 'mpz-no', i + 1 + '.'), who);
      listEl.appendChild(row);
    });
    noteEl.textContent = note;
    noteEl.hidden = !note;
  }

  /* ---------- okno „Dodatki” ---------- */
  function renderSettings(box) {
    const check = (label, key) => {
      const l = mk('label', 'mgd-check'), i = mk('input'); i.type = 'checkbox'; i.checked = !!S[key];
      i.addEventListener('change', () => { S[key] = i.checked; save(); });
      l.append(i, mk('span', null, label)); box.appendChild(l);
    };
    box.appendChild(mk('div', 'mgd-note', 'Zbieraj kropki z:'));
    check('czatu globalnego', 'global');
    check('czatu lokalnego', 'local');
    check('czatu klanowego', 'clan');
    check('wiadomości prywatnych', 'personal');
    check('Zapraszaj do przyjaciół, gdy nie można dodać do grupy', 'friends');
    const f = mk('label', 'mgd-field'); f.appendChild(mk('span', null, 'Wyłącz po'));
    const sel = mk('select');
    [[5, '5 minutach'], [10, '10 minutach'], [20, '20 minutach'], [0, 'nigdy (ręcznie)']].forEach(([v, t]) => { const o = mk('option', null, t); o.value = v; sel.appendChild(o); });
    sel.value = String(S.minutes);
    sel.addEventListener('change', () => { S.minutes = Number(sel.value); save(); });
    f.appendChild(sel); box.appendChild(f);
  }
  function register() {
    (W.MargonemDodatki = W.MargonemDodatki || { queue: [], register(d) { this.queue.push(d); } }).register({
      id: 'przywolanie', order: 30, icon: '⚑',
      name: 'Dodaj na przywołanie',
      description: 'Zaprasza do grupy graczy piszących „.” w kolejności pisania.',
      isEnabled: () => !!S.enabled,
      setEnabled: (v) => { S.enabled = !!v; save(); if (!v) stop(); render(); },
      renderSettings
    });
  }

  /* ---------- start ---------- */
  const api = W.__mpzPrzywolanie = { version: VERSION, settings: S, start, stop, queue: () => queue, active: () => active };
  const t0 = Date.now();
  let pumpIv = null;
  const boot = setInterval(() => {
    if (!hook()) { if (Date.now() - t0 > 90000) clearInterval(boot); return; }   // to nie jest strona świata gry
    clearInterval(boot);
    build(); render(); register();
    pumpIv = setInterval(() => { try { pump(); } catch (e) { console.warn(LOG, e); } }, 200);
  }, 100);
  api.destroy = () => {
    clearInterval(boot); clearInterval(pumpIv);
    if (unhook) unhook();
    if (root) root.remove();
    const st = document.getElementById('mpz-style'); if (st) st.remove();
    if (W.MargonemDodatki && W.MargonemDodatki.unregister) W.MargonemDodatki.unregister('przywolanie');
    delete W.__mpzPrzywolanie;
  };
})();
