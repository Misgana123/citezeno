'use client';

import { toast } from '@/components/toast';
import { listHtml, listText, type RenderedList } from '@/lib/cite/list';
import { bibtex } from '@/lib/styles';
import type { Source } from '@/lib/types';

/* Copies with italics kept where the browser allows (Word and Docs read the
   HTML), plain text otherwise. */
export async function copyRich(html: string, text: string, what = 'Copied') {
  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
    } else await navigator.clipboard.writeText(text);
    toast(what);
  } catch {
    toast('Your browser blocked copying. Select the text and copy it instead.', true);
  }
}

export const copyList = (r: RenderedList) => copyRich(listHtml(r), listText(r), 'Reference list copied');

/* a Word file with the list under its heading; the builders load only when asked for */
export async function downloadWord(r: RenderedList) {
  const [{ buildModel, saveBlob, DEFAULT_DOC }, { buildDocx }] = await Promise.all([import('@/lib/docmodel'), import('@/lib/docx')]);
  const model = buildModel(listHtml(r), 'refs', false);
  const bytes = buildDocx(model, { ...DEFAULT_DOC, title: r.title, titleBlock: false, contents: 'refs' });
  saveBlob(bytes, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'citexiv-references.docx');
}

export async function downloadBibtex(list: Source[]) {
  const { saveBlob } = await import('@/lib/docmodel');
  saveBlob(bibtex(list), 'application/x-bibtex', 'citexiv-references.bib');
}
