/** yyyy-MM-dd (API) ↔ Date (date picker) ↔ DD/MM/YYYY (shown). Local calendar days only, never through UTC. */
export function toDate(text: string | null): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text ?? '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

/** null = empty, undefined = not a date. */
export function fromDate(d: Date | null | undefined): string | null | undefined {
  if (!d) return null;
  if (isNaN(d.getTime())) return undefined;
  const two = (n: number) => String(n).padStart(2, '0');
  return `${String(d.getFullYear()).padStart(4, '0')}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function showDate(text: string | null): string {
  return text ? text.split('-').reverse().join('/') : '';
}
