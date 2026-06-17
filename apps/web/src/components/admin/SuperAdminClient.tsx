"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { formatDateTime } from "@/lib/format";

interface Store {
  id: string;
  name: string;
  organization_name: string | null;
  address: string;
  landmark: string | null;
  contact_person: string | null;
  phone: string;
  status: string;
  is_active: boolean;
  owner_telegram_id: number | null;
  city: { name_uz: string };
}

interface Application {
  id: string;
  name: string;
  shop_name: string | null;
  organization_name: string | null;
  address: string;
  landmark: string | null;
  contact_person: string | null;
  phone: string;
  owner_telegram_id: number;
  city_id: string;
  oferta_version: string | null;
  oferta_accepted_at: string | null;
  created_at: string;
  city: { name_uz: string };
}

interface Order {
  id: string;
  status: string;
  total: number;
  phone: string;
  created_at: string;
  store: { name: string };
}

interface Complaint {
  id: string;
  telegram_user_id: number;
  message: string;
  created_at: string;
  store: { name: string } | null;
}

function ShopInfoRows({
  shopName,
  organizationName,
  address,
  landmark,
  contactPerson,
  phone,
  cityName,
  ownerTelegramId,
}: {
  shopName: string;
  organizationName?: string | null;
  address: string;
  landmark?: string | null;
  contactPerson?: string | null;
  phone: string;
  cityName?: string;
  ownerTelegramId?: number | null;
}) {
  const row = (label: string, value: string | null | undefined) => (
    <div className="shop-info-row">
      <span className="shop-info-label">{label}</span>
      <span>{value?.trim() ? value : "—"}</span>
    </div>
  );

  return (
    <div className="shop-info">
      {row("🏪 Do'kon nomi", shopName)}
      {row("🏢 Tashkilot", organizationName)}
      {row("📍 Manzil", address)}
      {row("🧭 Mo'ljal", landmark)}
      {row("🧑 Mas'ul shaxs", contactPerson)}
      {row("📞 Telefon", phone)}
      {row("🏙 Shahar", cityName)}
      {ownerTelegramId != null && row("👤 Telegram ID", String(ownerTelegramId))}
    </div>
  );
}

export default function SuperAdminClient() {
  const [tab, setTab] = useState<"stores" | "applications" | "orders" | "feedback">("stores");
  const [stores, setStores] = useState<Store[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [storesRes, appsRes, ordersRes, complaintsRes] = await Promise.all([
      fetch("/api/stores"),
      fetch("/api/applications"),
      fetch("/api/orders").catch(() => null),
      fetch("/api/complaints").catch(() => null),
    ]);

    setStores(await storesRes.json());
    setApplications(await appsRes.json());
    if (ordersRes?.ok) setOrders(await ordersRes.json());
    if (complaintsRes?.ok) setComplaints(await complaintsRes.json());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateStore = async (storeId: string, updates: Record<string, unknown>) => {
    setBusyId(storeId);
    try {
      const res = await fetch("/api/stores", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, ...updates }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Xatolik yuz berdi");
        return;
      }
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const deleteStore = async (store: Store) => {
    if (!confirm(`"${store.name}" do'konini o'chirishni tasdiqlaysizmi?`)) return;

    setBusyId(store.id);
    try {
      const res = await fetch(`/api/stores?storeId=${encodeURIComponent(store.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "O'chirib bo'lmadi");
        return;
      }
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const approveApplication = async (app: Application) => {
    setBusyId(app.id);
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: app.id,
          status: "approved",
          storeData: {
            name: app.shop_name ?? app.name,
            organization_name: app.organization_name,
            landmark: app.landmark,
            contact_person: app.contact_person,
            phone: app.phone,
            address: app.address,
            city_id: app.city_id,
            lat: 41.55,
            lng: 60.63,
            is_active: true,
            delivery_available: false,
          },
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Tasdiqlashda xatolik");
        return;
      }
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const denyApplication = async (app: Application) => {
    if (!confirm(`"${app.shop_name ?? app.name}" arizasini rad etishni tasdiqlaysizmi?`)) return;

    setBusyId(app.id);
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: app.id,
          status: "rejected",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Rad etishda xatolik");
        return;
      }
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="header">
        <h1>⚙️ Super Admin</h1>
        <p>Arzon Qurilish — Xorazm</p>
        <Link href="/" className="muted">← Bosh sahifa</Link>
      </div>
      <div className="container">
        <div className="tabs">
          <button className={`tab ${tab === "stores" ? "active" : ""}`} onClick={() => setTab("stores")}>Do&apos;konlar ({stores.length})</button>
          <button className={`tab ${tab === "applications" ? "active" : ""}`} onClick={() => setTab("applications")}>Arizalar ({applications.length})</button>
          <button className={`tab ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>Buyurtmalar</button>
          <button className={`tab ${tab === "feedback" ? "active" : ""}`} onClick={() => setTab("feedback")}>Fikrlar ({complaints.length})</button>
        </div>

        {tab === "stores" && (
          stores.length === 0 ? (
            <div className="empty">Do&apos;konlar yo&apos;q</div>
          ) : (
            stores.map((store) => (
              <div key={store.id} className="card">
                <div className="card-header">
                  <strong>{store.name}</strong>
                  <div className="card-badges">
                    <span className={`badge ${store.status === "approved" ? "badge-success" : "badge-warning"}`}>
                      {store.status}
                    </span>
                    <span className={`badge ${store.is_active ? "badge-success" : "badge-warning"}`}>
                      {store.is_active ? "Faol" : "To'xtatilgan"}
                    </span>
                  </div>
                </div>

                <ShopInfoRows
                  shopName={store.name}
                  organizationName={store.organization_name}
                  address={store.address}
                  landmark={store.landmark}
                  contactPerson={store.contact_person}
                  phone={store.phone}
                  cityName={store.city?.name_uz}
                  ownerTelegramId={store.owner_telegram_id}
                />

                <div className="card-actions">
                  {store.is_active ? (
                    <button
                      className="btn btn-secondary"
                      disabled={busyId === store.id}
                      onClick={() => updateStore(store.id, { is_active: false })}
                    >
                      ⏸ To&apos;xtatish
                    </button>
                  ) : (
                    <button
                      className="btn btn-success"
                      disabled={busyId === store.id}
                      onClick={() => updateStore(store.id, { is_active: true })}
                    >
                      ▶️ Faollashtirish
                    </button>
                  )}
                  <button
                    className="btn btn-danger"
                    disabled={busyId === store.id}
                    onClick={() => deleteStore(store)}
                  >
                    🗑 O&apos;chirish
                  </button>
                </div>
              </div>
            ))
          )
        )}

        {tab === "applications" && (
          applications.length === 0 ? (
            <div className="empty">Kutilayotgan arizalar yo&apos;q</div>
          ) : (
            applications.map((app) => (
              <div key={app.id} className="card">
                <div className="card-header">
                  <strong>{app.shop_name ?? app.name}</strong>
                  <span className="badge badge-warning">Kutilmoqda</span>
                </div>

                <ShopInfoRows
                  shopName={app.shop_name ?? app.name}
                  organizationName={app.organization_name}
                  address={app.address}
                  landmark={app.landmark}
                  contactPerson={app.contact_person}
                  phone={app.phone}
                  cityName={app.city?.name_uz}
                  ownerTelegramId={app.owner_telegram_id}
                />

                {app.oferta_accepted_at && (
                  <div className="muted" style={{ marginTop: 8 }}>
                    📜 Oferta {app.oferta_version ?? "—"} · {formatDateTime(app.oferta_accepted_at)}
                  </div>
                )}
                <div className="muted">📅 {formatDateTime(app.created_at)}</div>

                <div className="card-actions">
                  <button
                    className="btn btn-success"
                    disabled={busyId === app.id}
                    onClick={() => approveApplication(app)}
                  >
                    ✅ Tasdiqlash
                  </button>
                  <button
                    className="btn btn-danger"
                    disabled={busyId === app.id}
                    onClick={() => denyApplication(app)}
                  >
                    ❌ Rad etish
                  </button>
                </div>
              </div>
            ))
          )
        )}

        {tab === "orders" && (
          <div className="empty">Buyurtmalar bot orqali ko&apos;rinadi. API orqali telegramUserId bilan so&apos;rov yuboring.</div>
        )}

        {tab === "feedback" && (
          complaints.length === 0 ? (
            <div className="empty">Hozircha fikrlar yo&apos;q</div>
          ) : (
            complaints.map((c) => (
              <div key={c.id} className="card">
                <div style={{ marginBottom: 8 }}>{c.message}</div>
                <div className="muted">
                  👤 TG: {c.telegram_user_id}
                  {c.store?.name ? ` | 🏪 ${c.store.name}` : ""}
                  {" | "}
                  {formatDateTime(c.created_at)}
                </div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}
