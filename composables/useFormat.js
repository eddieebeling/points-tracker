const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const wholeCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const points = new Intl.NumberFormat("en-US");
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export const useFormat = () => ({
  money: (value) => currency.format(value),
  wholeMoney: (value) => wholeCurrency.format(value),
  points: (value) => points.format(value),
  cents: (value) => `${Number(value).toFixed(2)}¢`,
  date: (value) => dateFormat.format(new Date(value)),
});
