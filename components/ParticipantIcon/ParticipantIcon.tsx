import { useEffect, useRef } from "preact/hooks";
import { IconProps } from "@/components/CounterIcons/IconProps.tsx";
import {
  attachHoverMorph,
  fmt,
  lerp,
  SPRING_ENTER,
  SPRING_LEAVE,
} from "@/utils/svgMorph.ts";

export function buildParticipantHeadPath(t: number): string {
  const yTop = fmt(lerp(6, 4, t));
  const xLeft = fmt(lerp(16, 10, t));
  const yBot = fmt(lerp(26, 12, t));
  const xRight = fmt(lerp(16, 22, t));
  return `M 16 ${yTop} C ${xLeft} ${yTop} ${xLeft} ${yBot} 16 ${yBot} C ${xRight} ${yBot} ${xRight} ${yTop} 16 ${yTop}`;
}

export function buildParticipantBodyPath(t: number): string {
  const x1 = fmt(lerp(6, 8, t));
  const yEnd = fmt(lerp(16, 28, t));
  const cx1 = fmt(lerp(12, 6, t));
  const cy = fmt(lerp(16, 12, t));
  const cx2 = fmt(lerp(22, 26, t));
  const x2 = fmt(lerp(26, 24, t));
  return `M ${x1} ${yEnd} C ${cx1} ${cy} ${cx2} ${cy} ${x2} ${yEnd}`;
}

export default function ParticipantIcon({
  width = 32,
  height = 32,
  class: className = "",
}: IconProps = {}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const headRef = useRef<SVGPathElement>(null);
  const bodyRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const head = headRef.current;
    const body = bodyRef.current;
    if (!svg || !head || !body) return;

    return attachHoverMorph(svg, {
      enterDuration: 600,
      leaveDuration: 500,
      enterEasing: SPRING_ENTER,
      leaveEasing: SPRING_LEAVE,
      onUpdate: (t) => {
        head.setAttribute("d", buildParticipantHeadPath(t));
        body.setAttribute("d", buildParticipantBodyPath(t));
      },
    });
  }, []);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      class={`participant-box ${className}`}
    >
      <g
        class="participant-core"
        stroke="var(--add-participant-color, white)"
        stroke-width="5"
      >
        <path
          ref={headRef}
          class="participant-head"
          d={buildParticipantHeadPath(0)}
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          ref={bodyRef}
          class="participant-body"
          d={buildParticipantBodyPath(0)}
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </svg>
  );
}
