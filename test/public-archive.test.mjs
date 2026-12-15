import test from "node:test";
import assert from "node:assert/strict";
import { isArchivedByDate } from "@/lib/tournament-state.js";

// Public /tournaments: archived only once the last day is before today
// (tournament time zone, else America/Denver). Dec 15, 2026, 2:34 PM MT.
const now = new Date("2026-12-15T21:34:00Z");

test("an event whose last day has passed is archived", () => {
  assert.equal(isArchivedByDate({ start_date: "2026-12-04", end_date: "2026-12-05" }, now), true);
});

test("an event on its last day stays current", () => {
  assert.equal(isArchivedByDate({ start_date: "2026-12-14", end_date: "2026-12-15" }, now), false);
});

test("a future event stays current (Santa Smackdown, Dec 19)", () => {
  assert.equal(isArchivedByDate({ start_date: "2026-12-19", end_date: "2026-12-20" }, now), false);
});

test("finished games or status complete do not archive an event still in its dates", () => {
  const t = { start_date: "2026-12-15", end_date: "2026-12-16", finished: true, status: "complete" };
  assert.equal(isArchivedByDate(t, now), false);
});

test("no end date falls back to the start date", () => {
  assert.equal(isArchivedByDate({ start_date: "2026-12-14", end_date: null }, now), true);
  assert.equal(isArchivedByDate({ start_date: null, end_date: null }, now), false);
});

test("today is read in the tournament's zone: Pacific is still Dec 15 at 00:30 MT Dec 16", () => {
  const lateNight = new Date("2026-12-16T07:30:00Z"); // 00:30 MT Dec 16, 23:30 PT Dec 15
  assert.equal(isArchivedByDate({ start_date: "2026-12-15", end_date: "2026-12-15" }, lateNight), true);
  assert.equal(
    isArchivedByDate({ start_date: "2026-12-15", end_date: "2026-12-15", timezone: "America/Los_Angeles" }, lateNight),
    false
  );
});
