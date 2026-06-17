export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function yandexMapsLink(lat: number, lng: number, label?: string): string {
  const params = new URLSearchParams({
    pt: `${lng},${lat}`,
    z: "16",
    l: "map",
  });
  if (label) params.set("text", label);
  return `https://yandex.com/maps/?${params.toString()}`;
}

export function googleMapsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function formatDistance(km: number | null, lang: "uz" | "ru"): string {
  if (km === null) return "";
  if (km < 1) {
    const meters = Math.round(km * 1000);
    return lang === "ru" ? `${meters} м` : `${meters} m`;
  }
  return `${km.toFixed(1)} ${lang === "ru" ? "км" : "km"}`;
}

export function formatPrice(price: number, lang: "uz" | "ru"): string {
  const formatted = new Intl.NumberFormat("uz-UZ").format(price);
  return lang === "ru" ? `${formatted} сум` : `${formatted} so'm`;
}
