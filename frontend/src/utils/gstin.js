/**
 * GSTIN check (same rules as the backend's utils/gstin.js): 2-digit state
 * code + PAN + entity number + "Z" + mod-36 check character.
 */
const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const PATTERN = /^[0-3][0-9][A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export function normalizeGstin(value) {
  return String(value || "").replace(/\s+/g, "").toUpperCase();
}

export function isValidGstin(value) {
  const g = normalizeGstin(value);
  if (!PATTERN.test(g)) return false;
  const state = Number(g.slice(0, 2));
  if (state < 1 || state > 38) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = CHARS.indexOf(g[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return g[14] === CHARS[(36 - (sum % 36)) % 36];
}
