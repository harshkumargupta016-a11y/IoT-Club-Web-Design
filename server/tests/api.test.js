import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  verifyAccessToken,
} from "../lib/crypto.js";

describe("IoT Club Backend API & Security", () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("hashes and verifies passwords with per-password scrypt salts", async () => {
    const h1 = await hashPassword("HardwareLab@2026");
    const h2 = await hashPassword("HardwareLab@2026");
    assert.notEqual(h1, h2);
    assert.equal(await verifyPassword("HardwareLab@2026", h1), true);
    assert.equal(await verifyPassword("WrongPass", h1), false);
  });

  it("signs and verifies access JWT tokens", () => {
    const token = signAccessToken({ sub: "user123", role: "admin", tv: 0 });
    const decoded = verifyAccessToken(token);
    assert.equal(decoded.sub, "user123");
    assert.equal(decoded.role, "admin");
  });

  it("returns 503 degraded health envelope when MongoDB is disconnected", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.database, "disconnected");
    assert.ok(body.meta.requestId);
  });

  it("rejects MongoDB operator injection payloads ($ne / $gt)", async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: { $ne: "" },
        password: "secret",
      }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, "BAD_REQUEST");
  });

  it("protects admin endpoints cleanly when unauthenticated", async () => {
    const res = await fetch(`${baseUrl}/membership/applications`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, "UNAUTHORIZED");
  });

  it("returns public projects, events, hackathons, and home-config cleanly", async () => {
    const [hc, pr, ev, hk] = await Promise.all([
      fetch(`${baseUrl}/home-config`),
      fetch(`${baseUrl}/projects`),
      fetch(`${baseUrl}/events`),
      fetch(`${baseUrl}/hackathons`),
    ]);
    assert.equal(hc.status, 200);
    assert.equal(pr.status, 200);
    assert.equal(ev.status, 200);
    assert.equal(hk.status, 200);
  });

  it("returns JSON 404 envelope for unknown API routes", async () => {
    const res = await fetch(`${baseUrl}/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, "NOT_FOUND");
  });
});
