import { Signal, signal, useComputed, useSignal } from "@preact/signals";
import { useLayoutEffect, useRef } from "preact/hooks";
import { Button } from "@/components/Button.tsx";
import Participant from "@/islands/Participant.tsx";
import ParticipantIcon from "@/components/ParticipantIcon/ParticipantIcon.tsx";
import {
  cubicBezier,
  lerp,
  SPRING_ENTER,
  SPRING_LEAVE,
} from "@/utils/svgMorph.ts";

export interface ParticipantItem {
  id: string;
  name: Signal<string>;
  count: Signal<number>;
}

interface LayoutPos {
  left: number;
  top: number;
}

interface ActiveMove {
  card: HTMLElement;
  fromDx: number;
  fromDy: number;
  curDx: number;
  curDy: number;
  startTime: number;
  duration: number;
}

interface ActiveEntry {
  card: HTMLElement;
  startTime: number;
  duration: number;
}

const moveEase = cubicBezier(SPRING_ENTER);
const entryEase = cubicBezier(SPRING_LEAVE);

export function sortParticipants(
  items: ParticipantItem[],
  currentOrder: ParticipantItem[],
): ParticipantItem[] {
  const list = [...items];

  list.sort((a, b) => {
    // 1. Primary sort: Score descending (higher score comes first)
    const scoreDiff = b.count.value - a.count.value;
    if (scoreDiff !== 0) {
      return scoreDiff;
    }

    // 2. Secondary tie-breaker: Preserve CURRENT display position!
    const indexA = currentOrder.indexOf(a);
    const indexB = currentOrder.indexOf(b);

    if (indexA !== -1 && indexB !== -1) {
      return indexA - indexB;
    }

    return 0;
  });

  return list;
}

function sameOrder(a: ParticipantItem[], b: ParticipantItem[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].id !== b[i].id) return false;
  }
  return true;
}

export default function ParticipantList() {
  const participantItems = useSignal<ParticipantItem[]>([
    { id: crypto.randomUUID(), name: signal(""), count: signal(0) },
    { id: crypto.randomUUID(), name: signal(""), count: signal(0) },
  ]);

  // Track current display order for stable tie-breaking
  const currentSortedRef = useRef<ParticipantItem[]>([]);

  // Sorts cards by score descending. Returns the same reference when order is unchanged
  // so score clicks that don't change rank avoid unnecessary list re-renders and FLIP reads.
  const sortedParticipants = useComputed(() => {
    const items = sortParticipants(
      participantItems.value,
      currentSortedRef.current,
    );
    if (sameOrder(items, currentSortedRef.current)) {
      return currentSortedRef.current;
    }
    currentSortedRef.current = items;
    return items;
  });

  function addParticipant() {
    const newParticipant = {
      id: crypto.randomUUID(),
      name: signal(""),
      count: signal(0),
    };
    participantItems.value = [...participantItems.value, newParticipant];
  }

  function removeParticipant(id: string) {
    participantItems.value = participantItems.value.filter((item) =>
      item.id !== id
    );
  }

  const positionsRef = useRef<Map<string, LayoutPos>>(new Map());
  const movesRef = useRef<Map<string, ActiveMove>>(new Map());
  const entriesRef = useRef<Map<string, ActiveEntry>>(new Map());
  const rafRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Synchronous main-thread FLIP driven by rAF + exact cubic-bezier spring.
  // Avoids WebKitGTK CSS-transition / WAAPI compositor handoff flashes completely.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cards = Array.from(
      container.querySelectorAll<HTMLElement>("[data-participant-id]"),
    );
    const hadPreviousPositions = positionsRef.current.size > 0;
    const prevMoves = movesRef.current;

    // 1. Clear inline transforms on any currently-animating cards before reading pure layout
    for (const move of prevMoves.values()) {
      move.card.style.transform = "translate3d(0, 0, 0)";
    }
    for (const entry of entriesRef.current.values()) {
      entry.card.style.transform = "translate3d(0, 0, 0)";
      entry.card.style.opacity = "";
    }

    // 2. Single batched READ pass (document-relative coordinates so scrolling never skews deltas)
    const scrollX = globalThis.scrollX ?? 0;
    const scrollY = globalThis.scrollY ?? 0;
    const newPositions = new Map<string, LayoutPos>();
    const nextMoves = new Map<string, ActiveMove>();
    const nextEntries = new Map<string, ActiveEntry>();
    const now = performance.now();

    for (const card of cards) {
      const id = card.getAttribute("data-participant-id");
      if (!id) continue;

      const rect = card.getBoundingClientRect();
      const newPos: LayoutPos = {
        left: rect.left + scrollX,
        top: rect.top + scrollY,
      };
      newPositions.set(id, newPos);

      const oldPos = positionsRef.current.get(id);
      if (oldPos) {
        const inFlight = prevMoves.get(id);
        const visualLeft = oldPos.left + (inFlight ? inFlight.curDx : 0);
        const visualTop = oldPos.top + (inFlight ? inFlight.curDy : 0);
        const dx = visualLeft - newPos.left;
        const dy = visualTop - newPos.top;

        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          nextMoves.set(id, {
            card,
            fromDx: dx,
            fromDy: dy,
            curDx: dx,
            curDy: dy,
            startTime: now,
            duration: 500,
          });
        }
      } else if (hadPreviousPositions) {
        nextEntries.set(id, {
          card,
          startTime: now,
          duration: 260,
        });
      }
    }

    positionsRef.current = newPositions;
    movesRef.current = nextMoves;
    entriesRef.current = nextEntries;

    // 3. Synchronously paint Frame 0 at the exact inverted visual positions BEFORE browser paint
    for (const move of nextMoves.values()) {
      move.card.style.transform =
        `translate3d(${move.fromDx}px, ${move.fromDy}px, 0)`;
    }
    for (const entry of nextEntries.values()) {
      entry.card.style.opacity = "0";
      entry.card.style.transform = "translate3d(0, 0, 0) scale(0.92)";
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (nextMoves.size === 0 && nextEntries.size === 0) return;

    const tick = (frameNow: number) => {
      for (const [id, move] of movesRef.current) {
        const raw = Math.min(1, (frameNow - move.startTime) / move.duration);
        if (raw >= 1) {
          move.curDx = 0;
          move.curDy = 0;
          move.card.style.transform = "translate3d(0, 0, 0)";
          movesRef.current.delete(id);
        } else {
          const eased = moveEase(raw);
          move.curDx = lerp(move.fromDx, 0, eased);
          move.curDy = lerp(move.fromDy, 0, eased);
          move.card.style.transform =
            `translate3d(${move.curDx.toFixed(2)}px, ${move.curDy.toFixed(2)}px, 0)`;
        }
      }

      for (const [id, entry] of entriesRef.current) {
        const raw = Math.min(1, (frameNow - entry.startTime) / entry.duration);
        if (raw >= 1) {
          entry.card.style.opacity = "";
          entry.card.style.transform = "translate3d(0, 0, 0)";
          entriesRef.current.delete(id);
        } else {
          const eased = entryEase(raw);
          const scale = lerp(0.92, 1, eased);
          entry.card.style.opacity = Math.min(1, raw * 1.4).toFixed(3);
          entry.card.style.transform =
            `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
        }
      }

      if (movesRef.current.size > 0 || entriesRef.current.size > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [sortedParticipants.value]);

  return (
    <div
      id="participantList"
      class="relative z-10 max-w-5xl mx-auto flex flex-col gap-5 items-center justify-center min-h-[70vh]"
    >
      <div
        ref={containerRef}
        id="participantRow"
        class="flex flex-row flex-wrap gap-4 justify-center"
      >
        {sortedParticipants.value.map((element) => (
          <div
            key={element.id}
            data-participant-id={element.id}
            style={{
              transform: "translate3d(0, 0, 0)",
              backfaceVisibility: "hidden",
            }}
          >
            {/* TODO: Add background gradient based on position */}
            <Participant
              participant={element}
              showRemove={sortedParticipants.value.length > 1}
              onRemove={() => removeParticipant(element.id)}
            />
          </div>
        ))}
      </div>
      <Button
        id="addParticipant"
        title="Add Participant"
        onClick={addParticipant}
        class="font-bold text-6xl text-neutral-50"
      >
        <ParticipantIcon />
      </Button>
    </div>
  );
}
