"use client";

import { useEffect, useRef, type PointerEvent } from "react";

/** Local CSS coordinates keep pointer motion off the React render path. */
export function useDepth() {
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" ||
        !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const { currentTarget: element, clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const box = element.getBoundingClientRect();
      element.style.setProperty("--px", String((clientX - box.left) / box.width - 0.5));
      element.style.setProperty("--py", String((clientY - box.top) / box.height - 0.5));
    });
  }

  function onPointerLeave(event: PointerEvent<HTMLElement>) {
    cancelAnimationFrame(frame.current);
    event.currentTarget.style.removeProperty("--px");
    event.currentTarget.style.removeProperty("--py");
  }
  return { onPointerMove, onPointerLeave, onPointerCancel: onPointerLeave };
}
