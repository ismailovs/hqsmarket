export function isHttpsUrl(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

export function miniAppPath(path = "/mini-app"): string {
  const base = (process.env.WEB_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function storeAdminPath(storeId: string, apiKey: string): string {
  const base = (process.env.WEB_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const params = new URLSearchParams({ storeId, apiKey });
  return `${base}/admin/store?${params.toString()}`;
}
