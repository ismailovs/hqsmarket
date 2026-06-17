"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { parseImportCsv } from "@arzonqurilish/shared";
import { formatDateTime } from "@/lib/format";
import {
  downloadSampleImportCsv,
  sampleImportCsvPreview,
  type SampleCsvLang,
} from "@/lib/csv-sample";

const DEMO_STORE_ID = "66666666-6666-6666-6666-666666666601";
const DEMO_API_KEY = "demo-key-urganch-01";

interface StoreSession {
  id: string;
  name: string;
  phone: string;
  address: string;
  is_active: boolean;
  status: string;
  city: { name_uz: string } | null;
}

interface StoreProduct {
  id: string;
  price: number;
  price_bulk: number | null;
  bulk_min_qty: number | null;
  stock_qty: number;
  in_stock: boolean;
  product: {
    name_uz: string;
    name_ru: string;
    brand: string | null;
    sku: string | null;
    unit: string;
    category: { name_uz: string; name_ru: string };
  };
}

interface Lead {
  id: string;
  product_name: string;
  quantity: number;
  phone: string | null;
  status: string;
  created_at: string;
}

interface StoreAdminClientProps {
  initialStoreId: string | null;
  initialApiKey: string | null;
}

function escapeCsvField(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function downloadCatalogCsv(products: StoreProduct[], storeName: string) {
  const headers = [
    "no",
    "product_name",
    "name_ru",
    "category",
    "brand",
    "unit",
    "price",
    "price_bulk",
    "bulk_min_qty",
    "stock_qty",
    "in_stock",
    "sku",
  ];

  const rows = products.map((sp, index) => [
    index + 1,
    sp.product.name_uz,
    sp.product.name_ru,
    sp.product.category?.name_uz ?? "",
    sp.product.brand ?? "",
    sp.product.unit,
    Number(sp.price),
    sp.price_bulk ?? "",
    sp.bulk_min_qty ?? "",
    sp.stock_qty,
    sp.in_stock ? "Mavjud" : "Yo'q",
    sp.product.sku ?? "",
  ]);

  const csv = [headers.join(","), ...rows.map((row) => row.map(escapeCsvField).join(","))].join("\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const safeName = storeName.replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-") || "do-kon";
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeName}-katalog.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function StoreAdminClient({
  initialStoreId,
  initialApiKey,
}: StoreAdminClientProps) {
  const storeId = initialStoreId ?? DEMO_STORE_ID;
  const apiKey = initialApiKey ?? DEMO_API_KEY;
  const [store, setStore] = useState<StoreSession | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [tab, setTab] = useState<"catalog" | "import" | "leads">("catalog");
  const [csvText, setCsvText] = useState("");
  const [csvFileName, setCsvFileName] = useState("");
  const [uploadNotice, setUploadNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [importResult, setImportResult] = useState<string>("");
  const [importing, setImporting] = useState(false);
  const [sampleLang, setSampleLang] = useState<SampleCsvLang>("uz");
  const csvFileInputRef = useRef<HTMLInputElement>(null);
  const [storeBusy, setStoreBusy] = useState(false);
  const [savingProductId, setSavingProductId] = useState<string | null>(null);
  const [storeNotice, setStoreNotice] = useState<string | null>(null);

  const hasLinkCredentials = Boolean(initialStoreId && initialApiKey);

  const loadProducts = useCallback(() => {
    fetch(`/api/store-products?storeId=${encodeURIComponent(storeId)}`)
      .then((r) => r.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []));
    fetch(`/api/leads?storeId=${encodeURIComponent(storeId)}`)
      .then((r) => r.json())
      .then((data) => setLeads(Array.isArray(data) ? data : []));
  }, [storeId]);

  useEffect(() => {
    let cancelled = false;

    async function authenticate() {
      setAuthLoading(true);
      setAuthError(null);

      if (!hasLinkCredentials) {
        setStore(null);
        setAuthError("Admin panel havolasi noto'g'ri. Telegram xabardagi to'liq havoladan foydalaning.");
        setAuthLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `/api/stores/auth?storeId=${encodeURIComponent(storeId)}&apiKey=${encodeURIComponent(apiKey)}`
        );
        const data = await res.json().catch(() => ({}));

        if (cancelled) return;

        if (!res.ok) {
          setStore(null);
          setAuthError(data.error ?? "Do'kon yoki API key noto'g'ri");
          setAuthLoading(false);
          return;
        }

        setStore(data as StoreSession);
        setAuthLoading(false);
      } catch {
        if (!cancelled) {
          setAuthError("Server bilan bog'lanib bo'lmadi. Web server va tunnel ishlayotganini tekshiring.");
          setAuthLoading(false);
        }
      }
    }

    authenticate();
    return () => {
      cancelled = true;
    };
  }, [apiKey, hasLinkCredentials, storeId]);

  useEffect(() => {
    if (authLoading || authError || !store) return;
    loadProducts();
  }, [authLoading, authError, store, loadProducts]);

  const updateProduct = async (
    id: string,
    updates: { price?: number; stock_qty?: number; in_stock?: boolean }
  ) => {
    setSavingProductId(id);
    try {
      const res = await fetch("/api/store-products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, storeId, apiKey, ...updates }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error ?? "Saqlashda xatolik");
        loadProducts();
        return null;
      }
      setProducts((prev) => prev.map((item) => (item.id === id ? { ...item, ...data } : item)));
      return data as StoreProduct;
    } finally {
      setSavingProductId(null);
    }
  };

  const refreshStore = useCallback(async () => {
    const res = await fetch(
      `/api/stores/auth?storeId=${encodeURIComponent(storeId)}&apiKey=${encodeURIComponent(apiKey)}`
    );
    const data = await res.json().catch(() => ({}));
    if (res.ok) setStore(data as StoreSession);
    return res.ok;
  }, [apiKey, storeId]);

  const updateStoreActive = async (is_active: boolean) => {
    setStoreBusy(true);
    setStoreNotice(null);
    try {
      const res = await fetch("/api/stores/auth", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, apiKey, is_active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error ?? "Do'kon holatini o'zgartirib bo'lmadi");
        return;
      }
      setStore(data as StoreSession);
      setStoreNotice(
        is_active
          ? "✅ Magazin faollashtirildi va qidiruvda ko'rinadi."
          : "✅ Magazin vaqtincha to'xtatildi — qidiruvda ko'rinmaydi."
      );
      await refreshStore();
    } finally {
      setStoreBusy(false);
    }
  };

  const deleteStore = async () => {
    if (!confirm(`"${store?.name}" magazinini platformadan butunlay o'chirishni tasdiqlaysizmi?`)) return;

    setStoreBusy(true);
    try {
      const res = await fetch(
        `/api/stores/auth?storeId=${encodeURIComponent(storeId)}&apiKey=${encodeURIComponent(apiKey)}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error ?? "O'chirib bo'lmadi");
        return;
      }
      window.location.href = "/";
    } finally {
      setStoreBusy(false);
    }
  };

  const saveInlineNumber = async (
    product: StoreProduct,
    field: "price" | "stock_qty",
    rawValue: string
  ) => {
    const parsed = field === "stock_qty" ? parseInt(rawValue, 10) : Number(rawValue.replace(/\s/g, ""));
    const current = field === "stock_qty" ? product.stock_qty : Number(product.price);

    if (!Number.isFinite(parsed) || parsed < 0 || (field === "stock_qty" && !Number.isInteger(parsed))) {
      alert(field === "price" ? "Noto'g'ri narx" : "Noto'g'ri ombor miqdori");
      return;
    }
    if (parsed === current) return;

    await updateProduct(product.id, { [field]: parsed });
  };

  const pauseProduct = async (product: StoreProduct) => {
    await updateProduct(product.id, { in_stock: false });
  };

  const activateProduct = async (product: StoreProduct) => {
    await updateProduct(product.id, { in_stock: true });
  };

  const deleteProduct = async (product: StoreProduct) => {
    if (!confirm(`"${product.product.name_uz}" mahsulotini katalogdan o'chirishni tasdiqlaysizmi?`)) return;

    setSavingProductId(product.id);
    try {
      const res = await fetch(
        `/api/store-products?id=${encodeURIComponent(product.id)}&storeId=${encodeURIComponent(storeId)}&apiKey=${encodeURIComponent(apiKey)}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error ?? "Mahsulotni o'chirib bo'lmadi");
        return;
      }
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
    } finally {
      setSavingProductId(null);
    }
  };

  const handleCsvFile = async (file: File | null) => {
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseImportCsv(text);

      setCsvFileName(file.name);
      setCsvText(text);
      setImportResult("");

      if (parsed.rows.length > 0) {
        setUploadNotice({
          type: "success",
          text: `✅ Fayl yuklandi: ${file.name} — ${parsed.rows.length} ta mahsulot qatori topildi (${parsed.delimiter === "\t" ? "TAB" : parsed.delimiter} format). Import qilish tugmasini bosing.`,
        });
      } else {
        setUploadNotice({
          type: "error",
          text: `⚠️ Fayl yuklandi: ${file.name}, lekin to'g'ri qator topilmadi. ${parsed.errors[0] ?? "Ustun nomlarini tekshiring."}`,
        });
      }
    } catch (error) {
      setUploadNotice({
        type: "error",
        text: `❌ Faylni o'qib bo'lmadi: ${error instanceof Error ? error.message : "noma'lum xatolik"}`,
      });
    }
  };

  const handleCsvImport = async () => {
    if (!csvText.trim()) {
      setImportResult(JSON.stringify({ error: "CSV fayl yuklang yoki matnni kiriting" }, null, 2));
      return;
    }

    setImporting(true);
    setImportResult("Importing...");
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": apiKey,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({ csv: csvText, store_id: storeId }),
      });
      const data = await res.json();
      setImportResult(JSON.stringify(data, null, 2));
      if (data.parsed > 0 && data.success > 0) {
        setUploadNotice({
          type: "success",
          text: `✅ Import yakunlandi: ${data.success} ta mahsulot saqlandi${data.failed ? `, ${data.failed} ta xato` : ""}.`,
        });
      } else if (data.parsed === 0) {
        setUploadNotice({
          type: "error",
          text: `❌ Import amalga oshmadi. Hech qanday qator o'qilmadi.${data.parseErrors?.[0] ? `\n${data.parseErrors[0]}` : ""}`,
        });
      }
      loadProducts();
    } catch (error) {
      setImportResult(JSON.stringify({ error: error instanceof Error ? error.message : "Import failed" }, null, 2));
    } finally {
      setImporting(false);
    }
  };

  const syncApiExample =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/sync`
      : "/api/sync";

  return (
    <div>
      <div className="header">
        <h1>🏪 Do&apos;kon Paneli</h1>
        <p>{store?.name ?? "Mahsulotlar, import va so'rovlar"}</p>
        <Link href="/" className="muted">← Bosh sahifa</Link>
      </div>
      <div className="container">
        {authLoading && <div className="empty">Panel ochilmoqda...</div>}

        {!authLoading && authError && (
          <div className="card">
            <strong>❌ Admin panel ochilmadi</strong>
            <p className="muted" style={{ marginTop: 8 }}>{authError}</p>
            <ul className="muted" style={{ marginTop: 12, paddingLeft: 20 }}>
              <li>Telegram xabardagi havolani qayta oching</li>
              <li>Web server ishlayotganini tekshiring: npm run start:all</li>
              <li>Tunnel yangilang: npm run tunnel:mini-app</li>
              <li>Botni qayta ishga tushiring tunnel yangilangandan keyin</li>
            </ul>
          </div>
        )}

        {!authLoading && !authError && store && (
          <>
            <div className="card" style={{ marginBottom: 12 }}>
              <div className="shop-info">
                <div className="shop-info-row">
                  <span className="shop-info-label">🏪 Do&apos;kon</span>
                  <span>{store.name}</span>
                </div>
                <div className="shop-info-row">
                  <span className="shop-info-label">📍 Manzil</span>
                  <span>{store.address}</span>
                </div>
                <div className="shop-info-row">
                  <span className="shop-info-label">📞 Telefon</span>
                  <span>{store.phone}</span>
                </div>
                <div className="shop-info-row">
                  <span className="shop-info-label">🏙 Shahar</span>
                  <span>{store.city?.name_uz ?? "—"}</span>
                </div>
                <div className="shop-info-row">
                  <span className="shop-info-label">🔑 API key</span>
                  <span style={{ fontFamily: "monospace" }}>{apiKey}</span>
                </div>
              </div>
            </div>

            <div className="tabs">
              <button className={`tab ${tab === "catalog" ? "active" : ""}`} onClick={() => setTab("catalog")}>Katalog</button>
              <button className={`tab ${tab === "import" ? "active" : ""}`} onClick={() => setTab("import")}>CSV / API</button>
              <button className={`tab ${tab === "leads" ? "active" : ""}`} onClick={() => setTab("leads")}>So&apos;rovlar ({leads.length})</button>
            </div>

            {tab === "catalog" && (
              <>
                <div className="catalog-toolbar">
                  <div className="card-badges" style={{ gap: 8 }}>
                    <span className={`badge ${store.is_active ? "badge-success" : "badge-warning"}`}>
                      {store.is_active ? "Faol" : "To'xtatilgan"}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={products.length === 0}
                      onClick={() => downloadCatalogCsv(products, store.name)}
                    >
                      ⬇️ CSV yuklab olish
                    </button>
                  </div>
                  <div className="card-actions" style={{ marginTop: 0 }}>
                    {store.is_active ? (
                      <button
                        className="btn btn-secondary"
                        disabled={storeBusy}
                        onClick={() => updateStoreActive(false)}
                      >
                        Magazinni Vaktincha To&apos;htatish
                      </button>
                    ) : (
                      <button
                        className="btn btn-success"
                        disabled={storeBusy}
                        onClick={() => updateStoreActive(true)}
                      >
                        Magazinni Faollashtirish
                      </button>
                    )}
                    <button className="btn btn-danger" disabled={storeBusy} onClick={deleteStore}>
                      Magazinni Platformadan O&apos;chirish
                    </button>
                  </div>
                </div>
                {storeNotice && (
                  <div className="badge badge-success" style={{ display: "block", marginBottom: 12, padding: "10px 12px" }}>
                    {storeNotice}
                  </div>
                )}

                {products.length === 0 ? (
                  <div className="empty">
                    Hozircha mahsulot yo&apos;q. CSV import qiling yoki Partner API orqali narx yuboring.
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr><th>#</th><th>Mahsulot</th><th>Narx</th><th>Ombor</th><th>Status</th><th>Amallar</th></tr>
                    </thead>
                    <tbody>
                      {products.map((sp, index) => (
                        <tr key={sp.id}>
                          <td className="muted">{index + 1}</td>
                          <td>{sp.product.name_uz} ({sp.product.unit})</td>
                          <td>
                            <input
                              key={`${sp.id}-price-${sp.price}`}
                              className="table-inline-input"
                              type="text"
                              inputMode="numeric"
                              defaultValue={String(Number(sp.price))}
                              disabled={savingProductId === sp.id}
                              onBlur={(e) => saveInlineNumber(sp, "price", e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") e.currentTarget.blur();
                              }}
                            />
                          </td>
                          <td>
                            <input
                              key={`${sp.id}-stock-${sp.stock_qty}`}
                              className="table-inline-input"
                              type="text"
                              inputMode="numeric"
                              defaultValue={String(sp.stock_qty)}
                              disabled={savingProductId === sp.id}
                              onBlur={(e) => saveInlineNumber(sp, "stock_qty", e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") e.currentTarget.blur();
                              }}
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`badge status-badge ${sp.in_stock ? "badge-success" : "badge-warning"}`}
                              disabled={savingProductId === sp.id}
                              onClick={() => (sp.in_stock ? pauseProduct(sp) : activateProduct(sp))}
                            >
                              {sp.in_stock ? "Mavjud" : "Yo'q"}
                            </button>
                          </td>
                          <td>
                            <div className="row-actions">
                              {sp.in_stock ? (
                                <button
                                  type="button"
                                  className="row-action-btn"
                                  disabled={savingProductId === sp.id}
                                  onClick={() => pauseProduct(sp)}
                                >
                                  To&apos;xtatish
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="row-action-btn row-action-btn-success"
                                  disabled={savingProductId === sp.id}
                                  onClick={() => activateProduct(sp)}
                                >
                                  Faollashtirish
                                </button>
                              )}
                              <button
                                type="button"
                                className="row-action-btn row-action-btn-danger"
                                disabled={savingProductId === sp.id}
                                onClick={() => deleteProduct(sp)}
                              >
                                O&apos;chirish
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}

            {tab === "import" && (
              <div className="card">
                <h3 style={{ marginBottom: 16 }}>CSV Import</h3>

                <div className="import-section">
                  <h4>1-qadam: Namuna CSV fayl (10 ta mahsulot)</h4>
                  <p className="muted">
                    Avval namunani yuklab oling. Excel yoki Google Sheets da narx va mahsulotlarni
                    o&apos;zgartiring yoki yangi qatorlar qo&apos;shing.
                  </p>
                  <div className="card-actions" style={{ marginTop: 12, marginBottom: 12 }}>
                    <button
                      type="button"
                      className={`btn ${sampleLang === "uz" ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => setSampleLang("uz")}
                    >
                      O&apos;zbekcha
                    </button>
                    <button
                      type="button"
                      className={`btn ${sampleLang === "ru" ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => setSampleLang("ru")}
                    >
                      Ruscha
                    </button>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => downloadSampleImportCsv(sampleLang)}
                    >
                      ⬇️ Namuna CSV yuklab olish
                    </button>
                  </div>
                  <pre className="import-preview">{sampleImportCsvPreview(sampleLang)}</pre>
                </div>

                <div className="import-section">
                  <h4>2-qadam: Tayyor CSV faylni yuklang</h4>
                  <ol className="import-steps">
                    <li>Namuna faylni oching va mahsulotlaringizni kiriting.</li>
                    <li>Faylni <strong>CSV</strong> formatida saqlang (Excel: File → Save As → CSV).</li>
                    <li>Pastdagi tugma orqali faylni tanlang va <strong>Import qilish</strong> ni bosing.</li>
                  </ol>
                  <p className="muted" style={{ marginBottom: 12 }}>
                    Ustunlar: product_name, category, brand, unit, price, price_bulk, bulk_min_qty, stock_qty, sku
                    <br />
                    Vergul (`,`) yoki Excel TAB formati qo&apos;llab-quvvatlanadi.
                  </p>

                  <input
                    ref={csvFileInputRef}
                    className="file-input-hidden"
                    type="file"
                    accept=".csv,.txt,text/csv,text/plain"
                    onChange={(e) => handleCsvFile(e.target.files?.[0] ?? null)}
                  />
                  <div className="card-actions" style={{ marginTop: 0, marginBottom: 12 }}>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => csvFileInputRef.current?.click()}
                    >
                      📂 CSV faylni tanlash
                    </button>
                    {csvFileName && (
                      <span className="badge badge-success" style={{ padding: "10px 12px" }}>
                        ✅ {csvFileName}
                      </span>
                    )}
                  </div>

                  {uploadNotice && (
                    <div
                      className={uploadNotice.type === "success" ? "badge badge-success" : "badge"}
                      style={{
                        display: "block",
                        marginBottom: 12,
                        padding: "10px 12px",
                        lineHeight: 1.5,
                        whiteSpace: "pre-wrap",
                        ...(uploadNotice.type === "error"
                          ? { background: "rgba(239, 68, 68, 0.15)", color: "#fca5a5" }
                          : {}),
                      }}
                    >
                      {uploadNotice.text}
                    </div>
                  )}
                </div>

                <div className="import-section">
                  <h4>3-qadam: Import qilish</h4>
                  <p className="muted" style={{ marginBottom: 12 }}>
                    Fayl tanlanganidan keyin import tugmasini bosing. Agar fayl bo&apos;lmasa, matnni qo&apos;lda ham
                    kiritishingiz mumkin.
                  </p>

                  <label className="label">API Key</label>
                  <input className="input" value={apiKey} readOnly style={{ marginBottom: 12, fontFamily: "monospace" }} />

                  <label className="label">Yoki matnni qo&apos;lda kiriting</label>
                  <textarea
                    className="input"
                    rows={8}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    placeholder={"product_name,category,brand,unit,price,price_bulk,bulk_min_qty,stock_qty,sku\nSement M500 50kg,sement,Akhangar,qop,72000,67500,50,600,SEM-M500-50"}
                    style={{ marginBottom: 12, fontFamily: "monospace", fontSize: 12 }}
                  />
                  <button className="btn btn-primary" onClick={handleCsvImport} disabled={importing || !csvText.trim()}>
                    {importing ? "Import qilinmoqda..." : "Import qilish"}
                  </button>
                  {importResult && (
                    <pre style={{ marginTop: 12, fontSize: 11, overflow: "auto", color: "var(--muted)" }}>
                      {importResult}
                    </pre>
                  )}
                </div>

                <div className="import-section" style={{ marginBottom: 0 }}>
                  <h3 style={{ marginBottom: 8 }}>Partner API</h3>
                  <pre style={{ fontSize: 12, color: "var(--muted)", background: "var(--surface2)", padding: 12, borderRadius: 8 }}>
{`POST ${syncApiExample}
Headers: X-API-Key: ${apiKey}
Body: { "items": [{ "product_name": "...", "unit": "qop", "price": 72000, "stock_qty": 500 }] }`}
                  </pre>
                </div>
              </div>
            )}

            {tab === "leads" && (
              leads.length === 0 ? (
                <div className="empty">So&apos;rovlar yo&apos;q</div>
              ) : (
                leads.map((lead) => (
                  <div key={lead.id} className="card">
                    <strong>{lead.product_name}</strong> x{lead.quantity}
                    <div className="muted">📞 {lead.phone ?? "—"} | {lead.status}</div>
                    <div className="muted">{formatDateTime(lead.created_at)}</div>
                  </div>
                ))
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
