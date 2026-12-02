const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });
const DATE_TIME_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

/** Formate une date `YYYY-MM-DD`. */
export function formatDate(date: string): string {
  return DATE_FORMAT.format(new Date(`${date}T00:00:00`));
}

/** Formate une date-heure ISO locale. */
export function formatDateTime(date: string): string {
  return DATE_TIME_FORMAT.format(new Date(date));
}

/** Date locale du jour au format `YYYY-MM-DD`. */
export function localDate(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
