const eur = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "EUR",
  // €1,290 rather than €1,290.00, but still €1,290.50.
  trailingZeroDisplay: "stripIfInteger",
});

export const formatPrice = (cents: number) => eur.format(cents / 100);

const longDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export const formatDate = (date: Date) => longDate.format(date);

const orderDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  // The store ships to Spain only, so this is the customer's own date.
  timeZone: "Europe/Madrid",
});

export const formatOrderDate = (date: Date) => orderDate.format(date);
