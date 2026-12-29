/** Prices in dollars a month, by billing period. Business is a custom quote. */
export const PRICES = {
  Starter: { monthly: 29, annual: 23 },
  Growth: { monthly: 79, annual: 63 },
};

export const BILLING_OPTIONS = [
  { value: false, label: 'Monthly' },
  { value: true, label: 'Annual · save 20%' },
];
