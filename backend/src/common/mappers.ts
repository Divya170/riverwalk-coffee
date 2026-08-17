/** Shared row -> DTO helpers so every module returns consistent shapes. */

export const bool = (v: unknown) => v === 1 || v === true;

export const parseJson = <T>(raw: unknown, fallback: T): T => {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

/** Prices are stored as REAL and rendered as "—" when not yet set. */
export const formatPrice = (price: number | null | undefined, prefix = '') =>
  price === null || price === undefined ? '—' : `${prefix}${price.toFixed(2)}`;

export const pad = (n: number) => String(n).padStart(2, '0');
