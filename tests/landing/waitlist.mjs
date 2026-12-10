import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFile, stat, unlink } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";
const origin = process.env.UNIT_LANDING_URL || "http://localhost:3026";
const directory = process.env.UNIT_WAITLIST_TEST_DIR;
assert.ok(
  directory && path.isAbsolute(directory),
  "Set the local preview waitlist directory",
);
assert.ok(
  ["localhost", "127.0.0.1"].includes(new URL(origin).hostname),
  "Run only against a local test server",
);
const handle = "unit_qa_" + randomUUID().replaceAll("-", "").slice(0, 12);
const filename = path.join(
  directory,
  createHash("sha256")
    .update("@" + handle)
    .digest("hex") + ".json",
);
const post = (body, headers = {}) =>
  fetch(origin + "/api/waitlist", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
try {
  assert.equal(
    (
      await post(
        { telegram: "@" + handle },
        { Origin: "https://other.invalid" },
      )
    ).status,
    403,
  );
  assert.equal(
    (await post({ telegram: "https://evil.invalid/user" })).status,
    400,
  );
  assert.equal((await post(null)).status, 400);
  assert.equal(
    (await post({ telegram: "@" + handle, website: "spam" })).status,
    400,
  );
  assert.equal((await post({ telegram: "x".repeat(2000) })).status, 413);
  assert.equal((await fetch(origin + "/api/waitlist")).status, 405);
  const responses = await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      post({
        telegram: i % 2 ? "@" + handle.toUpperCase() : "https://t.me/" + handle,
      }),
    ),
  );
  assert.ok(responses.every((response) => response.status === 200));
  assert.ok(
    (await Promise.all(responses.map((response) => response.json()))).every(
      (body) => body.ok === true,
    ),
  );
  const entry = JSON.parse(await readFile(filename, "utf8"));
  assert.equal(entry.telegram, "@" + handle);
  assert.ok(Number.isFinite(Date.parse(entry.created_at)));
  assert.deepEqual(Object.keys(entry).sort(), ["created_at", "telegram"]);
  assert.equal((await stat(filename)).mode & 0o777, 0o600);
  console.log(
    "PASS waitlist validation, same-origin checks, bounded payload, private file permissions and concurrent duplicate persistence",
  );
  const source = await readFile(
    new URL("../../lib/waitlist/store.ts", import.meta.url),
    "utf8",
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ES2022,
    },
  }).outputText;
  const { saveWaitlistEntry } = await import(
    "data:text/javascript;base64," + Buffer.from(compiled).toString("base64")
  );
  const previous = process.env.UNIT_WAITLIST_DIR;
  try {
    delete process.env.UNIT_WAITLIST_DIR;
    await assert.rejects(
      saveWaitlistEntry("@" + handle),
      /WAITLIST_STORAGE_UNAVAILABLE/,
    );
    process.env.UNIT_WAITLIST_DIR = path.resolve("public", "waitlist");
    await assert.rejects(
      saveWaitlistEntry("@" + handle),
      /WAITLIST_STORAGE_UNAVAILABLE/,
    );
  } finally {
    if (previous === undefined) delete process.env.UNIT_WAITLIST_DIR;
    else process.env.UNIT_WAITLIST_DIR = previous;
  }
  console.log(
    "PASS missing/public storage configuration fails without false success",
  );
} finally {
  await unlink(filename).catch(() => {});
}
