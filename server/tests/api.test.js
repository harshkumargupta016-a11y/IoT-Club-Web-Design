import fs from "node:fs";
import path from "node:path";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  verifyAccessToken,
} from "../lib/crypto.js";
import { setEmailTestCapture } from "../lib/email.js";

const DEV_DB_FILE = path.resolve("server", ".local-dev-db.json");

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

  it("notifies admin email on application submit and handles signed one-click Gmail approval", async () => {
    const hadDevDb = fs.existsSync(DEV_DB_FILE);
    const originalDevDb = hadDevDb ? fs.readFileSync(DEV_DB_FILE, "utf8") : null;
    const sentEmails = [];
    setEmailTestCapture((payload) => {
      sentEmails.push(payload);
    });

    try {
      const submitRes = await fetch(`${baseUrl}/membership/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Test Applicant",
          email: "applicant-test@example.com",
          enrollmentNumber: "DE2502099",
          yearOfStudy: 2,
          department: "School of Instrumentation",
          interestCategory: "Hardware",
          interestSubCategory: "Embedded Systems & IoT (Arduino / ESP32)",
          statement: "Excited to build telemetry nodes.",
          agreedToGuidelines: true,
        }),
      });
      assert.equal(submitRes.status, 201);
      const submitBody = await submitRes.json();
      assert.equal(submitBody.success, true);
      assert.equal(submitBody.data.emailStatus.sent, true);
      assert.equal(submitBody.data.emailStatus.recipient, "harsh.kumargupta016@gmail.com");

      assert.equal(sentEmails.length, 1);
      assert.equal(sentEmails[0].toEmail, "harsh.kumargupta016@gmail.com");
      const approveMatch = sentEmails[0].textContent.match(
        /Approve & Whitelist:\s*(http[^\s]+)/
      );
      assert.ok(approveMatch, "Admin email must contain one-click approval link");

      const appId = submitBody.data.id;
      const badTokenRes = await fetch(
        `${baseUrl}/membership/applications/${encodeURIComponent(appId)}/email-review?token=bad-token`
      );
      assert.equal(badTokenRes.status, 401);

      const approveRes = await fetch(approveMatch[1]);
      assert.equal(approveRes.status, 200);
      const html = await approveRes.text();
      assert.match(html, /Approved &amp; Whitelisted/);

      assert.equal(sentEmails.length, 2);
      assert.equal(sentEmails[1].toEmail, "applicant-test@example.com");
      assert.match(sentEmails[1].subject, /Approved/);
      assert.match(
        sentEmails[1].textContent,
        /\/register\?email=applicant-test%40example\.com/
      );

      // Register the newly approved applicant -> promoted automatically to member role
      const regRes = await fetch(`${baseUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Test Applicant",
          email: "applicant-test@example.com",
          password: "MemberPass@2026",
          track: "Hardware",
          department: "SOI",
        }),
      });
      assert.equal(regRes.status, 201);
      const regBody = await regRes.json();
      assert.equal(regBody.data.user.role, "member");
      const accessToken = regBody.data.accessToken;

      const authHeaders = {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      };

      // Register for Orientation event, then verify My Registrations, Leaderboard, Inbox, and Skills update
      const rsvpRes = await fetch(`${baseUrl}/events/local-event-1/participate`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({}),
      });
      assert.equal(rsvpRes.status, 201);

      const [myRegRes, lbRes, inboxRes, patchMeRes] = await Promise.all([
        fetch(`${baseUrl}/events/my/registrations`, { headers: authHeaders }),
        fetch(`${baseUrl}/users/leaderboard`, { headers: authHeaders }),
        fetch(`${baseUrl}/membership/inbox`, { headers: authHeaders }),
        fetch(`${baseUrl}/auth/me`, {
          method: "PATCH",
          headers: authHeaders,
          body: JSON.stringify({ skills: ["ESP32", "KiCad PCB"] }),
        }),
      ]);
      assert.equal(myRegRes.status, 200);
      assert.equal(lbRes.status, 200);
      assert.equal(inboxRes.status, 200);
      assert.equal(patchMeRes.status, 200);

      const myRegBody = await myRegRes.json();
      assert.equal(myRegBody.data.length, 1);
      assert.equal(myRegBody.data[0].eventTitle, "Orientation");

      const patchMeBody = await patchMeRes.json();
      assert.deepEqual(patchMeBody.data.skills, ["ESP32", "KiCad PCB"]);

      // Non-admin member cannot read admin audit logs
      const forbiddenLogsRes = await fetch(`${baseUrl}/audit-logs`, { headers: authHeaders });
      assert.equal(forbiddenLogsRes.status, 403);

      // Admin login using bootstrap admin credentials in devStore
      const adminLoginRes = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "harsh.kumargupta016@gmail.com",
          password: process.env.BOOTSTRAP_ADMIN_PASSWORD || "ChangeMe@123",
        }),
      });
      assert.equal(adminLoginRes.status, 200);
      const adminLoginBody = await adminLoginRes.json();
      assert.equal(adminLoginBody.data.user.role, "admin");
      const adminHeaders = {
        Authorization: `Bearer ${adminLoginBody.data.accessToken}`,
        "Content-Type": "application/json",
      };

      const createEvRes = await fetch(`${baseUrl}/events`, {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          title: "Admin Console Test Workshop",
          desc: "Testing admin creation in dev fallback mode.",
          day: "29",
          month: "NOV",
          eventGroup: "upcoming",
        }),
      });
      assert.equal(createEvRes.status, 201);
      const createdEv = await createEvRes.json();

      const delEvRes = await fetch(`${baseUrl}/events/${encodeURIComponent(createdEv.data.id)}`, {
        method: "DELETE",
        headers: adminHeaders,
      });
      assert.equal(delEvRes.status, 200);

      const auditRes = await fetch(`${baseUrl}/audit-logs`, { headers: adminHeaders });
      assert.equal(auditRes.status, 200);
      const auditBody = await auditRes.json();
      assert.ok(auditBody.data.some((entry) => entry.action === "EVENT_CREATED"));
    } finally {
      setEmailTestCapture(null);
      if (hadDevDb && originalDevDb !== null) {
        fs.writeFileSync(DEV_DB_FILE, originalDevDb, "utf8");
      } else if (!hadDevDb && fs.existsSync(DEV_DB_FILE)) {
        fs.unlinkSync(DEV_DB_FILE);
      }
    }
  });
});
