import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { type ParticipantItem, sortParticipants } from "./ParticipantList.tsx";

test("ParticipantList - Primary sort orders participants descending by score", () => {
  const p1: ParticipantItem = {
    id: "1",
    name: signal("Alice"),
    count: signal(5),
  };
  const p2: ParticipantItem = {
    id: "2",
    name: signal("Bob"),
    count: signal(12),
  };
  const p3: ParticipantItem = {
    id: "3",
    name: signal("Charlie"),
    count: signal(3),
  };

  const sorted = sortParticipants([p1, p2, p3], [p1, p2, p3]);
  expect(sorted.map((p) => p.name.value)).toEqual(["Bob", "Alice", "Charlie"]);
});

test("ParticipantList - Stable tie-breaker preserves existing display order on equal scores", () => {
  const p1: ParticipantItem = {
    id: "1",
    name: signal("First"),
    count: signal(10),
  };
  const p2: ParticipantItem = {
    id: "2",
    name: signal("Second"),
    count: signal(10),
  };
  const p3: ParticipantItem = {
    id: "3",
    name: signal("Third"),
    count: signal(10),
  };

  const currentOrder = [p1, p2, p3];
  const sorted = sortParticipants([p3, p1, p2], currentOrder);
  expect(sorted.map((p) => p.name.value)).toEqual(["First", "Second", "Third"]);
});

test("ParticipantList - Score update shifts rank dynamically", () => {
  const p1: ParticipantItem = {
    id: "1",
    name: signal("Player 1"),
    count: signal(8),
  };
  const p2: ParticipantItem = {
    id: "2",
    name: signal("Player 2"),
    count: signal(5),
  };

  let currentOrder = [p1, p2];
  let sorted = sortParticipants([p1, p2], currentOrder);
  expect(sorted.map((p) => p.name.value)).toEqual(["Player 1", "Player 2"]);

  p2.count.value = 10;
  currentOrder = sorted;
  sorted = sortParticipants([p1, p2], currentOrder);
  expect(sorted.map((p) => p.name.value)).toEqual(["Player 2", "Player 1"]);
});

test("ParticipantList - Handles empty list and single participant", () => {
  expect(sortParticipants([], [])).toEqual([]);

  const p1: ParticipantItem = {
    id: "1",
    name: signal("Solo"),
    count: signal(0),
  };
  const sorted = sortParticipants([p1], []);
  expect(sorted).toEqual([p1]);
});

test("ParticipantList - Handles negative scores correctly", () => {
  const p1: ParticipantItem = {
    id: "1",
    name: signal("Negative"),
    count: signal(-5),
  };
  const p2: ParticipantItem = {
    id: "2",
    name: signal("Zero"),
    count: signal(0),
  };
  const p3: ParticipantItem = {
    id: "3",
    name: signal("Positive"),
    count: signal(5),
  };

  const sorted = sortParticipants([p1, p2, p3], []);
  expect(sorted.map((p) => p.name.value)).toEqual([
    "Positive",
    "Zero",
    "Negative",
  ]);
});

test("ParticipantList - Places new participant not in currentOrder appropriately", () => {
  const p1: ParticipantItem = {
    id: "1",
    name: signal("Existing"),
    count: signal(10),
  };
  const p2: ParticipantItem = {
    id: "2",
    name: signal("Newbie"),
    count: signal(10),
  };

  const sorted = sortParticipants([p1, p2], [p1]);
  expect(sorted.length).toBe(2);
});
