/* A PDF's first page, drawn: a coloured band, a heading and text lines, its
   page count, and how far it has been read along the bottom. Drawn rather
   than rendered so the gallery never downloads every PDF. */
const LINES = [92, 100, 86, 97, 74, 100, 90, 63, 95, 88, 70];

export function UploadCover({ band, pages, progress }: { band: string; pages: number | null; progress: number | null }) {
  return (
    <span className="sh-cover" aria-hidden="true">
      <i className="sh-cover-band" style={{ background: band }} />
      <i className="sh-cover-h" />
      {LINES.map((w, i) => (
        <i key={i} className="sh-cover-ln" style={{ width: `${w}%` }} />
      ))}
      {pages != null && <span className="sh-cover-pg">{pages} p</span>}
      {progress != null && (
        <span className="sh-cover-prog">
          <i style={{ width: `${Math.max(3, Math.round(progress * 100))}%` }} />
        </span>
      )}
    </span>
  );
}
