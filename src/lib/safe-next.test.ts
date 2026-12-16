import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { safeNextPath } from "./safe-next";

describe("safeNextPath", () => {
  it("keeps an in-app path", () => {
    assert.equal(safeNextPath("/buses/3/checkout?seats=1,2"), "/buses/3/checkout?seats=1,2");
  });

  it("rejects protocol-relative and external urls", () => {
    assert.equal(safeNextPath("//evil.com"), "/search");
    assert.equal(safeNextPath("/\\evil.com"), "/search");
    assert.equal(safeNextPath("https://evil.com"), "/search");
    assert.equal(safeNextPath(null), "/search");
  });
});
