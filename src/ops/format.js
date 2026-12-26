export function newId(prefix) {
  const random =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}-${random}`;
}

const numberFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

const wholeFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const currencyWholeFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  return numberFormat.format(Number(value));
}

export function formatWhole(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  return wholeFormat.format(Number(value));
}

export function formatMoney(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  return currencyFormat.format(Number(value));
}

export function formatMoneyShort(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  const numeric = Number(value);
  return Math.abs(numeric) >= 1000 ? currencyWholeFormat.format(numeric) : currencyFormat.format(numeric);
}

export function formatPercent(value, digits = 0) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
  return `${(Number(value) * 100).toFixed(digits)}%`;
}

export function plural(count, word, pluralWord = `${word}s`) {
  return `${formatWhole(count)} ${Number(count) === 1 ? word : pluralWord}`;
}

export function relativeDay(iso, today) {
  if (!iso) return "no deliveries yet";
  if (!today) return iso;
  if (iso === today) return "today";
  return iso < today ? `on ${iso}` : `on ${iso}`;
}
