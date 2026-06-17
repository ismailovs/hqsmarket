import StoreAdminClient from "@/components/admin/StoreAdminClient";

export const dynamic = "force-dynamic";

export default async function StoreAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ storeId?: string; apiKey?: string }>;
}) {
  const params = await searchParams;

  return (
    <StoreAdminClient
      initialStoreId={params.storeId ?? null}
      initialApiKey={params.apiKey ?? null}
    />
  );
}
