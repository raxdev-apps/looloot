/** Supported currencies. The strongest currencies in the world (KWD, BHD, OMR, JOD, KYD, GBP, CHF) are all included. */
export const CURRENCIES = [
  'EUR', 'USD', 'GBP', 'CHF',
  'KWD', 'BHD', 'OMR', 'JOD', 'KYD',
  'SGD', 'AUD', 'CAD', 'NZD', 'AED', 'SAR', 'QAR', 'ILS', 'HKD', 'CNY', 'JPY', 'KRW',
  'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RSD', 'BAM',
  'INR', 'BRL', 'MXN', 'TRY', 'ZAR',
] as const;

export const CURRENCY_FLAGS: Record<string, string> = {
  EUR: '🇪🇺', USD: '🇺🇸', GBP: '🇬🇧', CHF: '🇨🇭', KWD: '🇰🇼', BHD: '🇧🇭', OMR: '🇴🇲', JOD: '🇯🇴', KYD: '🇰🇾',
  SGD: '🇸🇬', AUD: '🇦🇺', CAD: '🇨🇦', NZD: '🇳🇿', AED: '🇦🇪', SAR: '🇸🇦', QAR: '🇶🇦', ILS: '🇮🇱', HKD: '🇭🇰',
  CNY: '🇨🇳', JPY: '🇯🇵', KRW: '🇰🇷', SEK: '🇸🇪', NOK: '🇳🇴', DKK: '🇩🇰', PLN: '🇵🇱', CZK: '🇨🇿', HUF: '🇭🇺',
  RSD: '🇷🇸', BAM: '🇧🇦', INR: '🇮🇳', BRL: '🇧🇷', MXN: '🇲🇽', TRY: '🇹🇷', ZAR: '🇿🇦',
};

/** Localised currency name, e.g. "Swiss franc" / "švicarski frank". */
export function currencyName(code: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: 'currency' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function currencyLabel(code: string, locale: string): string {
  return `${CURRENCY_FLAGS[code] ?? ''} ${currencyName(code, locale)} (${code})`.trim();
}

const cache = new Map<string, Intl.NumberFormat>();

function nf(locale: string, currency: string, decimals: number): Intl.NumberFormat {
  const key = `${locale}|${currency}|${decimals}`;
  let f = cache.get(key);
  if (!f) {
    try {
      f = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    } catch {
      f = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    }
    cache.set(key, f);
  }
  return f;
}

export function formatMoney(amount: number, currency: string, locale: string, decimals = 2): string {
  return nf(locale, currency, decimals).format(Number.isFinite(amount) ? amount : 0);
}

/** Splits a formatted amount into currency prefix, the number and suffix, for big meter displays. */
export function moneyParts(amount: number, currency: string, locale: string, decimals = 2) {
  const parts = nf(locale, currency, decimals).formatToParts(Number.isFinite(amount) ? amount : 0);
  const numeric = new Set(['integer', 'group', 'decimal', 'fraction', 'minusSign', 'plusSign']);
  const first = parts.findIndex((p) => numeric.has(p.type));
  let last = first;
  parts.forEach((p, i) => {
    if (numeric.has(p.type)) last = i;
  });
  const join = (from: number, to: number) => parts.slice(from, to).map((p) => p.value).join('').trim();
  if (first === -1) return { prefix: '', number: join(0, parts.length), suffix: '' };
  return { prefix: join(0, first), number: join(first, last + 1), suffix: join(last + 1, parts.length) };
}

/** Short compact money for chart axes, e.g. "€1.2K". */
export function formatMoneyCompact(amount: number, currency: string, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(amount);
  } catch {
    return amount.toFixed(1);
  }
}

export function currencySymbol(currency: string, locale: string): string {
  return moneyParts(0, currency, locale, 0).prefix || moneyParts(0, currency, locale, 0).suffix || currency;
}
