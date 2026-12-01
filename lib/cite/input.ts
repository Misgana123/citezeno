/* What someone pasted into a citation generator: a DOI, an ISBN, a Wikipedia
   link, another web address, or a title to search for. Pure: no lookups here. */

export type CiteInput =
  | { kind: 'empty' }
  | { kind: 'doi'; value: string }
  | { kind: 'isbn'; value: string }
  | { kind: 'wikipedia'; value: string; lang: string }
  | { kind: 'url'; value: string }
  | { kind: 'title'; value: string };

const DOI = /\b(10\.\d{4,9}\/[^\s"<>]+)/i;
const trimDoi = (d: string) => d.replace(/[.,;:)\]}>]+$/, '');

/* ISBN-10 or ISBN-13 with a valid check digit */
export function isbnOf(raw: string): string | null {
  const s = raw.replace(/^isbn(?:-1[03])?:?\s*/i, '').replace(/[\s-]/g, '').toUpperCase();
  if (/^\d{13}$/.test(s)) {
    const sum = [...s.slice(0, 12)].reduce((t, c, i) => t + Number(c) * (i % 2 ? 3 : 1), 0);
    return (10 - (sum % 10)) % 10 === Number(s[12]) ? s : null;
  }
  if (/^\d{9}[\dX]$/.test(s)) {
    const sum = [...s].reduce((t, c, i) => t + (c === 'X' ? 10 : Number(c)) * (10 - i), 0);
    return sum % 11 === 0 ? s : null;
  }
  return null;
}

export function detectInput(raw: string): CiteInput {
  const v = raw.trim();
  if (!v) return { kind: 'empty' };
  // arXiv links and ids have DOIs of their own
  const arxiv = /arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})(?:v\d+)?/i.exec(v) || /^arxiv:\s*(\d{4}\.\d{4,5})(?:v\d+)?$/i.exec(v);
  if (arxiv) return { kind: 'doi', value: `10.48550/arXiv.${arxiv[1]}` };
  const doi = DOI.exec(v);
  if (doi && (v.length < 200 || /doi\.org\//i.test(v))) return { kind: 'doi', value: trimDoi(decodeURIComponent(doi[1])) };
  const isbn = isbnOf(v);
  if (isbn) return { kind: 'isbn', value: isbn };
  if (/^https?:\/\//i.test(v) || /^www\./i.test(v)) {
    const wiki = /^(?:https?:\/\/)?([a-z]{2,3})(?:\.m)?\.wikipedia\.org\/wiki\/([^?#]+)/i.exec(v);
    if (wiki) return { kind: 'wikipedia', lang: wiki[1].toLowerCase(), value: decodeURIComponent(wiki[2]).replace(/_/g, ' ') };
    return { kind: 'url', value: v };
  }
  return { kind: 'title', value: v };
}
