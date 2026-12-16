import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addCalendarMonths, isSearchDateAllowed, searchDateWindow } from "./search-date";

const now = new Date("2026-12-16T12:00:00+03:00");

describe("search dates", () => {
  it("allows today through one month ahead", () => {
    const { min, max } = searchDateWindow(now);
    assert.equal(min, "2026-12-16");
    assert.equal(max, "2027-01-16");
    assert.equal(isSearchDateAllowed("2026-12-16", now), true);
    assert.equal(isSearchDateAllowed("2026-12-20", now), true);
    assert.equal(isSearchDateAllowed("2027-01-16", now), true);
  });

  it("rejects yesterday and anything past one month", () => {
    assert.equal(isSearchDateAllowed("2026-12-15", now), false);
    assert.equal(isSearchDateAllowed("2027-01-17", now), false);
    assert.equal(isSearchDateAllowed("2027-02-16", now), false);
  });

  it("clamps the extra month to the last real day", () => {
    assert.equal(addCalendarMonths("2026-01-31", 1), "2026-02-28");
    assert.equal(isSearchDateAllowed("2026-02-31", now), false);
  });
});
