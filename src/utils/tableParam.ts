/**
 * Extracts and validates the table identifier from the URL query parameters.
 * Supports /?table=01, /?table=02, /?table=3, etc.
 */
export function parseTableFromSearch(search: string): string | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('table');
    if (!raw) return null;
    const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12);
    return cleaned.length > 0 ? cleaned : null;
  } catch {
    return null;
  }
}

export function formatTableLabel(table: string): string {
  return `Table ${table}`;
}
