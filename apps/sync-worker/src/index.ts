import "./load-env.js";
import express from "express";
import { partnerSyncPayloadSchema } from "@arzonqurilish/shared";
import { getStoreByApiKey, importCsv, syncStorePrices } from "./sync-service.js";

const app = express();
app.use(express.json({ limit: "5mb" }));

const PORT = Number(process.env.SYNC_WORKER_PORT ?? 3002);

async function authMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const apiKey = req.headers["x-api-key"] as string;
  if (!apiKey) {
    res.status(401).json({ error: "Missing X-API-Key header" });
    return;
  }

  const store = await getStoreByApiKey(apiKey);
  if (!store) {
    res.status(403).json({ error: "Invalid API key" });
    return;
  }

  req.store = store;
  next();
}

declare global {
  namespace Express {
    interface Request {
      store?: { id: string; name: string; status: string };
    }
  }
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "arzonqurilish-sync-worker" });
});

app.post("/sync/prices", authMiddleware, async (req, res) => {
  const parsed = partnerSyncPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const result = await syncStorePrices(
    req.store!.id,
    parsed.data.items,
    parsed.data.mark_missing_as_out_of_stock
  );

  res.json({ store: req.store!.name, ...result });
});

app.post("/import/csv", authMiddleware, async (req, res) => {
  const { csv } = req.body;
  if (!csv || typeof csv !== "string") {
    res.status(400).json({ error: "Missing csv field" });
    return;
  }

  const storeId = req.body.store_id ?? req.store!.id;
  if (storeId !== req.store!.id) {
    res.status(403).json({ error: "Cannot import to another store" });
    return;
  }

  const result = await importCsv(storeId, csv);
  res.json({ store: req.store!.name, ...result });
});

app.listen(PORT, () => {
  console.log(`Sync worker listening on port ${PORT}`);
});
