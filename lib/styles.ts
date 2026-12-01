/* Citation style engine.
 * Formats normalised source records into 12 standard styles plus BibTeX / RIS / CSL-JSON.
 * Output is HTML (italics/bold as <i>/<b>); use plain() for plain text. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { decodeEntities } from './sources';
import type { Source } from './types';

export type Ctx = { suffix: Map<string, string> };
export type Style = {
  name: string;
  edition: string;
  family: 'author-date' | 'numeric' | 'notes';
  listTitle: string;
  marker: 'paren' | 'sup' | 'bracket' | 'paren-num';
  disambig?: boolean;
  names?: (s: Source) => string;
  entry: (s: Source, ctx?: Ctx) => string;
  cite?: (list: Source[], ctx?: Ctx) => string;
  inName?: (s: Source) => string;
  note?: (s: Source, first: boolean, ctx?: Ctx) => string;
};


const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON_MLA = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
const MON_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_IEEE = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];

export const esc = (s: unknown) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const i = (s) => (s ? `<i>${esc(s)}</i>` : '');
const link = (u: any, label?: any) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label || u)}</a>` : '');
const doiURL = (s) => (s.doi ? `https://doi.org/${s.doi}` : '');
const hasEnd = (s) => /[.?!]["”’']?$/.test(String(s).replace(/<[^>]+>/g, '').trim());
const dot = (s) => (s ? (hasEnd(s) ? s : s + '.') : '');
// Put a comma/period inside closing quotes (American usage)
const qt = (t, p = '') => {
  const raw = esc(t);
  if (p && hasEnd(t)) return `“${raw}”`;
  return `“${raw}${p}”`;
};
const sq = (t) => `‘${esc(t)}’`;

function parseDate(s) {
  const src = s.date || '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(src);
  if (m) return { y: +m[1], m: +m[2], d: +m[3], full: true };
  if (s.year) return { y: s.year, m: s.month || 0, d: 0 };
  return null;
}
function accessed(s) {
  const d = s.accessed ? new Date(s.accessed + 'T12:00:00') : new Date();
  return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
}
const fmt = {
  mdy: (d) => (d ? `${d.m ? MONTHS[d.m - 1] + ' ' : ''}${d.d ? d.d + ', ' : ''}${d.y}` : ''),
  dmy: (d) => (d ? `${d.d ? d.d + ' ' : ''}${d.m ? MONTHS[d.m - 1] + ' ' : ''}${d.y}` : ''),
  mla: (d) => (d ? `${d.d ? d.d + ' ' : ''}${d.m ? MON_MLA[d.m - 1] + ' ' : ''}${d.y}` : ''),
  ymd: (d) => (d ? `${d.y}${d.m ? ' ' + MON_SHORT[d.m - 1] : ''}${d.d ? ' ' + d.d : ''}` : ''),
  iso: (d) => (d ? `${d.y}-${String(d.m || 1).padStart(2, '0')}-${String(d.d || 1).padStart(2, '0')}` : ''),
  apa: (d) => (d ? `${d.y}${d.m ? ', ' + MONTHS[d.m - 1] : ''}${d.d ? ' ' + d.d : ''}` : 'n.d.'),
};

/* ---------- names ---------- */
function initials(given, { dots = true, space = true } = {}) {
  if (!given) return '';
  return given.split(/\s+/).filter(Boolean).map((part) =>
    part.split('-').map((p) => {
      const ch = p.replace(/[^\p{L}]/gu, '')[0];
      return ch ? ch.toUpperCase() + (dots ? '.' : '') : '';
    }).join(dots ? '-' : '')
  ).filter(Boolean).join(dots && space ? ' ' : '');
}
const famOf = (a) => esc(a.family + (a.suffix ? ', ' + a.suffix : ''));
const inv = (a) => (a.literal || !a.given ? esc(a.family) : `${esc(a.family)}, ${esc(a.given)}`);
const nat = (a) => (a.literal || !a.given ? esc(a.family) : `${esc(a.given)} ${esc(a.family)}`);
const invInit = (a: any, o?: any) => (a.literal || !a.given ? esc(a.family) : `${esc(a.family)}, ${initials(a.given, o)}`);
const initFirst = (a) => (a.literal || !a.given ? esc(a.family) : `${initials(a.given)} ${esc(a.family)}`);
const vanc = (a) => (a.literal || !a.given ? esc(a.family) : `${esc(a.family)} ${initials(a.given, { dots: false })}`);

function andList(arr, conj = 'and', serial = true) {
  if (arr.length <= 1) return arr.join('');
  if (arr.length === 2) return `${arr[0]} ${conj} ${arr[1]}`;
  return `${arr.slice(0, -1).join(', ')}${serial ? ',' : ''} ${conj} ${arr[arr.length - 1]}`;
}

const A = (s) => s.authors || [];

/* ---------- short title & sort ---------- */
export function shortTitle(t) {
  const main = String(t).split(/[:?!]/)[0];
  const ws = main.split(/\s+/).filter(Boolean);
  return ws.length <= 4 ? main.trim() : ws.slice(0, 4).join(' ');
}
export function sortKey(s) {
  const a = A(s)[0];
  const lead = a ? `${a.family} ${a.given || ''}` : String(s.title).replace(/^(the|a|an)\s+/i, '');
  return `${lead.toLowerCase()} ${s.year || 9999} ${String(s.title).toLowerCase()}`;
}

/* year with optional disambiguation suffix (2020a) */
const Y = (s, ctx) => (s.year ? `${s.year}${(ctx && ctx.suffix && ctx.suffix.get(s.id)) || ''}` : 'n.d.');

const kindOf = (s) => (s.type === 'web' ? 'web' : s.type === 'book' || s.type === 'thesis' || s.type === 'report' ? 'book' : s.type === 'chapter' ? 'chapter' : 'article');
const site = (s) => s.site || s.container || s.publisher || 'Website';

/* =================================================================== */
export const STYLES: Record<string, Style> = {} as any;

/* ---------- APA 7 ---------- */
STYLES.apa = {
  name: 'APA', edition: '7th ed.', family: 'author-date', listTitle: 'References', marker: 'paren', disambig: true,
  names(s) {
    const a = A(s).map((x) => invInit(x));
    if (!a.length) return '';
    if (a.length === 1) return a[0];
    if (a.length <= 20) return `${a.slice(0, -1).join(', ')}, &amp; ${a[a.length - 1]}`;
    return `${a.slice(0, 19).join(', ')}, . . . ${a[a.length - 1]}`;
  },
  entry(s, ctx) {
    const n = this.names(s), k = kindOf(s), y = Y(s, ctx);
    const doi = s.doi ? link(doiURL(s)) : link(s.url);
    if (k === 'web') {
      const d = parseDate(s);
      return `${dot(esc(s.title))} (${d && d.full ? fmt.apa(d) : y}). In ${i(site(s))}. Retrieved ${fmt.mdy(accessed(s))}, from ${link(s.url)}`;
    }
    const lead = n ? `${dot(n)} (${y}).` : '';
    if (k === 'book') {
      const t = i(s.title);
      const bdoi = s.doi ? link(doiURL(s)) : '';
      return n ? `${lead} ${dot(t)} ${s.publisher ? dot(esc(s.publisher)) + ' ' : ''}${bdoi}`.trim()
        : `${dot(t)} (${y}). ${s.publisher ? dot(esc(s.publisher)) + ' ' : ''}${bdoi}`.trim();
    }
    if (k === 'chapter') {
      return `${lead || dot(esc(s.title)) + ` (${y}).`} ${n ? dot(esc(s.title)) + ' ' : ''}In ${i(s.container || 'Edited volume')}${s.pages ? ` (pp. ${esc(s.pages)})` : ''}. ${s.publisher ? dot(esc(s.publisher)) + ' ' : ''}${doi}`.trim();
    }
    const cont = s.container ? `${i(s.container)}${s.volume ? `, ${i(s.volume)}` : ''}${s.issue ? `(${esc(s.issue)})` : ''}${s.pages ? `, ${esc(s.pages)}` : ''}.` : '';
    return `${lead || dot(esc(s.title)) + ` (${y}).`} ${n ? dot(esc(s.title)) : ''} ${cont} ${doi}`.replace(/\s+/g, ' ').trim();
  },
  cite(list, ctx) {
    return '(' + list.map((s) => { const n = this.inName(s); return `${n}${/,”$/.test(n) ? ' ' : ', '}${Y(s, ctx)}`; }).join('; ') + ')';
  },
  inName(s) {
    const a = A(s);
    if (!a.length) return kindOf(s) === 'book' ? i(shortTitle(s.title)) : qt(shortTitle(s.title), ',');
    if (a.length === 1) return famOf(a[0]);
    if (a.length === 2) return `${famOf(a[0])} &amp; ${famOf(a[1])}`;
    return `${famOf(a[0])} et al.`;
  },
};

/* ---------- MLA 9 ---------- */
STYLES.mla = {
  name: 'MLA', edition: '9th ed.', family: 'author-date', listTitle: 'Works Cited', marker: 'paren',
  names(s) {
    const a = A(s);
    if (!a.length) return '';
    if (a.length === 1) return inv(a[0]);
    if (a.length === 2) return `${inv(a[0])}, and ${nat(a[1])}`;
    return `${inv(a[0])}, et al`;
  },
  entry(s) {
    const n = this.names(s), k = kindOf(s);
    const lead = n ? dot(n) + ' ' : '';
    const loc = s.doi ? doiURL(s) : (s.url || '').replace(/^https?:\/\//, '');
    if (k === 'web') {
      return `${qt(s.title, '.')} ${i(site(s))}, ${esc(s.publisher || 'Wikimedia Foundation')}, ${fmt.mla(parseDate(s))}, ${link(s.url, loc)}. Accessed ${fmt.mla(accessed(s))}.`;
    }
    if (k === 'book') {
      return `${lead}${dot(i(s.title))} ${s.publisher ? esc(s.publisher) + ', ' : ''}${s.year || 'n.d.'}${s.doi ? ', ' + link(doiURL(s)) : ''}.`;
    }
    const parts = [i(s.container)];
    if (s.volume) parts.push(`vol. ${esc(s.volume)}`);
    if (s.issue) parts.push(`no. ${esc(s.issue)}`);
    if (s.year) parts.push(String(s.year));
    if (s.pages) parts.push(`${/[–-]/.test(s.pages) ? 'pp.' : 'p.'} ${esc(s.pages)}`);
    if (loc) parts.push(link(s.doi ? doiURL(s) : s.url, loc));
    return `${lead}${qt(s.title, '.')} ${parts.filter(Boolean).join(', ')}.`;
  },
  cite(list) {
    return '(' + list.map((s) => this.inName(s)).join('; ') + ')';
  },
  inName(s) {
    const a = A(s);
    if (!a.length) return kindOf(s) === 'book' ? i(shortTitle(s.title)) : qt(shortTitle(s.title));
    if (a.length === 1) return famOf(a[0]);
    if (a.length === 2) return `${famOf(a[0])} and ${famOf(a[1])}`;
    return `${famOf(a[0])} et al.`;
  },
};

/* ---------- Chicago 17 notes-bibliography (shared with Turabian) ---------- */
function chicagoBibNames(s) {
  const a = A(s);
  if (!a.length) return '';
  if (a.length > 10) return `${inv(a[0])}, ${a.slice(1, 7).map(nat).join(', ')}, et al`;
  return andList([inv(a[0]), ...a.slice(1).map(nat)]);
}
function chicagoNoteNames(s) {
  const a = A(s);
  if (!a.length) return '';
  if (a.length > 3) return `${nat(a[0])} et al.`;
  return andList(a.map(nat));
}
function chicagoShortNames(s) {
  const a = A(s);
  if (!a.length) return '';
  if (a.length > 3) return `${famOf(a[0])} et al.`;
  return andList(a.map(famOf));
}
const NB: Omit<Style, 'name' | 'edition'> = {
  family: 'notes', listTitle: 'Bibliography', marker: 'sup',
  entry(s) {
    const n = chicagoBibNames(s), k = kindOf(s);
    const lead = n ? dot(n) + ' ' : '';
    const doi = s.doi ? link(doiURL(s)) : link(s.url);
    if (k === 'web') return `${qt(s.title, '.')} ${i(site(s))}. Last modified ${fmt.mdy(parseDate(s))}. ${doi}.`;
    if (k === 'book') return `${lead}${dot(i(s.title))} ${s.place ? esc(s.place) + ': ' : ''}${s.publisher ? esc(s.publisher) + ', ' : ''}${s.year || 'n.d.'}.${s.doi ? ' ' + doi + '.' : ''}`;
    if (k === 'chapter') return `${lead}${qt(s.title, '.')} In ${i(s.container)}${s.pages ? `, ${esc(s.pages)}` : ''}. ${s.publisher ? esc(s.publisher) + ', ' : ''}${s.year || 'n.d.'}. ${doi}${doi ? '.' : ''}`;
    return `${lead}${qt(s.title, '.')} ${i(s.container)}${s.volume ? ' ' + esc(s.volume) : ''}${s.issue ? `, no. ${esc(s.issue)}` : ''} (${s.year || 'n.d.'})${s.pages ? ': ' + esc(s.pages) : ''}.${doi ? ' ' + doi + '.' : ''}`;
  },
  note(s, first) {
    const k = kindOf(s);
    if (!first) {
      const sn = chicagoShortNames(s);
      const st = k === 'book' ? i(shortTitle(s.title)) : qt(shortTitle(s.title));
      return sn ? `${sn}, ${st}${k === 'book' ? '.' : ''}`.replace(/”$/, '.”') : `${st}`.replace(/”$/, '.”');
    }
    const n = chicagoNoteNames(s);
    const lead = n ? n + ', ' : '';
    const doi = s.doi ? link(doiURL(s)) : link(s.url);
    if (k === 'web') return `${qt(s.title, ',')} ${i(site(s))}, last modified ${fmt.mdy(parseDate(s))}, ${doi}.`;
    if (k === 'book') return `${lead}${i(s.title)} (${s.place ? esc(s.place) + ': ' : ''}${s.publisher ? esc(s.publisher) + ', ' : ''}${s.year || 'n.d.'})${s.doi ? ', ' + doi : ''}.`;
    return `${lead}${qt(s.title, ',')} ${i(s.container)}${s.volume ? ' ' + esc(s.volume) : ''}${s.issue ? `, no. ${esc(s.issue)}` : ''} (${s.year || 'n.d.'})${s.pages ? ': ' + esc(s.pages) : ''}${doi ? ', ' + doi : ''}.`;
  },
};
STYLES.chicago = { ...NB, name: 'Chicago', edition: '17th ed. · notes' } as Style;
STYLES.turabian = { ...NB, name: 'Turabian', edition: '9th ed. · notes' } as Style;

/* ---------- Chicago author-date ---------- */
STYLES.chicagoad = {
  name: 'Chicago', edition: '17th ed. · author-date', family: 'author-date', listTitle: 'References', marker: 'paren', disambig: true,
  entry(s, ctx) {
    const n = chicagoBibNames(s), k = kindOf(s), y = Y(s, ctx);
    const doi = s.doi ? link(doiURL(s)) : link(s.url);
    if (k === 'web') return `${i(site(s))}. ${y}. ${qt(s.title, '.')} Last modified ${fmt.mdy(parseDate(s))}. ${doi}.`;
    const lead = n ? `${dot(n)} ${y}.` : `${s.title ? '' : ''}`;
    if (k === 'book') return `${lead || dot(i(s.title)) + ' ' + y + '.'} ${n ? dot(i(s.title)) : ''} ${s.place ? esc(s.place) + ': ' : ''}${s.publisher ? dot(esc(s.publisher)) : ''}${s.doi ? ' ' + doi + '.' : ''}`.replace(/\s+/g, ' ').trim();
    return `${lead || qt(s.title, '.') + ' ' + y + '.'} ${n ? qt(s.title, '.') : ''} ${i(s.container)}${s.volume ? ' ' + esc(s.volume) : ''}${s.issue ? ` (${esc(s.issue)})` : ''}${s.pages ? ': ' + esc(s.pages) : ''}.${doi ? ' ' + doi + '.' : ''}`.replace(/\s+/g, ' ').trim();
  },
  inName(s) {
    const a = A(s);
    if (!a.length) return kindOf(s) === 'web' ? i(site(s)) : qt(shortTitle(s.title));
    if (a.length > 3) return `${famOf(a[0])} et al.`;
    return andList(a.map(famOf));
  },
  cite(list, ctx) { return '(' + list.map((s) => `${this.inName(s)} ${Y(s, ctx)}`).join('; ') + ')'; },
};

/* ---------- Harvard (Cite Them Right) ---------- */
STYLES.harvard = {
  name: 'Harvard', edition: 'Cite Them Right', family: 'author-date', listTitle: 'Reference list', marker: 'paren', disambig: true,
  names(s) {
    const a = A(s).map((x) => invInit(x, { space: false }));
    if (!a.length) return '';
    if (a.length >= 4) return `${a[0]} <i>et al.</i>`;
    return andList(a, 'and', false);
  },
  entry(s, ctx) {
    const n = this.names(s), k = kindOf(s), y = Y(s, ctx);
    const avail = s.doi ? ` Available at: ${link(doiURL(s))}.` : s.url ? ` Available at: ${link(s.url)} (Accessed: ${fmt.dmy(accessed(s))}).` : '';
    if (k === 'web') return `${esc(site(s))} (${y}) ${dot(i(s.title))} Available at: ${link(s.url)} (Accessed: ${fmt.dmy(accessed(s))}).`;
    const lead = n ? `${n} (${y})` : `${i(s.title)} (${y})`;
    if (k === 'book') return `${lead} ${n ? dot(i(s.title)) : '.'} ${s.place ? esc(s.place) + ': ' : ''}${s.publisher ? dot(esc(s.publisher)) : ''}${s.doi ? avail : ''}`.replace(/\s+/g, ' ').replace(' .', '.').trim();
    return `${lead} ${n ? sq(s.title) + ',' : ','} ${i(s.container)}${s.volume ? `, ${esc(s.volume)}` : ''}${s.issue ? `(${esc(s.issue)})` : ''}${s.pages ? `, pp. ${esc(s.pages)}` : ''}.${avail}`.replace(/\s+/g, ' ').replace(' ,', ',').trim();
  },
  inName(s) {
    const a = A(s);
    if (!a.length) return kindOf(s) === 'web' ? esc(site(s)) : i(shortTitle(s.title));
    if (a.length >= 4) return `${famOf(a[0])} <i>et al.</i>`;
    return andList(a.map(famOf), 'and', false);
  },
  cite(list, ctx) { return '(' + list.map((s) => `${this.inName(s)}, ${Y(s, ctx)}`).join('; ') + ')'; },
};

/* ---------- ASA 7 ---------- */
STYLES.asa = {
  name: 'ASA', edition: '7th ed.', family: 'author-date', listTitle: 'References', marker: 'paren', disambig: true,
  entry(s, ctx) {
    const a = A(s), k = kindOf(s), y = Y(s, ctx);
    const n = a.length ? andList([inv(a[0]), ...a.slice(1).map(nat)]) : '';
    if (k === 'web') return `${esc(site(s))}. ${y}. ${qt(s.title, '.')} Retrieved ${fmt.mdy(accessed(s))} (${link(s.url)}).`;
    const lead = n ? `${dot(n)} ${y}.` : `${qt(s.title, '.')} ${y}.`;
    const doi = s.doi ? ` doi:${link(doiURL(s), s.doi)}.` : '';
    if (k === 'book') return `${lead} ${n ? dot(i(s.title)) : ''} ${s.place ? esc(s.place) + ': ' : ''}${s.publisher ? dot(esc(s.publisher)) : ''}${doi}`.replace(/\s+/g, ' ').trim();
    return `${lead} ${n ? qt(s.title, '.') : ''} ${i(s.container)}${s.volume ? ' ' + esc(s.volume) : ''}${s.issue ? `(${esc(s.issue)})` : ''}${s.pages ? ':' + esc(s.pages) : ''}.${doi}`.replace(/\s+/g, ' ').trim();
  },
  inName: STYLES.chicagoad.inName,
  cite(list, ctx) { return '(' + list.map((s) => `${this.inName(s)} ${Y(s, ctx)}`).join('; ') + ')'; },
};

/* ---------- IEEE ---------- */
STYLES.ieee = {
  name: 'IEEE', edition: 'Reference Guide', family: 'numeric', listTitle: 'References', marker: 'bracket',
  entry(s) {
    const a = A(s), k = kindOf(s);
    const n = !a.length ? '' : a.length > 6 ? `${initFirst(a[0])} <i>et al.</i>` : andList(a.map(initFirst), 'and', a.length > 2);
    const lead = n ? n + ', ' : '';
    const d = parseDate(s);
    if (k === 'web') return `${qt(s.title, ',')} ${i(site(s))}. Accessed: ${MON_IEEE[accessed(s).m - 1]} ${accessed(s).d}, ${accessed(s).y}. [Online]. Available: ${link(s.url)}`;
    if (k === 'book') return `${lead}${i(s.title)}. ${s.place ? esc(s.place) + ': ' : ''}${s.publisher ? esc(s.publisher) + ', ' : ''}${s.year || 'n.d.'}${s.doi ? `, doi: ${link(doiURL(s), s.doi)}` : ''}.`;
    const parts = [i(s.container)];
    if (s.volume) parts.push(`vol. ${esc(s.volume)}`);
    if (s.issue) parts.push(`no. ${esc(s.issue)}`);
    if (s.pages) parts.push(`${/[–-]/.test(s.pages) ? 'pp.' : 'p.'} ${esc(s.pages)}`);
    parts.push(`${d && d.m ? MON_IEEE[d.m - 1] + ' ' : ''}${s.year || 'n.d.'}`);
    return `${lead}${qt(s.title, ',')} ${parts.filter(Boolean).join(', ')}${s.doi ? `, doi: ${link(doiURL(s), s.doi)}` : ''}.`;
  },
};

/* ---------- Vancouver / NLM ---------- */
function vancouverish(maxAll, keep) {
  return (s) => {
    const a = A(s).map(vanc);
    if (!a.length) return '';
    return a.length > maxAll ? `${a.slice(0, keep).join(', ')}, et al` : a.join(', ');
  };
}
STYLES.vancouver = {
  name: 'Vancouver', edition: 'NLM / ICMJE', family: 'numeric', listTitle: 'References', marker: 'paren-num',
  entry(s) {
    const n = vancouverish(6, 6)(s), k = kindOf(s);
    const lead = n ? dot(n) + ' ' : '';
    const d = parseDate(s);
    if (k === 'web') return `${esc(s.title)} [Internet]. ${esc(site(s))}; ${s.year || ''} [updated ${fmt.ymd(d)}; cited ${fmt.ymd(accessed(s))}]. Available from: ${link(s.url)}`;
    if (k === 'book') return `${lead}${dot(esc(s.title))} ${s.place ? esc(s.place) + ': ' : ''}${esc(s.publisher || '[publisher unknown]')}; ${s.year || ''}.`;
    return `${lead}${dot(esc(s.title))} ${dot(esc(s.container))} ${s.year || ''}${d && d.m ? ' ' + MON_SHORT[d.m - 1] : ''};${esc(s.volume)}${s.issue ? `(${esc(s.issue)})` : ''}${s.pages ? ':' + esc(s.pages) : ''}.${s.doi ? ` doi:${link(doiURL(s), s.doi)}` : ''}`.replace(';.', '.');
  },
};

/* ---------- AMA 11 ---------- */
STYLES.ama = {
  name: 'AMA', edition: '11th ed.', family: 'numeric', listTitle: 'References', marker: 'sup',
  entry(s) {
    const n = vancouverish(6, 3)(s), k = kindOf(s);
    const lead = n ? dot(n) + ' ' : '';
    if (k === 'web') return `${dot(esc(s.title))} ${esc(site(s))}. Updated ${fmt.mdy(parseDate(s))}. Accessed ${fmt.mdy(accessed(s))}. ${link(s.url)}`;
    if (k === 'book') return `${lead}${dot(i(s.title))} ${s.publisher ? esc(s.publisher) + '; ' : ''}${s.year || 'n.d.'}.${s.doi ? ` doi:${link(doiURL(s), s.doi)}` : ''}`;
    return `${lead}${dot(esc(s.title))} ${dot(i(s.container))} ${s.year || ''};${esc(s.volume)}${s.issue ? `(${esc(s.issue)})` : ''}${s.pages ? ':' + esc(s.pages) : ''}.${s.doi ? ` doi:${link(doiURL(s), s.doi)}` : ''}`.replace(';.', '.');
  },
};

/* ---------- ACS ---------- */
STYLES.acs = {
  name: 'ACS', edition: 'ACS Guide', family: 'numeric', listTitle: 'References', marker: 'sup',
  entry(s) {
    const a = A(s).map((x) => invInit(x));
    const n = a.length ? dot(a.join('; ')) + ' ' : '';
    const k = kindOf(s);
    if (k === 'web') return `${dot(esc(s.title))} ${esc(site(s))}. ${link(s.url)} (accessed ${fmt.iso(accessed(s))}).`;
    if (k === 'book') return `${n}${i(s.title)}; ${s.publisher ? esc(s.publisher) : ''}${s.place ? ': ' + esc(s.place) : ''}, ${s.year || 'n.d.'}.${s.doi ? ` DOI: ${link(doiURL(s), s.doi)}.` : ''}`;
    return `${n}${dot(esc(s.title))} ${i(s.container)} <b>${s.year || 'n.d.'}</b>${s.volume ? `, <i>${esc(s.volume)}</i>` : ''}${s.issue ? ` (${esc(s.issue)})` : ''}${s.pages ? `, ${esc(s.pages)}` : ''}.${s.doi ? ` DOI: ${link(doiURL(s), s.doi)}.` : ''}`;
  },
};

/* ---------- CSE 9 citation-sequence ---------- */
STYLES.cse = {
  name: 'CSE', edition: '9th ed. · C-S', family: 'numeric', listTitle: 'References', marker: 'sup',
  entry(s) {
    const n = vancouverish(10, 10)(s), k = kindOf(s);
    const lead = n ? dot(n) + ' ' : '';
    if (k === 'web') return `${esc(s.title)} [Internet]. ${esc(site(s))}; ${s.year || ''} [modified ${fmt.ymd(parseDate(s))}; accessed ${fmt.ymd(accessed(s))}]. ${link(s.url)}`;
    if (k === 'book') return `${lead}${dot(esc(s.title))} ${s.place ? esc(s.place) + ': ' : ''}${s.publisher ? esc(s.publisher) + '; ' : ''}${s.year || ''}.`;
    return `${lead}${dot(esc(s.title))} ${dot(esc(s.container))} ${s.year || ''};${esc(s.volume)}${s.issue ? `(${esc(s.issue)})` : ''}${s.pages ? ':' + esc(s.pages) : ''}.${s.doi ? ` ${link(doiURL(s))}` : ''}`.replace(';.', '.');
  },
};

/* =================================================================== */
/* Other source types: book chapters (with their editors), web pages other than
   Wikipedia, theses, reports, datasets, conference papers and preprints. Each
   style hands these to its function below; journal articles, books and
   Wikipedia entries never come here, so their output is unchanged. */

type Extra = 'chapter' | 'webpage' | 'thesis' | 'report' | 'dataset' | 'proceedings' | 'preprint';
const isWikipedia = (s) => /wikipedia/i.test(s.site || '') || /wikipedia\.org\//i.test(s.url || '');
export function extraKind(s): Extra | null {
  if (s.type === 'web') return isWikipedia(s) ? null : 'webpage';
  if (s.type === 'chapter' || s.type === 'thesis' || s.type === 'report' || s.type === 'dataset' || s.type === 'proceedings' || s.type === 'preprint') return s.type;
  return null;
}
const masters = (s) => /master|m\.?a\.?\b|m\.?s\.?c?\b|mphil/i.test(s.genre || '');
function ordinal(e) {
  const v = String(e || '').trim();
  if (!v || !/^\d+$/.test(v)) return v.replace(/\s*(edition|ed\.?)$/i, '');
  const n = +v, t = n % 100;
  return n + (t >= 11 && t <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
}
const edn = (s, word = 'ed.') => (s.edition && !/^1(st)?$/i.test(String(s.edition).trim()) ? `${ordinal(s.edition)} ${word}` : '');
const E = (s) => s.editors || [];
const plural = (s, one, many) => (E(s).length > 1 ? many : one);
const urlOf = (s) => (s.doi ? doiURL(s) : s.url || '');
const at = (s) => link(urlOf(s));
const webDate = (s) => { const d = parseDate(s); return d && d.full ? d : null; };
const pp = (s) => (s.pages ? (/[–-]/.test(s.pages) ? 'pp. ' : 'p. ') + esc(s.pages) : '');
const join = (...xs) => xs.filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/\s([,.;:])/g, '$1').replace(/\.\./g, '.').trim();

const EXTRA: Record<string, (s, k: Extra, ctx?) => string> = {};
const EXTRA_NOTE: Record<string, (s, k: Extra) => string> = {};

EXTRA.apa = function (s, k, ctx) {
  const st = STYLES.apa, n = st.names!(s), y = Y(s, ctx);
  const d = webDate(s);
  const lead = n ? `${dot(n)} (${k === 'webpage' && d ? fmt.apa(d) : y}).` : '';
  const ital = (t) => (n ? dot(i(t)) : '');
  // the site name is left out when it's the same as the author
  const siteName = s.site && !A(s).some((a) => a.family === s.site) ? dot(esc(s.site)) : '';
  if (k === 'webpage') return n ? join(lead, dot(i(s.title)), siteName, link(s.url)) : join(dot(i(s.title)), `(${d ? fmt.apa(d) : y}).`, s.site ? dot(esc(s.site)) : '', link(s.url));
  const noAuthor = (t) => (n ? '' : `${t} (${y}).`);
  if (k === 'chapter' || k === 'proceedings') {
    const eds = E(s).map(initFirst);
    const edsTxt = eds.length ? `${eds.length > 2 ? eds.slice(0, -1).join(', ') + ', &amp; ' + eds[eds.length - 1] : eds.join(' &amp; ')} (${plural(s, 'Ed.', 'Eds.')}), ` : '';
    const inner = [edn(s), s.pages ? `pp. ${esc(s.pages)}` : ''].filter(Boolean).join(', ');
    return join(lead || noAuthor(dot(esc(s.title))), n ? dot(esc(s.title)) : '', `In ${edsTxt}${i(s.container || 'Edited volume')}${inner ? ` (${inner})` : ''}.`, s.publisher ? dot(esc(s.publisher)) : '', at(s));
  }
  if (k === 'thesis') return join(lead || noAuthor(i(s.title)), n ? i(s.title) : '', `[${esc(s.genre || 'Doctoral dissertation')}${s.institution ? ', ' + esc(s.institution) : ''}].`, s.publisher && s.publisher !== s.institution ? dot(esc(s.publisher)) : '', at(s));
  if (k === 'report') return join(lead || noAuthor(i(s.title)), n ? i(s.title) : '', s.number ? `(Report No. ${esc(s.number)}).` : n ? '' : '', !s.number && n ? '' : '', s.publisher || s.institution ? dot(esc(s.publisher || s.institution)) : '', at(s)).replace(/<\/i> \(Report/, '</i> (Report').replace(/<\/i>\s(?=[A-Z<])/, '</i>. ');
  if (k === 'dataset') return join(lead || noAuthor(i(s.title)), n ? i(s.title) : '', s.version ? `(Version ${esc(s.version)})` : '', '[Data set].', s.publisher || s.container ? dot(esc(s.publisher || s.container)) : '', at(s));
  // preprint
  return join(lead || noAuthor(i(s.title)), n ? i(s.title) : '', s.number ? `(${esc(s.number)}).` : '[Preprint].', s.container || s.publisher ? dot(esc(s.container || s.publisher)) : '', at(s));
};

EXTRA.mla = function (s, k) {
  const n = STYLES.mla.names!(s);
  const lead = n ? dot(n) : '';
  const loc = s.doi ? doiURL(s) : (s.url || '').replace(/^https?:\/\//, '');
  const where = loc ? link(urlOf(s), loc) : '';
  const tail = (...xs) => xs.filter(Boolean).join(', ') + '.';
  if (k === 'webpage') { const d = webDate(s); return join(lead, qt(s.title, '.'), tail(i(s.site || ''), d ? fmt.mla(d) : '', where), d ? '' : `Accessed ${fmt.mla(accessed(s))}.`); }
  if (k === 'chapter' || k === 'proceedings') {
    const eds = E(s).length ? `edited by ${andList(E(s).map(nat))}` : '';
    return join(lead, qt(s.title, '.'), tail(i(s.container), eds, edn(s), esc(s.publisher || ''), s.year ? String(s.year) : '', pp(s), where));
  }
  if (k === 'thesis') return join(lead, dot(i(s.title)), `${s.year || 'n.d.'}.`, tail(esc(s.institution || s.publisher || ''), masters(s) ? 'Master’s thesis' : 'PhD dissertation', where));
  if (k === 'report') return join(lead, dot(i(s.title)), tail(s.number ? `Report no. ${esc(s.number)}` : '', esc(s.publisher || s.institution || ''), s.year ? String(s.year) : '', where));
  if (k === 'dataset') return join(lead, dot(i(s.title)), tail(s.version ? `version ${esc(s.version)}` : '', esc(s.publisher || s.container || ''), s.year ? String(s.year) : '', where));
  return join(lead, qt(s.title, '.'), tail(i(s.container || s.publisher || ''), s.year ? String(s.year) : '', s.number ? esc(s.number) : '', where));
};

/* Chicago notes-bibliography (and Turabian): bibliography entries and first notes */
function nbParts(s, k, note) {
  const doi = at(s);
  const pub = [s.place ? esc(s.place) + ': ' : '', s.publisher ? esc(s.publisher) : ''].join('');
  if (k === 'webpage') { const d = webDate(s); return note ? [qt(s.title, ','), s.site ? esc(s.site) + ',' : '', d ? `last modified ${fmt.mdy(d)},` : `accessed ${fmt.mdy(accessed(s))},`, doi + '.'] : [qt(s.title, '.'), s.site ? dot(esc(s.site)) : '', d ? `Last modified ${fmt.mdy(d)}.` : `Accessed ${fmt.mdy(accessed(s))}.`, doi ? doi + '.' : '']; }
  if (k === 'chapter' || k === 'proceedings') {
    const eds = E(s).length ? `${note ? 'ed.' : 'edited by'} ${andList(E(s).map(nat))}` : '';
    return note
      ? [qt(s.title, ','), `in ${i(s.container)}${eds ? ', ' + eds : ''}${edn(s) ? ', ' + edn(s) : ''} (${[pub, s.year || 'n.d.'].filter(Boolean).join(', ')})${s.pages ? ', ' + esc(s.pages) : ''}${doi ? ', ' + doi : ''}.`]
      : [qt(s.title, '.'), `In ${i(s.container)}${eds ? ', ' + eds : ''}${s.pages ? ', ' + esc(s.pages) : ''}.`, edn(s) ? cap1(edn(s)) + '.' : '', `${pub ? pub + ', ' : ''}${s.year || 'n.d.'}.`, doi ? doi + '.' : ''];
  }
  if (k === 'thesis') return note ? [qt(s.title, ''), `(${masters(s) ? 'master’s thesis' : 'PhD diss.'}, ${esc(s.institution || s.publisher || '')}, ${s.year || 'n.d.'})${doi ? ', ' + doi : ''}.`] : [qt(s.title, '.'), `${masters(s) ? 'Master’s thesis' : 'PhD diss.'}, ${esc(s.institution || s.publisher || '')}, ${s.year || 'n.d.'}.`, doi ? doi + '.' : ''];
  if (k === 'report') return note ? [`${i(s.title)}${s.number ? `, report no. ${esc(s.number)}` : ''} (${[pub || esc(s.institution || ''), s.year || 'n.d.'].filter(Boolean).join(', ')})${doi ? ', ' + doi : ''}.`] : [dot(i(s.title)), s.number ? `Report no. ${esc(s.number)}.` : '', `${pub || esc(s.institution || '')}${pub || s.institution ? ', ' : ''}${s.year || 'n.d.'}.`, doi ? doi + '.' : ''];
  if (k === 'dataset') return note ? [`${i(s.title)}${s.version ? `, version ${esc(s.version)}` : ''} (${[esc(s.publisher || s.container || ''), s.year || 'n.d.'].filter(Boolean).join(', ')})${doi ? ', ' + doi : ''}.`] : [dot(i(s.title)), s.version ? `Version ${esc(s.version)}.` : '', `${esc(s.publisher || s.container || '')}${s.publisher || s.container ? ', ' : ''}${s.year || 'n.d.'}.`, doi ? doi + '.' : ''];
  return note ? [qt(s.title, ','), `${esc(s.container || s.publisher || 'preprint')}${s.number ? ', ' + esc(s.number) : ''} (${s.year || 'n.d.'})${doi ? ', ' + doi : ''}.`] : [qt(s.title, '.'), `${esc(s.container || s.publisher || 'Preprint')}${s.number ? ', ' + esc(s.number) : ''}, ${s.year || 'n.d.'}.`, doi ? doi + '.' : ''];
}
const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
EXTRA.chicago = EXTRA.turabian = function (s, k) {
  const n = chicagoBibNames(s);
  return join(n ? dot(n) : '', ...nbParts(s, k, false));
};
EXTRA_NOTE.chicago = EXTRA_NOTE.turabian = function (s, k) {
  const n = chicagoNoteNames(s);
  return join(n ? n + ',' : '', ...nbParts(s, k, true));
};

EXTRA.chicagoad = function (s, k, ctx) {
  const n = chicagoBibNames(s), y = Y(s, ctx);
  const parts = nbParts({ ...s, year: null }, k, false).map((p) => p.replace(/(,\s)?n\.d\.\./, '.').replace(/^\./, ''));
  if (!n && k === 'webpage') return join(dot(i(s.site || 'Website')), `${y}.`, ...parts.filter((p) => !p.startsWith(esc(s.site || '\u0000'))));
  return join(n ? `${dot(n)} ${y}.` : `${parts.shift()} ${y}.`, ...parts);
};

EXTRA.harvard = function (s, k, ctx) {
  const n = STYLES.harvard.names!(s), y = Y(s, ctx);
  const avail = s.doi ? `Available at: ${link(doiURL(s))}.` : s.url ? `Available at: ${link(s.url)} (Accessed: ${fmt.dmy(accessed(s))}).` : '';
  const pub = [s.place ? esc(s.place) + ': ' : '', s.publisher ? esc(s.publisher) : ''].join('');
  if (k === 'webpage') return join(`${n || esc(s.site || 'Website')} (${y})`, dot(i(s.title)), avail);
  const lead = `${n || i(s.title)} (${y})`;
  if (k === 'chapter' || k === 'proceedings') {
    const eds = E(s).length ? `${andList(E(s).map((x) => invInit(x, { space: false })), 'and', false)} (${plural(s, 'ed.', 'eds')}) ` : '';
    return join(lead, n ? sq(s.title) + ',' : ',', `in ${eds}${i(s.container)}.`, edn(s, 'edn.') ? edn(s, 'edn.') + '.' : '', pub ? pub + (s.pages ? ',' : '.') : '', s.pages ? `pp. ${esc(s.pages)}.` : '', avail);
  }
  if (k === 'thesis') return join(lead, n ? dot(i(s.title)) : '.', `${masters(s) ? 'Master’s thesis' : 'PhD thesis'}.`, s.institution ? dot(esc(s.institution)) : '', avail);
  if (k === 'report') return join(lead, n ? dot(i(s.title)) : '.', s.number ? `Report no. ${esc(s.number)}.` : '', pub || s.institution ? dot(pub || esc(s.institution)) : '', avail);
  if (k === 'dataset') return join(lead, n ? i(s.title) : '', s.version ? `(Version ${esc(s.version)})` : '', '[Dataset].', s.publisher || s.container ? dot(esc(s.publisher || s.container)) : '', avail);
  return join(lead, n ? sq(s.title) + ',' : ',', `${i(s.container || s.publisher || '')} [Preprint].`, avail);
};

EXTRA.asa = function (s, k, ctx) {
  const a = A(s), y = Y(s, ctx);
  const n = a.length ? andList([inv(a[0]), ...a.slice(1).map(nat)]) : '';
  const doi = s.doi ? `doi:${link(doiURL(s), s.doi)}.` : '';
  const pub = [s.place ? esc(s.place) + ': ' : '', s.publisher ? esc(s.publisher) : ''].join('');
  const lead = n ? `${dot(n)} ${y}.` : '';
  if (k === 'webpage') return join(n ? lead : `${esc(s.site || 'Website')}. ${y}.`, qt(s.title, '.'), n && s.site ? dot(esc(s.site)) : '', `Retrieved ${fmt.mdy(accessed(s))} (${link(s.url)}).`);
  if (k === 'chapter' || k === 'proceedings') return join(lead || `${qt(s.title, '.')} ${y}.`, n ? qt(s.title, '.') : '', `${s.pages ? `Pp. ${esc(s.pages)} in` : 'In'} ${i(s.container)}${E(s).length ? `, edited by ${andList(E(s).map(nat))}` : ''}.`, pub ? dot(pub) : '', doi);
  if (k === 'thesis') return join(lead || `${qt(s.title, '.')} ${y}.`, n ? qt(s.title, '.') : '', `${masters(s) ? 'Master’s thesis' : 'PhD dissertation'}, ${esc(s.institution || s.publisher || '')}.`, doi);
  if (k === 'report') return join(lead || `${dot(i(s.title))} ${y}.`, n ? dot(i(s.title)) : '', s.number ? `Report no. ${esc(s.number)}.` : '', pub || s.institution ? dot(pub || esc(s.institution)) : '', doi);
  if (k === 'dataset') return join(lead || `${dot(i(s.title))} ${y}.`, n ? dot(i(s.title)) : '', s.version ? `Version ${esc(s.version)}.` : '', s.publisher || s.container ? dot(esc(s.publisher || s.container)) : '', doi);
  return join(lead || `${qt(s.title, '.')} ${y}.`, n ? qt(s.title, '.') : '', s.container || s.publisher ? dot(i(s.container || s.publisher)) : '', doi);
};

EXTRA.ieee = function (s, k) {
  const a = A(s);
  const n = !a.length ? '' : a.length > 6 ? `${initFirst(a[0])} <i>et al.</i>` : andList(a.map(initFirst), 'and', a.length > 2);
  const lead = n ? n + ',' : '';
  const doi = s.doi ? `doi: ${link(doiURL(s), s.doi)}.` : '';
  const pub = [s.place ? esc(s.place) + ': ' : '', s.publisher ? esc(s.publisher) : ''].join('');
  const yr = s.year || 'n.d.';
  if (k === 'webpage') return join(lead, qt(s.title, ','), s.site ? i(s.site) + '.' : '', `Accessed: ${MON_IEEE[accessed(s).m - 1]} ${accessed(s).d}, ${accessed(s).y}. [Online]. Available: ${link(s.url)}`);
  if (k === 'chapter') {
    const eds = E(s).length ? `, ${andList(E(s).map(initFirst), 'and', E(s).length > 2)}, ${plural(s, 'Ed.', 'Eds.')}` : '';
    return join(lead, qt(s.title, ','), `in ${i(s.container)}${edn(s) ? ', ' + edn(s) : ''}${eds}.`, `${pub ? pub + ', ' : ''}${yr}${s.pages ? ', ' + pp(s) : ''}${doi ? ', ' + doi : '.'}`);
  }
  if (k === 'proceedings') return join(lead, qt(s.title, ','), `in ${i(s.container)}, ${yr}${s.pages ? ', ' + pp(s) : ''}${doi ? ', ' + doi : '.'}`);
  if (k === 'thesis') return join(lead, qt(s.title, ','), `${masters(s) ? 'M.S. thesis' : 'Ph.D. dissertation'}, ${esc(s.institution || s.publisher || '')}${s.place ? ', ' + esc(s.place) : ''}, ${yr}.`, doi);
  if (k === 'report') return join(lead, qt(s.title, ','), `${esc(s.publisher || s.institution || '')}${s.place ? ', ' + esc(s.place) : ''},${s.number ? ` Rep. ${esc(s.number)},` : ''} ${yr}.`, doi);
  if (k === 'dataset') return join(lead, `${i(s.title)},`, s.version ? `ver. ${esc(s.version)},` : '', `${esc(s.publisher || s.container || '')}${s.publisher || s.container ? ', ' : ''}${yr}.`, doi);
  return join(lead, qt(s.title, ','), `${s.number ? i(esc(s.number)) + ', ' : esc(s.container || s.publisher || '') + ', '}${yr}.`, doi);
};

/* Vancouver and CSE share their shapes; AMA italicises titles of whole works */
function vancouverExtra(names, cse) {
  return function (s, k) {
    const n = names(s);
    const lead = n ? dot(n) : '';
    const doi = s.doi ? (cse ? link(doiURL(s)) : `doi:${link(doiURL(s), s.doi)}`) : '';
    const pub = `${s.place ? esc(s.place) + ': ' : ''}${esc(s.publisher || s.institution || '[publisher unknown]')}; ${s.year || ''}.`;
    if (k === 'webpage') { const d = webDate(s); return join(lead, `${esc(s.title)} [Internet].`, `${esc(s.site || 'Website')}; ${s.year || ''} [${d ? (cse ? 'modified ' : 'updated ') + fmt.ymd(d) + '; ' : ''}${cse ? 'accessed' : 'cited'} ${fmt.ymd(accessed(s))}].`, `${cse ? '' : 'Available from: '}${link(s.url)}`); }
    if (k === 'chapter' || k === 'proceedings') {
      const eds = E(s).length ? `${E(s).map(vanc).join(', ')}, ${plural(s, 'editor', 'editors')}.` : '';
      return join(lead, dot(esc(s.title)), `In: ${eds}`, dot(esc(s.container)), edn(s) ? edn(s) + '.' : '', pub, s.pages ? `p. ${esc(s.pages)}.` : '', doi);
    }
    if (k === 'thesis') return join(lead, `${esc(s.title)} [${masters(s) ? 'master’s thesis' : 'dissertation'}].`, `${s.place ? esc(s.place) + ': ' : ''}${esc(s.institution || s.publisher || '')}; ${s.year || ''}.`, doi);
    if (k === 'report') return join(lead, dot(esc(s.title)), pub, s.number ? `Report No.: ${esc(s.number)}.` : '', doi);
    if (k === 'dataset') return join(lead, `${esc(s.title)} [dataset].`, s.version ? `Version ${esc(s.version)}.` : '', `${esc(s.publisher || s.container || '')}; ${s.year || ''}.`, doi);
    return join(lead, `${esc(s.title)} [Preprint].`, `${esc(s.container || s.publisher || '')}; ${s.year || ''}.`, doi);
  };
}
EXTRA.vancouver = vancouverExtra(vancouverish(6, 6), false);
EXTRA.cse = vancouverExtra(vancouverish(10, 10), true);
EXTRA.ama = function (s, k) {
  const n = vancouverish(6, 3)(s);
  const lead = n ? dot(n) : '';
  const doi = s.doi ? `doi:${link(doiURL(s), s.doi)}` : s.url ? link(s.url) : '';
  if (k === 'webpage') { const d = webDate(s); return join(lead, dot(esc(s.title)), s.site ? dot(esc(s.site)) : '', d ? `Updated ${fmt.mdy(d)}.` : '', `Accessed ${fmt.mdy(accessed(s))}.`, link(s.url)); }
  if (k === 'chapter' || k === 'proceedings') {
    const eds = E(s).length ? `${E(s).map(vanc).join(', ')}, ${plural(s, 'ed', 'eds')}.` : '';
    return join(lead, dot(esc(s.title)), `In: ${eds}`, dot(i(s.container)), edn(s) ? edn(s) + '.' : '', `${s.publisher ? esc(s.publisher) + '; ' : ''}${s.year || ''}${s.pages ? ':' + esc(s.pages) : ''}.`, doi);
  }
  if (k === 'thesis') return join(lead, dot(i(s.title)), `${masters(s) ? 'Master’s thesis' : 'Dissertation'}.`, `${esc(s.institution || s.publisher || '')}; ${s.year || ''}.`, doi);
  if (k === 'report') return join(lead, dot(i(s.title)), `${esc(s.publisher || s.institution || '')}; ${s.year || ''}.`, s.number ? `Report ${esc(s.number)}.` : '', doi);
  if (k === 'dataset') return join(lead, dot(i(s.title)), s.version ? `Version ${esc(s.version)}.` : '', `${esc(s.publisher || s.container || '')}; ${s.year || ''}.`, doi);
  return join(lead, dot(esc(s.title)), dot(i(s.container || s.publisher || '')), `Preprint posted online ${s.year || ''}.`, doi);
};

EXTRA.acs = function (s, k) {
  const a = A(s).map((x) => invInit(x));
  const n = a.length ? dot(a.join('; ')) : '';
  const doi = s.doi ? `DOI: ${link(doiURL(s), s.doi)}.` : '';
  const pub = `${s.publisher ? esc(s.publisher) : ''}${s.place ? ': ' + esc(s.place) : ''}`;
  if (k === 'webpage') return join(n, dot(esc(s.title)), s.site ? dot(esc(s.site)) : '', `${link(s.url)} (accessed ${fmt.iso(accessed(s))}).`);
  if (k === 'chapter' || k === 'proceedings') {
    const eds = E(s).length ? `; ${E(s).map((x) => invInit(x)).join('; ')}, ${plural(s, 'Ed.', 'Eds.')}` : '';
    return join(n, dot(esc(s.title)), `In ${i(s.container)}${edn(s) ? ', ' + edn(s) : ''}${eds}; ${pub}${pub ? ', ' : ''}${s.year || 'n.d.'}${s.pages ? `; pp ${esc(s.pages)}` : ''}.`, doi);
  }
  if (k === 'thesis') return join(n, dot(esc(s.title)), `${masters(s) ? 'M.S. Thesis' : 'Ph.D. Dissertation'}, ${esc(s.institution || s.publisher || '')}${s.place ? ', ' + esc(s.place) : ''}, ${s.year || 'n.d.'}.`, doi);
  if (k === 'report') return join(n, `${i(s.title)};`, s.number ? `Report ${esc(s.number)};` : '', `${pub || esc(s.institution || '')}${pub || s.institution ? ', ' : ''}${s.year || 'n.d.'}.`, doi);
  if (k === 'dataset') return join(n, dot(esc(s.title)), `${i(s.publisher || s.container || '')}${s.publisher || s.container ? ', ' : ''}${s.year || 'n.d.'}.`, s.version ? `Version ${esc(s.version)}.` : '', doi);
  return join(n, dot(esc(s.title)), `${i(s.container || s.publisher || '')} <b>${s.year || 'n.d.'}</b>${s.number ? ', ' + esc(s.number) : ''}.`, doi);
};

/* hand the other source types to the functions above */
Object.entries(STYLES).forEach(([id, st]) => {
  const base = st.entry;
  st.entry = function (s, ctx) {
    const k = extraKind(s);
    return k && EXTRA[id] ? EXTRA[id].call(this, s, k, ctx) : base.call(this, s, ctx);
  };
  const note = st.note;
  if (note && EXTRA_NOTE[id]) {
    st.note = function (s, first, ctx) {
      const k = extraKind(s);
      return k && first ? EXTRA_NOTE[id](s, k) : note.call(this, s, first, ctx);
    };
  }
});

/* Note/short forms for styles that don't define them (used for footnote/endnote output) */
Object.values(STYLES).forEach((st) => {
  if (!st.note) {
    st.note = function (s, first, ctx) {
      if (first || st.family === 'numeric') return st.entry(s, ctx);
      return st.inName ? `${st.inName(s)}${st.family === 'author-date' && st !== STYLES.mla ? (st.name === 'APA' || st.name === 'Harvard' ? ', ' : ' ') + Y(s, ctx) : ''}.` : st.entry(s, ctx);
    };
  }
});

/* ---------- numeric markers ---------- */
function compress(nums) {
  nums = ([...new Set(nums)] as number[]).sort((a, b) => a - b);
  const out: number[][] = [];
  for (let k = 0; k < nums.length; k++) {
    let j = k;
    while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++;
    if (j - k >= 2) out.push([nums[k], nums[j]]);
    else for (let t = k; t <= j; t++) out.push([nums[t]]);
    k = j;
  }
  return out;
}
export function numericMarker(style, nums) {
  const groups = compress(nums);
  if (style.marker === 'bracket') return groups.map((g) => (g.length === 2 ? `[${g[0]}]–[${g[1]}]` : `[${g[0]}]`)).join(', ');
  const inner = groups.map((g) => (g.length === 2 ? `${g[0]}–${g[1]}` : `${g[0]}`)).join(',');
  return style.marker === 'paren-num' ? `(${inner})` : inner;
}

/* ---------- exports ---------- */
function bibKey(s, used) {
  const fam = (A(s)[0] ? A(s)[0].family : s.title.split(/\s+/)[0] || 'anon').normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase() || 'anon';
  const word = (String(s.title).toLowerCase().replace(/^(the|a|an)\s+/, '').match(/[a-z]{3,}/) || ['x'])[0];
  let key = `${fam}${s.year || 'nd'}${word}`;
  let n = 1;
  while (used.has(key)) key = `${fam}${s.year || 'nd'}${word}${++n}`;
  used.add(key);
  return key;
}
const bibEsc = (s) => String(s || '').replace(/([{}&%$#_])/g, '\\$1');
export function bibtex(list) {
  const used = new Set();
  return list.map((s) => {
    const k = kindOf(s);
    const type = k === 'book' ? 'book' : k === 'chapter' ? 'incollection' : k === 'web' ? 'misc' : s.type === 'proceedings' ? 'inproceedings' : 'article';
    const f: string[] = [];
    const add = (name, v) => v && f.push(`  ${name.padEnd(9)} = {${v}}`);
    add('title', `{${bibEsc(s.title)}}`);
    add('author', A(s).map((a) => (a.literal ? `{${bibEsc(a.family)}}` : `${bibEsc(a.family)}, ${bibEsc(a.given)}`)).join(' and '));
    add(type === 'article' ? 'journal' : type === 'incollection' ? 'booktitle' : type === 'inproceedings' ? 'booktitle' : '', bibEsc(s.container));
    add('year', s.year);
    add('volume', s.volume); add('number', s.issue);
    add('pages', s.pages && s.pages.replace('–', '--'));
    add('publisher', bibEsc(s.publisher)); add('address', bibEsc(s.place));
    add('doi', s.doi); add('isbn', s.isbn);
    add('url', s.url);
    if (k === 'web') add('urldate', fmt.iso(accessed(s)));
    return `@${type}{${bibKey(s, used)},\n${f.filter((x) => !/^\s+=/.test(x)).join(',\n')}\n}`;
  }).join('\n\n');
}
export function ris(list) {
  return list.map((s) => {
    const k = kindOf(s);
    const ty = k === 'book' ? 'BOOK' : k === 'chapter' ? 'CHAP' : k === 'web' ? 'ELEC' : s.type === 'proceedings' ? 'CPAPER' : 'JOUR';
    const L = [`TY  - ${ty}`, `TI  - ${s.title}`];
    A(s).forEach((a) => L.push(`AU  - ${a.literal ? a.family : `${a.family}, ${a.given}`}`));
    if (s.year) L.push(`PY  - ${s.year}`);
    if (s.date) L.push(`DA  - ${s.date.replace(/-/g, '/')}`);
    if (s.container) L.push(`${k === 'article' ? 'JO' : 'T2'}  - ${s.container}`);
    if (s.volume) L.push(`VL  - ${s.volume}`);
    if (s.issue) L.push(`IS  - ${s.issue}`);
    if (s.pages) { const [sp, ep] = s.pages.split('–'); L.push(`SP  - ${sp}`); if (ep) L.push(`EP  - ${ep}`); }
    if (s.publisher) L.push(`PB  - ${s.publisher}`);
    if (s.place) L.push(`CY  - ${s.place}`);
    if (s.isbn) L.push(`SN  - ${s.isbn}`);
    if (s.doi) L.push(`DO  - ${s.doi}`);
    if (s.url) L.push(`UR  - ${s.url}`);
    if (k === 'web') L.push(`Y2  - ${fmt.iso(accessed(s))}`);
    if (s.abstract && k !== 'book') L.push(`AB  - ${s.abstract.slice(0, 2000)}`);
    L.push('ER  - ');
    return L.join('\r\n');
  }).join('\r\n\r\n');
}
export function csljson(list) {
  const map = { article: 'article-journal', book: 'book', chapter: 'chapter', web: 'webpage', preprint: 'article', proceedings: 'paper-conference', dataset: 'dataset', thesis: 'thesis', report: 'report' };
  const used = new Set();
  return JSON.stringify(list.map((s) => {
    const o: any = { id: bibKey(s, used), type: map[s.type] || 'article-journal', title: s.title };
    if (A(s).length) o.author = A(s).map((a) => (a.literal ? { literal: a.family } : { family: a.family, given: a.given }));
    if (s.year) { const d = parseDate(s)!; o.issued = { 'date-parts': [[d.y, d.m, d.d].filter(Boolean)] }; }
    if (s.container) o['container-title'] = s.container;
    ['volume', 'issue', 'publisher'].forEach((k) => s[k] && (o[k] = s[k]));
    if (s.place) o['publisher-place'] = s.place;
    if (s.pages) o.page = s.pages.replace('–', '-');
    if (s.doi) o.DOI = s.doi;
    if (s.isbn) o.ISBN = s.isbn;
    if (s.url) o.URL = s.url;
    if (s.type === 'web') { const a = accessed(s); o.accessed = { 'date-parts': [[a.y, a.m, a.d]] }; }
    return o;
  }), null, 2);
}

export function plain(html: string): string {
  return decodeEntities(String(html).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
}

/* Build year-suffix disambiguation (Smith 2020a / 2020b) */
export function disambiguate(style, list) {
  const suffix = new Map();
  if (!style.disambig || !style.inName) return { suffix };
  const groups = new Map();
  list.forEach((s) => {
    const k = plain(style.inName(s)) + '|' + (s.year || 'nd');
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(s);
  });
  groups.forEach((g) => {
    if (g.length < 2) return;
    g.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    g.forEach((s, idx) => suffix.set(s.id, (s.year ? '' : '-') + String.fromCharCode(97 + idx)));
  });
  return { suffix };
}

export const ORDER = ['apa', 'mla', 'chicago', 'chicagoad', 'harvard', 'turabian', 'asa', 'ieee', 'vancouver', 'ama', 'acs', 'cse'];


export const STYLE_GROUPS: [string, string[]][] = [
  ['Author–date', ['apa', 'mla', 'harvard', 'chicagoad', 'asa']],
  ['Numeric', ['ieee', 'vancouver', 'ama', 'acs', 'cse']],
  ['Notes', ['chicago', 'turabian']],
];

/* Sample records used for the style specimens. */
export const SPECIMENS: Record<'article' | 'book' | 'web', Source> = {
  article: { id: 'spec-a', provider: 'Specimen', type: 'article', title: 'Deep learning', authors: [{ given: 'Yann', family: 'LeCun' }, { given: 'Yoshua', family: 'Bengio' }, { given: 'Geoffrey', family: 'Hinton' }], year: 2015, date: '2015-05-28', container: 'Nature', volume: '521', issue: '7553', pages: '436–444', doi: '10.1038/nature14539', url: 'https://doi.org/10.1038/nature14539', publisher: 'Springer Nature' },
  book: { id: 'spec-b', provider: 'Specimen', type: 'book', title: 'Thinking, Fast and Slow', authors: [{ given: 'Daniel', family: 'Kahneman' }], year: 2011, publisher: 'Farrar, Straus and Giroux', place: 'New York', isbn: '9780374275631', url: 'https://openlibrary.org/works/OL15936512W' },
  web: { id: 'spec-w', provider: 'Specimen', type: 'web', title: 'Photosynthesis', authors: [], site: 'Wikipedia', publisher: 'Wikimedia Foundation', year: 2026, date: '2026-10-21', accessed: '2026-11-04', url: 'https://en.wikipedia.org/wiki/Photosynthesis' },
};

/* Formatted specimen strings for one style and one record. */
export function specimen(id: string, s: Source) {
  const st = STYLES[id];
  const ctx = disambiguate(st, [s]);
  const prefix = st.family === 'numeric' ? (st.marker === 'bracket' ? '[1] ' : '1. ') : '';
  const entry = prefix + st.entry(s, ctx);
  const inText =
    st.family === 'author-date'
      ? st.cite!([s], ctx)
      : st.family === 'numeric'
        ? numericMarker(st, [1])
        : st.note!(s, true, ctx);
  return { style: st, entry, inText, inTextLabel: st.family === 'notes' ? 'First note' : 'In text' };
}
