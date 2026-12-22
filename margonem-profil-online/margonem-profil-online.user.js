// ==UserScript==
// @name         Margonem – Profil Online
// @namespace    margonem-profil-online
// @version      1.0.1
// @description  Pokazuje na profilu gracza, na której postaci jest teraz online. Odświeża się co minutę.
// @match        https://www.margonem.pl/profile/view,*
// @noframes
// @run-at       document-end
// @grant        none
// @updateURL    https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-profil-online/margonem-profil-online.user.js
// @downloadURL  https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-profil-online/margonem-profil-online.user.js
// @supportURL   https://github.com/Harkryn/Dodatki
// ==/UserScript==

/*
 * Lista graczy online pochodzi z publicznego API gry (public-api.margonem.pl),
 * osobno dla każdego świata; gra aktualizuje ją co minutę.
 * Postacie są porównywane po ID, a nie po nicku.
 * Pomysł: „Margonem Profile Online” (Arth/Szemkel).
 */

(function () {
  'use strict';

  const API = 'https://public-api.margonem.pl/info/online/';
  const REFRESH_MS = 60000;
  const LABELS = { online: 'Online', offline: 'Offline', unknown: 'Brak danych' };

  const rows = [...document.querySelectorAll('.character-list li.char-row')]
    .map((row) => ({
      id: row.dataset.id,
      nick: (row.dataset.nick || '').trim(),
      world: (row.dataset.world || '').replace('#', '').trim().toLowerCase(),
      slot: row.querySelector('.world'),
    }))
    .filter((c) => c.id && c.world && c.slot);
  if (!rows.length || document.querySelector('.mpo-badge')) return; // drugi egzemplarz (osobna kopia + panel) nic nie robi

  const style = document.createElement('style');
  style.textContent = `
    .mpo-badge { display: inline-block; margin-left: 6px; font-size: 12px; font-weight: bold; line-height: 1.3; white-space: nowrap; vertical-align: middle; }
    .mpo-badge::before { content: ""; display: inline-block; width: 8px; height: 8px; margin-right: 4px; border-radius: 50%; background: currentColor; }
    .mpo-badge[data-state="online"] { color: #a6ff8f; text-shadow: 0 1px 2px #000; }
    .mpo-badge[data-state="online"]::before { background: #4be04b; box-shadow: 0 0 5px #4be04b; }
    .mpo-badge[data-state="offline"], .mpo-badge[data-state="unknown"] { color: #d6c8ac; }
    .mpo-header { font-size: 14px; white-space: normal; }
    .mpo-header[data-state="online"] { color: #6fdc6f; }
    .mpo-header[data-state="offline"], .mpo-header[data-state="unknown"] { color: #b8ac98; }
  `;
  document.head.appendChild(style);

  function makeBadge(parent, extraClass) {
    const el = document.createElement('span');
    el.className = 'mpo-badge' + (extraClass ? ' ' + extraClass : '');
    parent.appendChild(el);
    return el;
  }

  function setBadge(el, state, text) {
    el.dataset.state = state;
    el.textContent = text || LABELS[state];
  }

  for (const c of rows) c.badge = makeBadge(c.slot);
  const headerParent = document.querySelector('.profile-header__name') || document.querySelector('.profile-header h2');
  const header = headerParent && makeBadge(headerParent, 'mpo-header');

  // Zwraca zbiór ID postaci online albo null, gdy nie udało się pobrać listy.
  async function fetchWorld(world) {
    try {
      const res = await fetch(API + encodeURIComponent(world) + '.json', { credentials: 'omit' });
      if (!res.ok) return null;
      return new Set((await res.json()).map((p) => String(p.c)));
    } catch (e) {
      return null;
    }
  }

  let lastRun = 0;

  async function refresh() {
    lastRun = Date.now();
    const worlds = [...new Set(rows.map((c) => c.world))];
    const lists = new Map(await Promise.all(worlds.map(async (w) => [w, await fetchWorld(w)])));

    for (const c of rows) {
      const list = lists.get(c.world);
      c.state = !list ? 'unknown' : list.has(c.id) ? 'online' : 'offline';
      setBadge(c.badge, c.state);
    }

    if (!header) return;
    const online = rows.filter((c) => c.state === 'online');
    if (online.length) {
      const names = online.map((c) => `${c.nick} (${c.world[0].toUpperCase()}${c.world.slice(1)})`);
      setBadge(header, 'online', 'Online: ' + names.join(', '));
    } else {
      setBadge(header, rows.some((c) => c.state === 'unknown') ? 'unknown' : 'offline');
    }
  }

  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, REFRESH_MS);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastRun >= REFRESH_MS) refresh();
  });
})();
