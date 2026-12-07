import { expect, test } from "bun:test";
import { cubicBezier, SPRING_ENTER } from "@/utils/svgMorph.ts";
import {
  buildParticipantBodyPath,
  buildParticipantHeadPath,
} from "@/components/ParticipantIcon/ParticipantIcon.tsx";
import { buildPlusArrowHeadPath } from "@/components/CounterIcons/PlusIcon.tsx";

test("cubicBezier - endpoints and spring overshoot", () => {
  const spring = cubicBezier(SPRING_ENTER);
  expect(spring(0)).toBe(0);
  expect(spring(1)).toBe(1);
  // cubic-bezier(0.34, 1.56, 0.64, 1) overshoots past 1 before settling
  expect(spring(0.5)).toBeGreaterThan(1);
});

test("ParticipantIcon - path endpoints match rest and hover geometry", () => {
  expect(buildParticipantHeadPath(0)).toBe(
    "M 16 6 C 16 6 16 26 16 26 C 16 26 16 6 16 6",
  );
  expect(buildParticipantHeadPath(1)).toBe(
    "M 16 4 C 10 4 10 12 16 12 C 22 12 22 4 16 4",
  );
  expect(buildParticipantBodyPath(0)).toBe("M 6 16 C 12 16 22 16 26 16");
  expect(buildParticipantBodyPath(1)).toBe("M 8 28 C 6 12 26 12 24 28");
});

test("PlusIcon - arrow head endpoints match rest and hover geometry", () => {
  expect(buildPlusArrowHeadPath(0)).toBe("M 16 10 L 16 16 L 16 22");
  expect(buildPlusArrowHeadPath(1)).toBe("M 22 12 L 26 16 L 22 20");
});
