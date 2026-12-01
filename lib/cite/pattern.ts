/* "The pattern" on a source-type page: the style engine formats a placeholder
   record whose fields are wrapped in private-use markers, so each part of the
   output can be coloured and named, and plain rules can be read off it. The
   rules describe what the engine really produces, so they always agree with
   the examples next to them. Pure. */
import { STYLES, specimen } from '../styles';
import type { Source, SourceType } from '../types';

export type Field = 'author' | 'year' | 'title' | 'container' | 'volume' | 'issue' | 'pages' | 'doi' | 'publisher' | 'place' | 'site' | 'url' | 'institution' | 'number' | 'version';
/* what a pattern is drawn for: a source type, with 'web' meaning a Wikipedia entry and 'webpage' any other page */
export type PatternKind = SourceType | 'webpage';
export type Part = { text: string; html: string; field?: Field };

const CODES: Record<string, Field> = { y: 'year', t: 'title', c: 'container', v: 'volume', i: 'issue', p: 'pages', d: 'doi', u: 'publisher', l: 'place', s: 'site', w: 'url', n: 'institution', r: 'number', e: 'version' };
const M = (k: string, v: string) => `\uE000${k}\uE001${v}\uE002`;
const AUTHOR = { family: 'Surname', given: 'Given Name' };

function placeholder(type: PatternKind): Source {
  const base = { id: 'pattern', provider: 'Pattern', authors: [AUTHOR], year: M('y', 'Year') as unknown as number };
  const doi = { doi: M('d', 'xxxxx'), url: `https://doi.org/${M('d', 'xxxxx')}` };
  if (type === 'chapter') return { ...base, type, title: M('t', 'Title of the chapter'), editors: [{ family: 'Editor', given: 'Eve' }], container: M('c', 'Title of the book'), pages: M('p', 'first–last'), publisher: M('u', 'Publisher'), place: M('l', 'City'), ...doi };
  if (type === 'proceedings') return { ...base, type, title: M('t', 'Title of the paper'), container: M('c', 'Title of the proceedings'), pages: M('p', 'first–last'), publisher: M('u', 'Publisher'), ...doi };
  if (type === 'thesis') return { ...base, type, title: M('t', 'Title of the thesis'), genre: 'Doctoral dissertation', institution: M('n', 'University'), url: M('w', 'https://repository.example/…') };
  if (type === 'report') return { ...base, type, title: M('t', 'Title of the report'), number: M('r', 'Number'), publisher: M('u', 'Publisher'), place: M('l', 'City'), ...doi };
  if (type === 'dataset') return { ...base, type, title: M('t', 'Title of the dataset'), version: M('e', 'Version'), publisher: M('u', 'Repository'), ...doi };
  if (type === 'preprint') return { ...base, type, title: M('t', 'Title of the preprint'), container: M('c', 'Server'), number: M('r', 'Identifier'), ...doi };
  if (type === 'webpage') return { ...base, type: 'web', title: M('t', 'Title of the page'), site: M('s', 'Name of the Website'), accessed: '2026-12-01', url: M('w', 'https://example.org/page') };
  if (type === 'book') return { ...base, type, title: M('t', 'Title of the book'), publisher: M('u', 'Publisher'), place: M('l', 'City') };
  if (type === 'web') return { ...base, type, authors: [], year: M('y', '2026') as unknown as number, title: M('t', 'Title of the article'), site: M('s', 'Wikipedia'), publisher: 'Wikimedia Foundation', date: '2026-11-30', accessed: '2026-12-01', url: M('w', 'https://en.wikipedia.org/wiki/…') };
  return { ...base, type, title: M('t', 'Title of the article'), container: M('c', 'Journal Name'), volume: M('v', 'Volume'), issue: M('i', 'Issue'), pages: M('p', 'first–last'), doi: M('d', 'xxxxx'), url: `https://doi.org/${M('d', 'xxxxx')}` };
}

/* the author part as each style writes it: "Surname, G. N.", "G. N. Surname", "Surname GN", "Given Name Surname" */
const AUTHOR_RE = /(?:G\.\s?N\.\s|Given Name\s)?Surname(?:,?\s(?:Given Name|G\.\s?N\.|GN))?/;

export function pattern(styleId: string, type: PatternKind): Part[] {
  // italics or bold around a field move inside its markers, so each part carries its own tags
  const raw = specimen(styleId, placeholder(type))
    .entry.replace(/<a [^>]*>([\s\S]*?)<\/a>/g, '$1')
    .replace(/<(i|b)>\uE000(.)\uE001([^\uE002]*)\uE002<\/\1>/g, '\uE000$2\uE001<$1>$3</$1>\uE002');
  const parts: Part[] = [];
  const push = (html: string, field?: Field) => {
    if (!html) return;
    if (!field) {
      // split the author out of the unmarked text
      const m = AUTHOR_RE.exec(html);
      if (m) {
        push(html.slice(0, m.index));
        parts.push({ html: m[0], text: m[0], field: 'author' });
        push(html.slice(m.index + m[0].length));
        return;
      }
    }
    parts.push({ html, text: html.replace(/<[^>]+>/g, ''), field });
  };
  let rest = raw;
  for (;;) {
    const at = rest.indexOf('\uE000');
    if (at < 0) {
      push(rest);
      break;
    }
    push(rest.slice(0, at));
    const end = rest.indexOf('\uE002', at);
    const code = rest[at + 1];
    push(rest.slice(at + 3, end), CODES[code]);
    rest = rest.slice(end + 1);
  }
  // italics opened before a marker and closed after it belong to the field: keep tags balanced per part
  return parts.map((p) => ({ ...p, html: balance(p.html) }));
}

function balance(html: string) {
  const opens = (html.match(/<(i|b)>/g) || []).length;
  const closes = (html.match(/<\/(i|b)>/g) || []).length;
  return opens > closes ? html + '</i>'.repeat(opens - closes) : closes > opens ? html.replace(/<\/(i|b)>/g, '') : html;
}

export const FIELD_LABEL: Record<Field, string> = {
  author: 'Author',
  year: 'Year',
  title: 'Title',
  container: 'Journal',
  volume: 'Volume',
  issue: 'Issue',
  pages: 'Pages',
  doi: 'DOI',
  publisher: 'Publisher',
  place: 'City',
  site: 'Website',
  url: 'Link',
  institution: 'University',
  number: 'Number',
  version: 'Version',
};

/* fields in the order the style puts them */
export const fieldsOf = (parts: Part[]) => [...new Set(parts.map((p) => p.field).filter((f): f is Field => !!f))];

/* Plain rules read off the formatted pattern (and the style family). */
export function patternRules(styleId: string, type: PatternKind, titleNoun: string): string[] {
  const st = STYLES[styleId];
  const raw = specimen(styleId, placeholder(type)).entry.replace(/<a [^>]*>([\s\S]*?)<\/a>/g, '$1');
  const text = raw.replace(/<[^>]+>/g, '');
  const out: string[] = [];
  const marked = (code: string) => new RegExp(`\uE000${code}\uE001[^\uE002]*\uE002`);
  const wrapped = (code: string, open: string) => new RegExp(`${open}\uE000${code}\uE001`).test(raw) || new RegExp(`${open}[^\uE000]{0,3}\uE000${code}\uE001`).test(raw);

  // authors
  if (type !== 'web') {
    if (/Surname, G\. ?N\./.test(text)) out.push('List authors surname first, then their initials.');
    else if (/Surname, Given Name/.test(text)) out.push('Give the first author surname first, then the full first name.');
    else if (/G\. ?N\. Surname/.test(text)) out.push('Put the initials before the surname.');
    else if (/Surname GN/.test(text)) out.push('Give the surname, then the initials with no full stops or spaces.');
  } else {
    const first = text.trim().replace(/[\uE000-\uE002][a-z]?/g, '');
    out.push(first.startsWith('Wikipedia') ? 'Start the reference with the website’s name, Wikipedia: articles have no named author.' : 'Start the reference with the article title: Wikipedia articles have no named author.');
  }
  // title
  if (wrapped('t', '<i>')) out.push(`Italicise the ${titleNoun}.`);
  else if (wrapped('t', '[“‘]')) out.push(`Put the ${titleNoun} in quotation marks.`);
  else out.push(`Write the ${titleNoun} in plain type: no italics or quotation marks.`);
  // year position
  const yi = text.indexOf('\uE000y'), ti = text.indexOf('\uE000t');
  if (yi >= 0 && ti >= 0 && type !== 'web') out.push(yi < ti ? 'Put the year straight after the authors.' : 'Put the year near the end, after the publication details.');
  // journal details
  if (type === 'article') {
    out.push(wrapped('c', '<i>') ? 'Italicise the journal name.' : 'Write the journal name in plain type.');
    if (/vol\. \uE000v/.test(raw)) out.push('Write “vol.” and “no.” before the volume and issue numbers.');
    else if (/no\. \uE000i/.test(raw)) out.push('Write “no.” before the issue number.');
    else if (marked('v').test(raw) && /\uE002\)?\(\uE000i|\uE002\(\uE000i|\uE002<\/i>\(\uE000i/.test(raw)) out.push('Put the issue in brackets straight after the volume.');
    if (wrapped('v', '<i>')) out.push('Italicise the volume number.');
    if (wrapped('y', '<b>')) out.push('Set the year in bold.');
    if (/Available at: https:\/\/doi\.org/.test(text)) out.push('Introduce the DOI link with “Available at:”.');
    else if (/https:\/\/doi\.org\/\uE000d/.test(text)) out.push('Give the DOI as a full https://doi.org/ link.');
    else if (/doi: ?\uE000d/i.test(text)) out.push('Write “doi:” followed by the DOI number, not a link.');
  }
  if (type === 'book') {
    const li = raw.indexOf('\uE000l'), ui = raw.indexOf('\uE000u');
    out.push(li < 0 ? 'Leave out the city of publication: give only the publisher.' : li < ui ? 'Give the city of publication before the publisher.' : 'Give the city of publication after the publisher.');
  }
  if (type === 'web' || type === 'webpage') {
    if (/Retrieved/.test(text)) out.push('Say when you retrieved the page, with “Retrieved … from”.');
    else if (/Accessed|accessed|cited/.test(text)) out.push('Add the date you accessed the page.');
    if (/last modified|updated|modified/i.test(text)) out.push('Give the date the article was last edited.');
    if (/\[Internet\]/.test(text)) out.push('Add [Internet] after the title.');
  }
  if (type === 'chapter' || type === 'proceedings') {
    if (/edited by/.test(text)) out.push('Introduce the editors with “edited by”.');
    else if (/\((Eds?\.)\)|, Eds?\.|, editors?\.|, eds?\./.test(text)) out.push('Mark the editors as editors, after their names.');
    if (/\bIn:? /.test(text)) out.push(`Put “In” before the ${type === 'chapter' ? 'book' : 'proceedings'}.`);
    if (marked('p').test(raw)) out.push('Give the page range.');
  }
  if (type === 'thesis') out.push(/\[[^\]]*\uE000n/.test(raw) ? 'Put the degree and the university in square brackets after the title.' : 'Name the degree and the university.');
  if (type === 'report' && marked('r').test(raw)) out.push('Give the report number.');
  if (type === 'dataset') {
    if (/\[(Data set|dataset|Dataset)\]/.test(text)) out.push('Label it as a dataset in square brackets.');
    if (marked('e').test(raw)) out.push('Give the version you used.');
  }
  if (type === 'preprint') {
    if (/\[Preprint\]/.test(text)) out.push('Label it [Preprint].');
    if (marked('r').test(raw)) out.push('Give the server’s identifier, such as arXiv:1706.03762.');
  }
  if (type !== 'article' && type !== 'web' && /https:\/\/doi\.org\/\uE000d/.test(text)) out.push('Give the DOI as a full https://doi.org/ link.');
  else if (type !== 'article' && type !== 'web' && /doi: ?\uE000d/i.test(text)) out.push('Write “doi:” followed by the DOI number.');
  if (st.family === 'numeric') out.push('Number the references in the order you first cite them.');
  return out;
}
