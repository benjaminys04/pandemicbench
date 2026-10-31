// Number formatting shared by charts, tables and copy.
export const fixed = (v, d = 1) => (v == null ? 'n/a' : Number(v).toFixed(d));

export const pct = (v, d = 1) => (v == null ? 'n/a' : `${Number(v).toFixed(d)}%`);

export const int = (v) => (v == null ? 'n/a' : Math.round(v).toLocaleString('en-US'));

export const usd = (v) => {
  if (v == null) return 'n/a';
  if (v === 0) return '$0';
  if (v < 0.01) return `$${v.toFixed(4)}`;
  if (v < 1) return `$${v.toFixed(3)}`;
  if (v < 100) return `$${v.toFixed(2)}`;
  return `$${Math.round(v).toLocaleString('en-US')}`;
};

export const secs = (v) => (v == null ? 'n/a' : v < 10 ? `${v.toFixed(2)} s` : `${v.toFixed(1)} s`);

export const compact = (v) => {
  if (v == null) return 'n/a';
  const a = Math.abs(v);
  if (a >= 1e9) return `${(v / 1e9).toFixed(a >= 1e10 ? 0 : 1)}B`;
  if (a >= 1e6) return `${(v / 1e6).toFixed(a >= 1e7 ? 0 : 1)}M`;
  if (a >= 1e3) return `${(v / 1e3).toFixed(a >= 1e4 ? 0 : 1)}K`;
  return String(Math.round(v));
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 'YYYY-MM' or 'YYYY-MM-DD' -> 'Oct 2026' / 'Oct 30, 2026'
export const month = (s) => {
  const [y, m] = s.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};
export const day = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};
// Fractional year for time axes.
export const yearFrac = (s) => {
  const [y, m = 1, d = 15] = s.split('-').map(Number);
  return y + (m - 1) / 12 + (d - 1) / 365;
};
