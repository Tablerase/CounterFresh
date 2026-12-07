import { useEffect, useRef } from "preact/hooks";
import { IconProps } from "@/components/CounterIcons/IconProps.tsx";
import {
  attachHoverMorph,
  fmt,
  lerp,
  SPRING_ENTER,
} from "@/utils/svgMorph.ts";

export function buildPlusArrowHeadPath(t: number): string {
  const xTips = fmt(lerp(16, 22, t));
  const yTop = fmt(lerp(10, 12, t));
  const xMid = fmt(lerp(16, 26, t));
  const yBot = fmt(lerp(22, 20, t));
  return `M ${xTips} ${yTop} L ${xMid} 16 L ${xTips} ${yBot}`;
}

export default function PlusIcon({
  width = 32,
  height = 32,
  class: className = "",
}: IconProps = {}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const arrowRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const arrow = arrowRef.current;
    if (!svg || !arrow) return;

    return attachHoverMorph(svg, {
      enterDuration: 600,
      leaveDuration: 600,
      enterEasing: SPRING_ENTER,
      leaveEasing: SPRING_ENTER,
      delay: 200,
      onUpdate: (t) => {
        arrow.setAttribute("d", buildPlusArrowHeadPath(t));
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
      class={`plus-box ${className}`}
    >
      <g class="plus-core" stroke="var(--plus-color, #a5c1ff)" stroke-width="2">
        <line
          stroke-linecap="round"
          x1={10}
          y1={16}
          x2={22}
          y2={16}
        />
        <path
          ref={arrowRef}
          class="plus-arrow-head"
          d={buildPlusArrowHeadPath(0)}
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </svg>
  );
}
