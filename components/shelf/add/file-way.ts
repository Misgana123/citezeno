/* Files dropped or chosen in Add papers: a .bib or .ris file is imported,
   PDFs are uploaded; anything else is left out. */

const REFS = /\.(bib|bibtex|ris)$/i;
const isPdf = (f: Pick<File, 'name' | 'type'>) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);

export type FileWay = { way: 'import'; files: [File] } | { way: 'pdf'; files: File[] };

export function fileWay(files: File[]): FileWay | null {
  const ref = files.find((f) => REFS.test(f.name));
  if (ref) return { way: 'import', files: [ref] };
  const pdfs = files.filter(isPdf);
  return pdfs.length ? { way: 'pdf', files: pdfs } : null;
}

export const FILE_ACCEPT = 'application/pdf,.pdf,.bib,.bibtex,.ris,application/x-bibtex,application/x-research-info-systems';
