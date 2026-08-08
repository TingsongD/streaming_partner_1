import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { createStore } from "../server/store.js";

function startServer() {
  const app = createApp(createStore());
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

test("health endpoint reports ok", async () => {
  const { server, base } = await startServer();
  try {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
  } finally {
    server.close();
  }
});

test("stats reflect seeded live partners", async () => {
  const { server, base } = await startServer();
  try {
    const res = await fetch(`${base}/api/stats`);
    const stats = await res.json();
    assert.equal(stats.totalPartners, 3);
    assert.equal(stats.livePartners, 2);
    assert.equal(stats.totalViewers, 1820 + 940);
  } finally {
    server.close();
  }
});

test("adding a partner updates the list and stats", async () => {
  const { server, base } = await startServer();
  try {
    const create = await fetch(`${base}/api/partners`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test Stream", platform: "Twitch", viewers: 500, live: true }),
    });
    assert.equal(create.status, 201);
    const created = await create.json();
    assert.equal(created.name, "Test Stream");
    assert.ok(created.id);

    const list = await (await fetch(`${base}/api/partners`)).json();
    assert.equal(list.length, 4);

    const stats = await (await fetch(`${base}/api/stats`)).json();
    assert.equal(stats.totalPartners, 4);
    assert.equal(stats.livePartners, 3);
    assert.equal(stats.totalViewers, 1820 + 940 + 500);
  } finally {
    server.close();
  }
});

test("adding a partner without name fails with 400", async () => {
  const { server, base } = await startServer();
  try {
    const res = await fetch(`${base}/api/partners`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform: "Twitch" }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.error, /name/);
  } finally {
    server.close();
  }
});
