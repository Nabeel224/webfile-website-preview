/* Webfile – sample dashboard for the website (made-up data, nothing is sent anywhere).
   Mirrors the look of the real app. Loaded by main.js when the section scrolls into view. */
(() => {
  'use strict';
  const root = document.querySelector('[data-app]');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';

  /* ---------- helpers ---------- */
  const DAY = 864e5;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const at = off => new Date(today.getTime() + off * DAY);
  const fmt = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => d.toLocaleDateString('en-GB', o);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = n => n.replace(/&/g, ' ').replace(/\b(ltd|limited|llp|plc)\b/gi, '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const P = {
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    building: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 7M21 20c0-2.6-1.5-4.8-3.8-5.6"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    bell: '<path d="M6 9a6 6 0 1 1 12 0c0 6 3 7 3 7H3s3-1 3-7M10 20a2 2 0 0 0 4 0"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', checkc: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/>',
    chev: '<path d="m9 6 6 6-6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  };
  const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  /* ---------- sample data (dates are relative to today, so the demo never goes stale) ---------- */
  const PEOPLE = {
    AM: { n: 'Alex Morgan', f: 'Alex', role: 'Admin', you: true },
    PS: { n: 'Priya Shah', f: 'Priya', role: 'Member', away: 10 },
    SO: { n: 'Sam Okafor', f: 'Sam', role: 'Member' },
    HL: { n: 'Hannah Lee', f: 'Hannah', role: 'Member' },
    TR: { n: 'Tom Reid', f: 'Tom', role: 'Invite sent' }
  };
  const NAMED = [ // name, number, accounts due, confirmation statement due (days from today), assigned
    ['Acorn Lettings Ltd', '01000100', -4, 97, 'PS'], ['Oakridge Joinery Ltd', 'SC000006', -3, 58, 'SO'],
    ['Fernhill Landscapes Ltd', '01000285', 179, -2, ''], ['Sample Bakery Ltd', '00000001', 5, 140, 'AM'],
    ['Meadow Holdings Ltd', '01000544', 105, 5, 'PS'], ['Maple & Co Consulting Ltd', '00000003', 220, 12, 'SO'],
    ['Teal Catering Ltd', '01000803', 25, 12, 'PS'], ['Quarry Joinery Ltd', '01001802', 18, 351, 'HL'],
    ['Northfield Lettings Ltd', '00000002', 96, 19, 'PS'], ['Dovecote Joinery Ltd', '01001062', 287, 19, 'HL'],
    ['Hawthorn Software Ltd', '01001469', 19, 238, 'AM'], ['Bramble Logistics Ltd', '01001533', 30, 160, 'AM'],
    ['Kestrel Engineering Ltd', '01001610', 28, 201, 'HL'], ['Nettle Media Ltd', '01001744', 310, 26, 'AM'],
    ['Heron Studio Ltd', '01001815', 60, 122, 'SO']
  ];
  const WA = ['Ashford', 'Birch', 'Cobalt', 'Daisy', 'Elm', 'Fox', 'Granite', 'Holly', 'Ivy', 'Juniper', 'Kingfisher', 'Linden', 'Marlow', 'Orchard', 'Pebble', 'Quill', 'Rowan', 'Saffron', 'Thistle', 'Willow', 'Yarrow', 'Alder', 'Beacon', 'Cedar', 'Drift', 'Ember', 'Glade', 'Harbour', 'Iris', 'Jasper', 'Lark', 'Moss', 'Otter', 'Pine', 'Reed', 'Sorrel', 'Wren', 'Brook', 'Copper', 'Dune', 'Flint'];
  const WB = ['Studio', 'Builders', 'Lettings', 'Consulting', 'Media', 'Foods', 'Design', 'Logistics', 'Holdings', 'Interiors', 'Dental', 'Catering', 'Software'];
  const seed = () => {
    const cos = NAMED.map(([name, no, a, c, who], i) => ({ id: 'n' + i, name, no, who, dl: [{ t: 'Annual accounts', due: a }, { t: 'Confirmation statement', due: c }] }));
    WA.forEach((w, i) => cos.push({ id: 'g' + i, name: `${w} ${WB[i % WB.length]} Ltd`, no: '0' + (1002000 + i * 137),
      who: i % 11 === 3 ? '' : ['AM', 'PS', 'SO', 'HL'][i % 4],
      dl: [{ t: 'Annual accounts', due: 34 + (i * 37) % 320 }, { t: 'Confirmation statement', due: 38 + (i * 53) % 320 }] }));
    return cos;
  };
  const FILED0 = 20;

  const S = {
    page: 'overview', filter: 'all', cfilter: 'all', q: '', drawer: null, toast: '',
    cal: new Date(today.getFullYear(), today.getMonth(), 1), cos: seed(), filed: [],
    offsets: new Set([60, 30, 14, 7, 3, 1]), untilFiled: true, cc: false, weekly: true, changes: true
  };

  // a few filings from the last few weeks, for the "Filed" tab
  const FILED_SAMPLE = S.cos.filter(c => c.id[0] === 'g').slice(0, 6).map((c, k) => ({ c, t: k % 2 ? 'Confirmation statement' : 'Annual accounts', on: at(-4 - k * 6) }));
  const stat = d => d.filed ? 'filed' : d.due < 0 ? 'over' : d.due <= 7 ? 'act' : d.due <= 30 ? 'soon' : 'track';
  const LABEL = { over: 'Overdue', act: 'Action required', soon: 'Due soon', track: 'On track', filed: 'Filed' };
  const rows = () => S.cos.flatMap(c => c.dl.map((d, i) => ({ c, d, i, s: stat(d) }))).filter(r => r.s !== 'filed').sort((a, b) => a.d.due - b.d.due);
  const count = k => rows().filter(r => r.s === k).length;
  const worst = c => { const order = ['over', 'act', 'soon', 'track']; return c.dl.map(stat).filter(s => s !== 'filed').sort((a, b) => order.indexOf(a) - order.indexOf(b))[0] || 'track'; };
  const pill = d => { const s = stat(d); const t = s === 'filed' ? 'Filed' : s === 'over' ? `${plural(-d.due, 'day')} overdue` : plural(d.due, 'day'); return `<span class="xpill xpill--${s}">${t}</span>`; };
  const coAv = c => `<span class="xco-av">${esc(initials(c.name))}</span>`;
  const who = (k, name) => k ? `<span class="xwho" title="${esc(PEOPLE[k].n)}"><i>${k}</i>${name ? `<span>${PEOPLE[k].f}</span>` : ''}</span>` : `<span class="xwho xwho--none" title="Unassigned"><i></i>${name ? '<span>Unassigned</span>' : ''}</span>`;
  const short = t => t === 'Annual accounts' ? 'Accounts' : 'Conf. statement';
  const off = (label, extra = '') => `<button type="button" class="xbtn xbtn--ghost ${extra}" data-demo aria-disabled="true">${label}</button>`;
  const select = label => `<button type="button" class="xsel" data-demo aria-disabled="true">${label}${ic('down')}</button>`;

  /* ---------- page parts ---------- */
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
  const bell = () => `<button type="button" class="xicon" data-page="reminders" aria-label="Reminders">${ic('bell')}<span class="xbadge">2</span></button>`;
  const head = (title, sub, actions = '') => `<div class="xhead"><div><h3>${title}</h3><p>${sub}</p></div><div class="xhead__act">${bell()}${actions}</div></div>`;
  const addCo = `<button type="button" class="xbtn" data-demo aria-disabled="true">${ic('plus')}Add company</button>`;
  const legend = `<div class="xlegend"><span class="k-over">Overdue</span><span class="k-act">Action required</span><span class="k-soon">Due soon</span><span class="k-track">On track</span></div>`;
  const tabs = (list, cur, key) => `<div class="xtabs" role="tablist">${list.map(([k, l, n]) => `<button type="button" role="tab" aria-selected="${cur === k}" data-${key}="${k}">${l}${n !== undefined ? `<span>${n}</span>` : ''}</button>`).join('')}</div>`;

  function monthGrid(y, m, cell) {
    const first = new Date(y, m, 1), pad = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), out = [];
    for (let i = 0; i < pad; i++) out.push(cell(null));
    for (let d = 1; d <= days; d++) out.push(cell(new Date(y, m, d)));
    while (out.length % 7) out.push(cell(null));
    return out.join('');
  }
  const inMonth = (y, m) => rows().filter(r => { const d = at(r.d.due); return d.getFullYear() === y && d.getMonth() === m; });
  const calNav = `<div class="xcal-nav"><button type="button" class="xicon xicon--sm" data-act="cal-prev" aria-label="Previous month">${ic('left')}</button><button type="button" class="xicon xicon--sm" data-act="cal-next" aria-label="Next month">${ic('chev')}</button></div>`;

  function deadlineRow(r) {
    return `<button type="button" class="xrow" data-open="${r.c.id}" data-dl="${r.i}">
      ${coAv(r.c)}<span class="xrow__name"><b>${esc(r.c.name)}</b><small>${esc(r.d.t)}</small></span>
      <span class="xdate">${fmt(at(r.d.due))}</span>${who(r.c.who)}<span class="xrow__pill">${pill(r.d)}</span></button>`;
  }

  function overview() {
    const n = { over: count('over'), act: count('act'), soon: count('soon'), track: count('track') }, total = n.over + n.act + n.soon + n.track;
    const glance = `<div class="xcard xglance"><h4>At a glance</h4>
      <div class="xglance__nums">${['over', 'act', 'soon', 'track'].map(k => `<div><b>${n[k]}</b><span class="k-${k}">${LABEL[k]}</span></div>`).join('')}</div>
      <div class="xglance__bar">${['over', 'act', 'soon', 'track'].filter(k => n[k]).map(k => `<i class="b-${k}" style="flex-grow:${n[k] / total}"></i>`).join('')}</div>
      <p class="xglance__foot">${ic('checkc')}${FILED0 + S.filed.length} filed in the last 12 months</p></div>`;
    // next 90 days, one bar per week, stacked by status
    const weeks = Array.from({ length: 13 }, () => ({ act: 0, soon: 0, track: 0 }));
    rows().forEach(r => { if (r.d.due >= 0 && r.d.due < 91) { const w = Math.min(12, Math.floor(r.d.due / 7)); weeks[w][r.s === 'over' ? 'act' : r.s]++; } });
    const tot = w => w.act + w.soon + w.track, max = Math.max(6, n.over, ...weeks.map(tot)), in90 = weeks.reduce((a, w) => a + tot(w), 0);
    const busy = weeks.reduce((b, w, i) => tot(w) > tot(weeks[b]) ? i : b, 0);
    const bar = (parts, label, cls = '') => `<div class="xbar ${cls}"><div class="xbar__col">${parts.map(([k, v]) => v ? `<i class="b-${k}" style="height:${v / max * 100}%"></i>` : '').join('')}</div><small>${label}</small></div>`;
    const chart = `<div class="xcard xchart"><div class="xcard__top"><div><h4>Next 90 days</h4><p class="xsub"><b>${in90}</b> deadlines · busiest w/c ${fmt(at(busy * 7), { day: 'numeric', month: 'short' })} (${tot(weeks[busy])})</p></div>${legend}</div>
      <div class="xchart__plot"><div class="xchart__y"><span>${max}</span><span>${Math.round(max / 2)}</span><span></span></div>
        <div class="xchart__bars">${bar([['over', n.over]], 'Overdue', 'is-over')}${weeks.map((w, i) => bar([['track', w.track], ['soon', w.soon], ['act', w.act]], i === 0 ? 'Now' : i % 2 ? '' : fmt(at(i * 7), { day: 'numeric', month: 'short' }))).join('')}</div></div></div>`;
    const y = S.cal.getFullYear(), m = S.cal.getMonth(), mon = inMonth(y, m);
    const days = new Set(mon.map(r => at(r.d.due).getDate()));
    const cal = `<div class="xcard xmini"><div class="xcard__top"><div><h4>${fmt(S.cal, { month: 'long', year: 'numeric' })}</h4><p class="xsub">${plural(mon.length, 'deadline')}</p></div>${calNav}</div>
      <div class="xmini__wk">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span>${d}</span>`).join('')}</div>
      <div class="xmini__grid">${monthGrid(y, m, d => !d ? '<span></span>' : `<button type="button" class="${days.has(d.getDate()) ? 'has' : ''}${d < today ? ' past' : ''}${+d === +today ? ' today' : ''}" data-page="deadlines">${d.getDate()}</button>`)}</div>
      <button type="button" class="xbtn xbtn--ghost xbtn--wide" data-demo aria-disabled="true">${ic('calendar')}Add to your calendar</button></div>`;
    const list = S.filter === 'filed' ? [] : rows().filter(r => S.filter === 'all' || r.s === S.filter);
    const filedRows = S.filed.concat(FILED_SAMPLE).slice(0, 6).map(f => `<div class="xrow is-static">${coAv(f.c)}<span class="xrow__name"><b>${esc(f.c.name)}</b><small>${esc(f.t)}</small></span><span class="xdate">${fmt(f.on)}</span>${who(f.c.who)}<span class="xrow__pill"><span class="xpill xpill--filed">Filed</span></span></div>`);
    const dl = `<div class="xcard xdl"><div class="xdl__top"><h4>Deadlines</h4>${select('Everyone')}</div>
      ${tabs([['all', 'All', total], ['over', 'Overdue', n.over], ['act', 'Action required', n.act], ['soon', 'Due soon', n.soon], ['track', 'On track', n.track], ['filed', 'Filed', FILED0 + S.filed.length]], S.filter, 'filter')}
      <div class="xlist">${S.filter === 'filed' ? filedRows.join('') : list.slice(0, 6).map(deadlineRow).join('') || '<p class="xempty">Nothing here right now.</p>'}</div>
      <button type="button" class="xlink" data-page="companies">View all ${S.filter === 'filed' ? FILED0 + S.filed.length : list.length} deadlines ${ic('arrow')}</button></div>`;
    return head(`${greet()}, Alex`, `${S.cos.length} companies · Checked with Companies House today at 06:10`, addCo) + `<div class="xov">${glance}${chart}${cal}${dl}</div>`;
  }

  function companies() {
    const q = S.q.trim().toLowerCase();
    const cnt = k => S.cos.filter(c => k === 'act' ? ['over', 'act'].includes(worst(c)) : worst(c) === k).length;
    const list = S.cos.filter(c => (S.cfilter === 'all' || (S.cfilter === 'act' ? ['over', 'act'].includes(worst(c)) : worst(c) === S.cfilter)) && (!q || c.name.toLowerCase().includes(q) || c.no.toLowerCase().includes(q)))
      .sort((a, b) => Math.min(...a.dl.filter(d => !d.filed).map(d => d.due), 999) - Math.min(...b.dl.filter(d => !d.filed).map(d => d.due), 999));
    const cell = d => `<span class="xcell" data-l="${d.t === 'Annual accounts' ? 'Accounts' : 'Conf. stmt'}">${pill(d)}<span class="xdate">${fmt(d.filed ? at(d.filed) : at(d.due))}</span></span>`;
    return head('Companies', `${S.cos.length} companies`, off('Bulk add') + addCo) + `
      <div class="xtools"><label class="xsearch">${ic('search')}<input type="search" placeholder="Search by name or number" value="${esc(S.q)}" data-search aria-label="Search companies"></label>
        ${tabs([['all', 'All', S.cos.length], ['act', 'Action required', cnt('act')], ['soon', 'Due soon', cnt('soon')], ['track', 'On track', cnt('track')]], S.cfilter, 'cfilter')}
        <div class="xtools__sel">${select('Everyone')}${select('Any month')}${select('Next deadline')}</div></div>
      <div class="xcard xtable"><div class="xtr xtr--head"><span>Company</span><span>Annual accounts</span><span>Confirmation statement</span><span>Assigned</span><span></span></div>
        ${list.map(c => `<button type="button" class="xtr" data-open="${c.id}" data-dl="0"><span class="xtr__co">${coAv(c)}<span><b>${esc(c.name)}</b><small>${c.no}</small></span></span>${cell(c.dl[0])}${cell(c.dl[1])}${who(c.who, true)}<span class="xchev">${ic('chev')}</span></button>`).join('') || '<p class="xempty">No companies match.</p>'}
      </div>`;
  }

  function deadlines() {
    const y = S.cal.getFullYear(), m = S.cal.getMonth(), mon = inMonth(y, m).sort((a, b) => a.d.due - b.d.due);
    const grid = monthGrid(y, m, d => {
      if (!d) return '<div class="xcal__cell is-pad"></div>';
      const items = mon.filter(r => at(r.d.due).getDate() === d.getDate());
      return `<div class="xcal__cell${items.length ? ' has' : ''}${+d === +today ? ' today' : ''}"><span class="xcal__n">${d.getDate()}</span>${items.slice(0, 3).map(r => `<button type="button" class="xchip c-${r.s}" data-open="${r.c.id}" data-dl="${r.i}" title="${esc(r.c.name)}: ${esc(r.d.t)}">${esc(r.c.name.replace(/ (Ltd|Limited)$/, ''))}</button>`).join('')}${items.length > 3 ? `<small>+${items.length - 3} more</small>` : ''}${items.length ? `<i class="xcal__dot c-${items[0].s}"></i>` : ''}</div>`;
    });
    return head('Deadlines', `${plural(rows().length, 'upcoming deadline')} · ${count('over')} overdue`, off(ic('calendar') + 'Add to your calendar')) + `
      <div class="xtools"><div class="xtabs"><button type="button" aria-selected="true">Calendar</button><button type="button" data-demo aria-disabled="true">List</button></div><div class="xtools__sel">${select('All filings')}${select('Everyone')}</div></div>
      <div class="xdead"><div class="xcard xcal"><div class="xcard__top"><h4>${fmt(S.cal, { month: 'long', year: 'numeric' })}</h4>${calNav}</div>
        <div class="xcal__wk">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => `<span>${w}</span>`).join('')}</div><div class="xcal__grid">${grid}</div></div>
        <div class="xcard xmon"><div class="xcard__top"><h4>In ${fmt(S.cal, { month: 'long' })}</h4><span class="xsub">${plural(mon.length, 'deadline')}</span></div>
          <div class="xlist">${mon.map(r => `<button type="button" class="xrow xrow--day" data-open="${r.c.id}" data-dl="${r.i}"><span class="xday"><b>${at(r.d.due).getDate()}</b><small>${fmt(at(r.d.due), { weekday: 'short' })}</small></span><span class="xrow__name"><b>${esc(r.c.name)}</b><small>${short(r.d.t)}</small></span>${who(r.c.who)}<span class="xrow__pill">${pill(r.d)}</span></button>`).join('') || '<p class="xempty">No deadlines this month.</p>'}</div></div></div>`;
  }

  function reminderEvents() {
    const ev = [];
    S.cos.forEach(c => c.dl.forEach((d, i) => {
      if (d.filed) return;
      for (let day = -5; day <= 5; day++) {
        const left = d.due - day;
        if (S.offsets.has(left) || (S.untilFiled && left < 0 && -left % 3 === 0)) ev.push({ c, d, i, day, left });
      }
    }));
    return ev;
  }
  function reminders() {
    const ev = reminderEvents();
    const dayLabel = n => n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : fmt(at(n), { weekday: 'short', day: 'numeric', month: 'short' });
    const when = l => l > 0 ? `Due in ${plural(l, 'day')}` : l === 0 ? 'Due today' : `${plural(-l, 'day')} overdue`;
    const group = (days) => days.map(n => { const items = ev.filter(e => e.day === n); return items.length ? `<div class="xrgroup"><div class="xrgroup__h"><span>${dayLabel(n)}</span><span>${items.length} in one email</span></div>${items.map(e => `<button type="button" class="xrem" data-open="${e.c.id}" data-dl="${e.i}"><span class="xrem__ic">${ic('mail')}</span><span class="xrow__name"><b>${esc(e.c.name)}</b><small>${esc(e.d.t)} · ${when(e.left)}</small></span><span class="xrem__to">${e.c.who ? PEOPLE[e.c.who].n : 'Admins'}${S.cc ? ' + accountant' : ''}</span></button>`).join('')}</div>` : ''; }).join('');
    const tmr = ev.filter(e => e.day === 1).length;
    return head('Reminders', 'What we’ve sent, and what’s coming next.', off('Reminder settings')) + `
      <div class="xnote">${ic('mail')}<div><b>Next email tomorrow at 08:00</b><p>${plural(tmr, 'reminder')} in one email. We send at most one email a day, listing everything that’s due a reminder.</p></div></div>
      <div class="xcols"><div class="xcard"><h4>Coming up</h4>${group([1, 2, 3, 4, 5]) || '<p class="xempty">Nothing scheduled.</p>'}</div>
        <div class="xcard"><h4>Recently sent</h4>${group([0, -1, -2, -3, -4, -5]) || '<p class="xempty">Nothing sent yet.</p>'}</div></div>`;
  }

  function team() {
    const people = ['AM', 'PS', 'SO', 'HL', 'TR', ''];
    const max = Math.max(1, ...people.map(k => rows().filter(r => r.c.who === k && r.d.due < 91).length));
    const awayTo = fmt(at(PEOPLE.PS.away), { day: 'numeric', month: 'short' });
    return head('Team', `4 people · ${S.cos.length} companies`, `<button type="button" class="xbtn" data-demo aria-disabled="true">${ic('plus')}Invite</button>`) + `
      <div class="xnote xnote--slim"><p><b>Priya Shah</b> is away until ${awayTo}. Sam Okafor is covering.</p></div>
      <div class="xcard xteam"><div class="xcard__top"><h4>Workload</h4>${legend}</div>
        <div class="xtm xtm--head"><span>Person</span><span>Next 90 days</span><span>Next 90</span><span>Companies</span><span>Overdue</span><span></span></div>
        ${people.map(k => {
          const mine = rows().filter(r => r.c.who === k), next = mine.filter(r => r.d.due < 91), over = mine.filter(r => r.s === 'over').length;
          const seg = ['over', 'act', 'soon', 'track'].map(s => { const v = next.filter(r => r.s === s).length; return v ? `<i class="b-${s}" style="flex-grow:${v}"></i>` : ''; }).join('');
          const p = PEOPLE[k];
          return `<div class="xtm"><span class="xtm__who">${k ? `<span class="xwho xwho--lg"><i>${k}</i></span>` : '<span class="xwho xwho--lg xwho--none"><i></i></span>'}<span><b>${k ? p.n : 'Unassigned'}${p && p.you ? ' <em>You</em>' : ''}</b><small>${k ? p.role : 'Needs an owner'}${p && p.away ? ` · <strong>Away until ${awayTo}</strong>` : ''}</small></span></span>
            <span class="xtm__bar${k ? '' : ' is-none'}"><span style="width:${next.length / max * 100}%">${seg}</span></span><b class="xnum">${next.length}</b><span class="xnum">${S.cos.filter(c => c.who === k).length}</span><span class="xnum">${k ? (over ? `<span class="xpill xpill--over">${over}</span>` : '0') : '–'}</span><span class="xchev">${ic('chev')}</span></div>`;
        }).join('')}</div>`;
  }

  function settings() {
    const tog = (key, label, sub, extra = '') => `<div class="xset"><div><b>${label}</b><small>${sub}</small>${extra}</div><button type="button" class="xswitch" role="switch" aria-checked="${!!S[key]}" ${key ? `data-set="${key}"` : 'data-demo aria-disabled="true"'} aria-label="${label}"><span></span></button></div>`;
    return head('Settings', 'Reminders, account and plan.') + `
      <div class="xtabs xtabs--page"><button type="button" aria-selected="true">Reminders</button><button type="button" data-demo aria-disabled="true">Account</button><button type="button" data-demo aria-disabled="true">Plan</button><button type="button" data-demo aria-disabled="true">Data &amp; privacy</button></div>
      <div class="xsetwrap"><div class="xcard"><h4>When to remind you</h4><p class="xsub">Days before each deadline. We send one email a day at 08:00, listing everything that’s due.</p>
        <div class="xoffs">${[60, 30, 14, 7, 3, 1].map(o => `<button type="button" aria-pressed="${S.offsets.has(o)}" data-off="${o}">${plural(o, 'day')}</button>`).join('')}</div></div>
      <div class="xcard"><h4>Options</h4>
        ${tog('untilFiled', 'Keep reminding until it’s filed', 'If a deadline passes, we keep sending reminders until Companies House shows it’s filed.', `<span class="xinline">After the deadline, remind me ${select('every 3 days')}</span>`)}
        ${tog('cc', 'Copy in my accountant', 'Send them the same reminders. They get their own unsubscribe link.')}
        ${tog('weekly', 'Weekly summary', 'A Monday-morning email with everything due in the next 30 days, including anything unassigned.')}
        ${tog('changes', 'Other changes on the register', 'Tell me if a company’s registered office, directors or status changes at Companies House.')}
        <div class="xset"><div><b>Calendar feed</b><small>Every deadline in Google, Apple or Outlook calendar, kept up to date.</small></div>${off(ic('calendar') + 'Set up')}</div>
        <button type="button" class="xlink" data-page="reminders">See reminder history ${ic('arrow')}</button></div></div>`;
  }

  function drawer() {
    if (!S.drawer) return '';
    const c = S.cos.find(x => x.id === S.drawer.id); if (!c) return '';
    const d = c.dl[S.drawer.dl];
    const sched = [...S.offsets].sort((a, b) => b - a).map(o => ({ o, when: at(d.due - o), sent: d.due - o <= 0 }));
    return `<div class="xscrim" data-act="close"></div>
      <aside class="xdrawer" role="dialog" aria-label="${esc(c.name)}"><span class="xgrab" aria-hidden="true"></span>
        <div class="xdrawer__head">${coAv(c)}<div><b>${esc(c.name)}</b><small>Company no. ${c.no} · sample</small></div><button type="button" class="xicon xicon--sm" data-act="close" aria-label="Close">${ic('x')}</button></div>
        <div class="xtabs">${c.dl.map((x, i) => `<button type="button" aria-selected="${i === S.drawer.dl}" data-seldl="${i}">${short(x.t)}</button>`).join('')}</div>
        <div class="xbig"><small>${d.filed ? 'Filed' : 'Due on'}</small><b>${d.filed ? 'Filed today' : fmt(at(d.due), { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}</b>${pill(d)}</div>
        <h5>Reminder schedule</h5>
        <ul class="xsched">${sched.map(r => `<li class="${d.filed && !r.sent ? 'is-stop' : r.sent ? 'is-sent' : ''}"><span>${plural(r.o, 'day')} before</span><small>${fmt(r.when, { day: 'numeric', month: 'short' })}</small><em>${r.sent ? 'Sent' : d.filed ? 'Stopped' : 'Scheduled'}</em></li>`).join('')}
          ${S.untilFiled && !d.filed ? '<li><span>Then every 3 days</span><small>until filed</small><em>Auto</em></li>' : ''}</ul>
        <div class="xdrawer__foot">${d.filed ? `<p class="xdone">${ic('check')}Filed. The remaining reminders have stopped.</p>` : `<button type="button" class="xbtn" data-act="file">Simulate filing</button><small>In Webfile this happens on its own once Companies House updates the register.</small>`}</div>
      </aside>`;
  }

  /* ---------- shell ---------- */
  const NAV = [['overview', 'Overview', 'grid'], ['companies', 'Companies', 'building'], ['deadlines', 'Deadlines', 'calendar'], ['reminders', 'Reminders', 'mail'], ['team', 'Team', 'users'], ['settings', 'Settings', 'sliders']];
  const PAGES = { overview, companies, deadlines, reminders, team, settings };
  const logo = '<p class="xlogo"><img src="assets/img/logo-dark.svg" alt="Webfile" width="132" height="26"></p>';

  function render(keepScroll) {
    const main = root.querySelector('.xmain'), y = keepScroll && main ? main.scrollTop : 0;
    const focusSearch = document.activeElement && document.activeElement.matches('[data-search]');
    root.innerHTML = `
      <div class="app__bar" aria-hidden="true"><span></span><span></span><span></span><p>app.webfile.com/${S.page}</p></div>
      <p class="xdemo">Sample dashboard for illustration only. Companies, people and figures are made up.</p>
      <div class="xapp">
        <header class="xtop">${logo}<div class="xtop__act">${bell()}<span class="xwho xwho--me"><i>AM</i></span></div></header>
        <nav class="xside" aria-label="Sample dashboard pages">${logo}
          ${NAV.map(([k, l, i]) => `<button type="button" class="xnav${S.page === k ? ' is-active' : ''}" data-page="${k}" aria-current="${S.page === k ? 'page' : 'false'}">${ic(i)}<span>${l}</span></button>`).join('')}
          <div class="xside__me"><span class="xwho xwho--me"><i>AM</i></span><span><b>Alex Morgan</b><small>Firm plan</small></span><button type="button" class="xicon xicon--sm" data-demo aria-disabled="true" aria-label="Theme">${ic('sun')}</button></div>
        </nav>
        <div class="xmain">${PAGES[S.page]()}</div>
        ${drawer()}
        <p class="xtoast${S.toast ? ' is-on' : ''}" role="status">${S.toast}</p>
      </div>`;
    const m = root.querySelector('.xmain'); if (m) m.scrollTop = y;
    if (focusSearch) { const i = root.querySelector('[data-search]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  let tt;
  const toast = msg => { S.toast = msg; render(true); clearTimeout(tt); tt = setTimeout(() => { S.toast = ''; const t = root.querySelector('.xtoast'); t && t.classList.remove('is-on'); }, 1800); };

  root.addEventListener('click', e => {
    const t = e.target.closest('button, [data-act]'); if (!t || !root.contains(t)) return;
    if (t.hasAttribute('data-demo')) return toast('Not available in this sample');
    if (t.dataset.page) { S.page = t.dataset.page; S.drawer = null; return render(); }
    if (t.dataset.filter) { S.filter = t.dataset.filter; return render(true); }
    if (t.dataset.cfilter) { S.cfilter = t.dataset.cfilter; return render(true); }
    if (t.dataset.open) { S.drawer = { id: t.dataset.open, dl: +t.dataset.dl || 0 }; render(true); root.querySelector('.xdrawer [data-act="close"]')?.focus(); return; }
    if (t.dataset.seldl) { S.drawer.dl = +t.dataset.seldl; return render(true); }
    if (t.dataset.off) { const o = +t.dataset.off; if (S.offsets.has(o) && S.offsets.size > 1) S.offsets.delete(o); else S.offsets.add(o); return render(true); }
    if (t.dataset.set) { S[t.dataset.set] = !S[t.dataset.set]; return render(true); }
    switch (t.dataset.act) {
      case 'close': S.drawer = null; return render(true);
      case 'file': { const c = S.cos.find(x => x.id === S.drawer.id), d = c.dl[S.drawer.dl]; d.filed = 0.001; S.filed.unshift({ c, t: d.t, on: today }); return render(true); }
      case 'cal-prev': S.cal = new Date(S.cal.getFullYear(), S.cal.getMonth() - 1, 1); return render(true);
      case 'cal-next': S.cal = new Date(S.cal.getFullYear(), S.cal.getMonth() + 1, 1); return render(true);
    }
  });
  root.addEventListener('input', e => { if (e.target.matches('[data-search]')) { S.q = e.target.value.slice(0, 40); render(true); } });
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && S.drawer) { S.drawer = null; render(true); } });

  render();
})();
