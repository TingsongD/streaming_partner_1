import express from "express";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createStore } from "./store.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

export function createApp(store = createStore()) {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.get("/api/stats", (_req, res) => {
    res.json(store.stats());
  });

  app.get("/api/partners", (_req, res) => {
    res.json(store.list());
  });

  app.post("/api/partners", (req, res) => {
    try {
      const partner = store.add(req.body ?? {});
      res.status(201).json(partner);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  app.use(express.static(join(__dirname, "..", "public")));

  return app;
}
