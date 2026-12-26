/**
 * Shape of the Naturday operations data.
 *
 * A "sale" and a "delivery" are documents with a date and one or more
 * flavour lines. That matches the way a merchandiser reports a day: one
 * outlet, one date, several flavours.
 */

export const SCHEMA_VERSION = 1;

export const defaultSettings = {
  // Commercial terms from the Naturday / Gain arrangement.
  pricePerCase: 8.25,
  daysPerWeek: 6,
  weeklyTarget: 100,
  dailyFee: 12,
  commissionPerCase: 0.4,
  commissionCap: 20,
  transportPerDay: 3,
  transportCap: 15,
  airtimePerMonth: 10,
  coordinationFeePerWeek: 25,
  lowStockDays: 7,
};

export const EXPENSE_CATEGORIES = [
  "Sampling",
  "POS materials",
  "Extra work",
  "Transport (extra)",
  "Airtime / data (extra)",
  "Other promotion",
];

export const RETURN_REASONS = [
  "Damaged in transit",
  "Short shelf life",
  "Expired on delivery",
  "Quality issue",
  "Wrong flavour / pack",
  "Over-supply",
  "Other",
];

export function createDefaultState() {
  const now = new Date().toISOString();

  return {
    schema: SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    settings: { ...defaultSettings },

    // Seeded from the arrangement discussed in the Naturday chat.
    merchandisers: [
      {
        id: "merch-debra",
        name: "Debra",
        phone: "",
        baseOutletId: "outlet-gain",
        active: true,
      },
    ],
    outlets: [
      {
        id: "outlet-gain",
        name: "Gain",
        active: true,
        weeklyTarget: null,
      },
    ],
    flavours: [
      { id: "flavour-apple", name: "Apple", active: true },
      { id: "flavour-mango", name: "Mango", active: true },
      { id: "flavour-guava", name: "Guava", active: true },
    ],

    sales: [],
    deliveries: [],
    attendance: [],
    returns: [],
    expenses: [],
  };
}

const asArray = (value, fallback) => (Array.isArray(value) ? value : fallback);

/** Accept older or hand-edited backups without throwing away usable rows. */
export function normaliseState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== "object") return base;

  return {
    ...base,
    ...raw,
    schema: SCHEMA_VERSION,
    settings: { ...base.settings, ...(raw.settings || {}) },
    merchandisers: asArray(raw.merchandisers, base.merchandisers),
    outlets: asArray(raw.outlets, base.outlets),
    flavours: asArray(raw.flavours, base.flavours),
    sales: asArray(raw.sales, []),
    deliveries: asArray(raw.deliveries, []),
    attendance: asArray(raw.attendance, []),
    returns: asArray(raw.returns, []),
    expenses: asArray(raw.expenses, []),
  };
}
