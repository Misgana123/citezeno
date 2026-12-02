/* The printable cheat sheet for each style (/styles/[id]/cheat-sheet.pdf, design
   12B): a navy header, two columns with one example per source type and a
   key-rules box, on one A4 page. The examples come from the style engine, so
   the sheet always matches the generator. Built with pdf-lib and the PDF base
   fonts (nothing embedded), at build time. */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { SOURCE_GUIDES } from '../source-guides';
import type { StyleGuide } from '../style-guides';
import { plain, specimen } from '../styles';

export type Run = { text: string; i?: boolean; b?: boolean };

const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const decode = (s: string) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITY[e] ?? m)));

/* the engine's HTML as runs of plain, italic and bold text (other tags dropped) */
export function htmlRuns(html: string): Run[] {
  const out: Run[] = [];
  let i = 0;
  let b = 0;
  for (const part of html.split(/(<[^>]+>)/)) {
    if (!part) continue;
    const tag = /^<(\/?)(i|em|b|strong)\b/i.exec(part);
    if (tag) {
      const d = tag[1] ? -1 : 1;
      if (/^(i|em)$/i.test(tag[2])) i = Math.max(0, i + d);
      else b = Math.max(0, b + d);
    } else if (!part.startsWith('<')) {
      const text = decode(part);
      const last = out.at(-1);
      if (last && !!last.i === i > 0 && !!last.b === b > 0) last.text += text;
      else out.push({ text, ...(i ? { i: true } : {}), ...(b ? { b: true } : {}) });
    }
  }
  return out;
}

type Fonts = { r: PDFFont; i: PDFFont; b: PDFFont; bi: PDFFont; sans: PDFFont; sansB: PDFFont };
const face = (f: Fonts, r: Run) => (r.i && r.b ? f.bi : r.i ? f.i : r.b ? f.b : f.r);

const LETTER: Record<string, string> = { Ł: 'L', ł: 'l', Đ: 'D', đ: 'd', Ħ: 'H', ħ: 'h', ı: 'i', ŀ: 'l', Ŧ: 'T', ŧ: 't', '\u2009': ' ', '\u202f': ' ', '\u2212': '-', '\u2010': '-', '\u2011': '-' };

/* only characters the base fonts can draw: accents fall back to the bare letter */
function safe(font: PDFFont, s: string) {
  let out = '';
  for (const ch of s) {
    try {
      font.encodeText(ch);
      out += ch;
    } catch {
      const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
      out += base !== ch && base ? safe(font, base) : ch === ' ' || ch === ' ' ? ' ' : '?';
    }
  }
  return out;
}

type Word = { text: string; font: PDFFont; w: number; space: boolean };
type Line = { words: Word[]; indent: number };

/* wraps runs into lines of the width, with a hanging indent after the first line */
function wrap(runs: Run[], fonts: Fonts, size: number, width: number, hang: number): Line[] {
  const words: Word[] = [];
  for (const r of runs) {
    const font = face(fonts, r);
    for (const tok of safe(font, r.text).split(/(\s+)/)) {
      if (!tok) continue;
      if (/^\s+$/.test(tok)) {
        if (words.length) words[words.length - 1].space = true;
        continue;
      }
      words.push({ text: tok, font, w: font.widthOfTextAtSize(tok, size), space: false });
    }
  }
  const lines: Line[] = [];
  let cur: Line = { words: [], indent: 0 };
  let x = 0;
  const room = () => width - cur.indent;
  const push = () => {
    lines.push(cur);
    cur = { words: [], indent: hang };
    x = 0;
  };
  for (let w of words) {
    const gap = cur.words.length && cur.words[cur.words.length - 1].space ? w.font.widthOfTextAtSize(' ', size) : 0;
    if (cur.words.length && x + gap + w.w > room()) push();
    // a word longer than a whole line (a long link) breaks anywhere
    while (w.w > room()) {
      let n = w.text.length;
      while (n > 1 && w.font.widthOfTextAtSize(w.text.slice(0, n), size) > room() - x) n--;
      const head = w.text.slice(0, n);
      cur.words.push({ ...w, text: head, w: w.font.widthOfTextAtSize(head, size), space: false });
      push();
      const rest = w.text.slice(n);
      w = { ...w, text: rest, w: w.font.widthOfTextAtSize(rest, size) };
    }
    const g = cur.words.length && cur.words[cur.words.length - 1].space ? w.font.widthOfTextAtSize(' ', size) : 0;
    cur.words.push(w);
    x += g + w.w;
  }
  if (cur.words.length) lines.push(cur);
  return lines;
}

function drawLines(page: PDFPage, lines: Line[], x: number, y: number, size: number, lead: number, color = INK) {
  for (const l of lines) {
    let cx = x + l.indent;
    l.words.forEach((w, k) => {
      page.drawText(w.text, { x: cx, y, size, font: w.font, color });
      cx += w.w + (w.space && k < l.words.length - 1 ? w.font.widthOfTextAtSize(' ', size) : 0);
    });
    y -= lead;
  }
  return y;
}

const NAVY = rgb(0x13 / 255, 0x3a / 255, 0x63 / 255);
const INK = rgb(0x13 / 255, 0x21 / 255, 0x3a / 255);
const MUTED = rgb(0x5f / 255, 0x6a / 255, 0x81 / 255);
const AMBER = rgb(0x8a / 255, 0x5d / 255, 0x06 / 255);
const RULE = rgb(0xe3 / 255, 0xe6 / 255, 0xea / 255);
const PALE = rgb(0xa9 / 255, 0xc3 / 255, 0xd6 / 255);

const W = 595.28;
const H = 841.89;
const M = 40;
const GAP = 22;
const COL = (W - 2 * M - GAP) / 2;

export async function cheatSheetPdf(id: string, g: StyleGuide, host = 'citexiv.com'): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fonts: Fonts = {
    r: await doc.embedFont(StandardFonts.TimesRoman),
    i: await doc.embedFont(StandardFonts.TimesRomanItalic),
    b: await doc.embedFont(StandardFonts.TimesRomanBold),
    bi: await doc.embedFont(StandardFonts.TimesRomanBoldItalic),
    sans: await doc.embedFont(StandardFonts.Helvetica),
    sansB: await doc.embedFont(StandardFonts.HelveticaBold),
  };
  doc.setTitle(`${g.label} cheat sheet`);
  doc.setAuthor('Citexiv');
  doc.setSubject(`How to cite each source type in ${g.label}, with the key rules`);
  doc.setCreator(host);
  doc.setProducer(host);

  const items = SOURCE_GUIDES.map((sg) => {
    const sp = specimen(id, sg.examples[0].source);
    const label = sp.inTextLabel === 'First note' ? 'First note' : 'In text';
    return { head: sg.noun.toUpperCase(), entry: htmlRuns(sp.entry), inText: `${label}: ${plain(sp.inText)}` };
  });
  const rulesTop = 112;

  // the largest type size at which everything fits on one page
  for (const size of [9.5, 9, 8.5, 8, 7.5]) {
    const lead = size * 1.36;
    const small = size - 1.5;
    const blocks = items.map((it) => {
      const entry = wrap(it.entry, fonts, size, COL, 12);
      const inText = wrap([{ text: it.inText }], fonts, small, COL, 0);
      return { ...it, entry, inTextLines: inText, h: 15 + 6 + size + (entry.length - 1) * lead + 4 + small + (inText.length - 1) * small * 1.35 + 10 };
    });
    const rules = g.rules.map((r) => wrap([{ text: r }], fonts, size, W - 2 * M - 28, 0));
    const rulesH = 16 + 14 + rules.reduce((n, l) => n + l.length * lead + 3, 0) + 12;
    const total = blocks.reduce((n, b) => n + b.h, 0);
    let split = 0;
    for (let acc = 0; split < blocks.length && acc + blocks[split].h / 2 < total / 2; split++) acc += blocks[split].h;
    const colH = Math.max(blocks.slice(0, split).reduce((n, b) => n + b.h, 0), blocks.slice(split).reduce((n, b) => n + b.h, 0));
    const fits = rulesTop + colH + 12 + rulesH + 34 <= H || size === 7.5;
    if (!fits) continue;

    const page = doc.addPage([W, H]);
    // header band
    page.drawRectangle({ x: 0, y: H - 92, width: W, height: 92, color: NAVY });
    page.drawText(safe(fonts.sansB, g.label), { x: M, y: H - 50, size: 22, font: fonts.sansB, color: rgb(1, 1, 1) });
    page.drawText(`Quick reference  ·  ${host}/styles/${id}`, { x: M, y: H - 70, size: 9.5, font: fonts.sans, color: PALE });

    let y = H - rulesTop;
    const col = (list: typeof blocks, x: number) => {
      let cy = y;
      for (const b of list) {
        page.drawLine({ start: { x, y: cy }, end: { x: x + COL, y: cy }, thickness: 0.6, color: RULE });
        page.drawText(b.head, { x, y: cy - 15, size: 7.5, font: fonts.sansB, color: AMBER });
        const last = drawLines(page, b.entry, x, cy - 15 - 6 - size, size, lead) + lead;
        drawLines(page, b.inTextLines, x, last - 4 - small, small, small * 1.35, MUTED);
        cy -= b.h;
      }
      return cy;
    };
    const end = Math.min(col(blocks.slice(0, split), M), col(blocks.slice(split), M + COL + GAP));

    // key rules box
    y = end - 12;
    page.drawRectangle({ x: M, y: y - rulesH, width: W - 2 * M, height: rulesH, color: rgb(0.965, 0.973, 0.98), borderColor: RULE, borderWidth: 0.6 });
    let ry = y - 16 - 7.5;
    page.drawText('KEY RULES', { x: M + 14, y: ry, size: 7.5, font: fonts.sansB, color: AMBER });
    ry -= 14 + size * 0.2;
    for (const r of rules) {
      page.drawText('•', { x: M + 14, y: ry, size, font: fonts.r, color: AMBER });
      ry = drawLines(page, r, M + 26, ry, size, lead) - 3;
    }

    // footer
    page.drawLine({ start: { x: M, y: 34 }, end: { x: W - M, y: 34 }, thickness: 1.4, color: NAVY });
    page.drawText(`Free citation generator: ${host}/styles/${id}`, { x: M, y: 20, size: 8, font: fonts.sans, color: MUTED });
    const right = `Examples generated by the Citexiv style engine`;
    page.drawText(right, { x: W - M - fonts.sans.widthOfTextAtSize(right, 8), y: 20, size: 8, font: fonts.sans, color: MUTED });
    break;
  }
  return doc.save({ useObjectStreams: true });
}
