const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  // $1,290 rather than $1,290.00, but still $1,290.50.
  trailingZeroDisplay: "stripIfInteger",
});

export const formatPrice = (cents: number) => usd.format(cents / 100);

const longDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export const formatDate = (date: Date) => longDate.format(date);
