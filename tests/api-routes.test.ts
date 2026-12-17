import test from "node:test";
import assert from "node:assert/strict";
import { POST as registerPost, registerSchema } from "../src/app/api/auth/register/route";

test("registerSchema trims valid registration fields", () => {
  const parsed = registerSchema.parse({
    name: "  Sneha Dixit  ",
    email: "  USER@Example.COM ",
    password: "StrongPassword123",
  });
  assert.equal(parsed.email, "USER@Example.COM");
  assert.equal(parsed.name, "Sneha Dixit");
});

test("POST /api/auth/register returns 400 on malformed JSON body", async () => {
  const req = new Request("http://localhost:3005/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not-valid-json",
  });
  const res = await registerPost(req);
  assert.equal(res.status, 400);
  const data = (await res.json()) as { message: string };
  assert.equal(data.message, "Malformed JSON request body");
});

test("POST /api/auth/register returns 400 on invalid Zod input", async () => {
  const req = new Request("http://localhost:3005/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "", email: "bad-email", password: "123" }),
  });
  const res = await registerPost(req);
  assert.equal(res.status, 400);
  const data = (await res.json()) as { message: string; errors?: unknown[] };
  assert.equal(data.message, "Invalid input");
  assert.ok(Array.isArray(data.errors) && data.errors.length >= 3);
});
