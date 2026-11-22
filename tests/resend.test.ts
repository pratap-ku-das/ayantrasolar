import assert from "node:assert/strict";
import { test } from "node:test";
import { sendWithResend } from "../src/lib/resend";

const email = { to: "customer@example.test", subject: "AYANTRA test", text: "Open your request", replyTo: "support@example.test" };
const config = { apiKey: "re_fake_test_key", from: "AYANTRA <requests@example.test>" };

test("Resend accepts a private transactional notification with a stable idempotency key", async t => {
  const fetchMock = t.mock.method(globalThis, "fetch", async (
    url: RequestInfo | URL, init?: RequestInit,
  ) => {
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(init?.method, "POST");
    const headers = new Headers(init?.headers);
    assert.equal(headers.get("Authorization"), "Bearer re_fake_test_key");
    assert.equal(headers.get("Idempotency-Key"), "customer-reply/message-id");
    assert.deepEqual(JSON.parse(String(init?.body)), {
      from: config.from, to: [email.to], subject: email.subject, text: email.text, reply_to: email.replyTo,
    });
    return Response.json({ id: "mock-provider-id" });
  });
  await sendWithResend(email, "customer-reply/message-id", config);
  assert.equal(fetchMock.mock.callCount(), 1);
});

test("Resend errors and missing IDs do not count as accepted email", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 403 }));
  await assert.rejects(sendWithResend(email, "failed-message", config), /HTTP 403/);
  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", async () => Response.json({}));
  await assert.rejects(sendWithResend(email, "missing-id", config), /email ID/);
});
