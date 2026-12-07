import { expect, test } from "bun:test";
import {
  calculateDrainProgress,
  calculateHoldProgress,
  DRAIN_MAX_DURATION,
  getShakeClass,
  HOLD_DURATION,
} from "./Participant.tsx";

test("Participant - Constants are defined with expected values", () => {
  expect(HOLD_DURATION).toBe(850);
  expect(DRAIN_MAX_DURATION).toBe(240);
});

test("Participant - Charging calculates correct progress ratio", () => {
  expect(calculateHoldProgress(0)).toBe(0);
  expect(calculateHoldProgress(425)).toBe(0.5);
  expect(calculateHoldProgress(850)).toBe(1.0);
  expect(calculateHoldProgress(1200)).toBe(1.0);
  expect(calculateHoldProgress(-50)).toBe(0);
});

test("Participant - Custom hold duration parameter works", () => {
  expect(calculateHoldProgress(500, 1000)).toBe(0.5);
  expect(calculateHoldProgress(1000, 1000)).toBe(1.0);
});

test("Participant - Shake intensity activates at thresholds", () => {
  expect(getShakeClass(0)).toBe("");
  expect(getShakeClass(0.2)).toBe("");
  expect(getShakeClass(0.35)).toBe("");
  expect(getShakeClass(0.36)).toBe("animate-card-shake-mild");
  expect(getShakeClass(0.5)).toBe("animate-card-shake-mild");
  expect(getShakeClass(0.65)).toBe("animate-card-shake-mild");
  expect(getShakeClass(0.66)).toBe("animate-card-shake-intense");
  expect(getShakeClass(0.9)).toBe("animate-card-shake-intense");
  expect(getShakeClass(1.0)).toBe("animate-card-shake-intense");
});

test("Participant - Drain loop scales duration proportionally to charge", () => {
  const halfCharged = 0.5;
  expect(calculateDrainProgress(halfCharged, 0)).toBe(0.5);
  expect(calculateDrainProgress(halfCharged, 60)).toBe(0.25);
  expect(calculateDrainProgress(halfCharged, 120)).toBe(0);
  expect(calculateDrainProgress(halfCharged, 200)).toBe(0);
});

test("Participant - Drain handles zero or negative progress gracefully", () => {
  expect(calculateDrainProgress(0, 100)).toBe(0);
  expect(calculateDrainProgress(-0.5, 100)).toBe(0);
});
