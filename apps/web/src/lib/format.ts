const NUMBER_FORMAT = new Intl.NumberFormat("uz-UZ");
const DATE_TIME_FORMAT = new Intl.DateTimeFormat("uz-UZ", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Tashkent",
});

export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

export function formatDateTime(iso: string): string {
  return DATE_TIME_FORMAT.format(new Date(iso));
}
