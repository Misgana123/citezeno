/* "2 hours ago", "yesterday", "Nov 19": how long ago something changed. */

const DAY = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' });
const DAY_YEAR = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });

export function ago(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const mins = Math.floor((now.getTime() - d.getTime()) / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24 && d.getDate() === now.getDate()) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString() || hours < 24) return 'yesterday';
  return (d.getFullYear() === now.getFullYear() ? DAY : DAY_YEAR).format(d);
}
