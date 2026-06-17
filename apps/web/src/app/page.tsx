import Link from "next/link";

export default function HomePage() {
  return (
    <div className="container" style={{ paddingTop: 48, textAlign: "center" }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>🏗 Arzon Qurilish</h1>
      <p className="muted" style={{ marginBottom: 32 }}>
        Qurilish materiallarini qidiring va narxlarni taqqoslang — Xorazm viloyati
      </p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link href="/mini-app" className="btn btn-primary">🔍 Mini App (Qidiruv)</Link>
        <Link href="/admin" className="btn btn-secondary">⚙️ Admin Panel</Link>
        <Link href="/admin/store" className="btn btn-secondary">🏪 Do&apos;kon Paneli</Link>
      </div>
      <div className="card" style={{ marginTop: 48, textAlign: "left" }}>
        <h3 style={{ marginBottom: 12 }}>Imkoniyatlar</h3>
        <ul style={{ paddingLeft: 20, color: "var(--muted)" }}>
          <li>Mahsulot qidirish va narx taqqoslash</li>
          <li>15+ demo do&apos;kon Xorazm bo&apos;ylab</li>
          <li>Xaritada joylashuv va telefon orqali bog&apos;lanish</li>
          <li>Buyurtma va savdo so&apos;rovlari</li>
          <li>CSV import va partner API orqali narx sinxronizatsiyasi</li>
        </ul>
      </div>
    </div>
  );
}
