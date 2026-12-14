"use client";

import { useRef, useState } from "react";
import "./LogoLoop.css";

/**
 * @param {{ items?: Array<{ label: string; icon: import("react").ReactNode }>; duration?: number; ariaLabel?: string }} props
 */
export default function LogoLoop({
  items = [],
  duration = 48,
  ariaLabel = "Visual Studio Code tools",
}) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const dragRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;

    const matrix = window.getComputedStyle(track).transform;
    const matrix3d = matrix.match(/^matrix3d\((.+)\)$/);
    const matrix2d = matrix.match(/^matrix\((.+)\)$/);
    const offset = matrix3d
      ? Number(matrix3d[1].split(",")[12])
      : matrix2d ? Number(matrix2d[1].split(",")[4]) : 0;
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, offset };
    viewport.setPointerCapture(event.pointerId);
    setDragging(true);
    track.style.animation = "none";
    track.style.transform = `translate3d(${offset}px, 0, 0)`;
  }

  function onPointerMove(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const track = trackRef.current;
    if (!track) return;
    const offset = drag.offset + event.clientX - drag.startX;
    track.style.transform = `translate3d(${offset}px, 0, 0)`;
  }

  function onPointerUp(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const track = trackRef.current;
    dragRef.current = null;
    setDragging(false);
    if (!track) return;

    const offset = drag.offset + event.clientX - drag.startX;
    const cycleWidth = track.scrollWidth / 2;
    const progress = cycleWidth ? (((-offset % cycleWidth) + cycleWidth) % cycleWidth) / cycleWidth : 0;
    track.style.transform = "";
    track.style.setProperty("--logo-loop-delay", `-${progress * duration}s`);
    requestAnimationFrame(() => {
      if (track.isConnected) track.style.animation = "";
    });
  }

  return (
    <div
      ref={viewportRef}
      className={`logo-loop${dragging ? " is-dragging" : ""}`}
      role="region"
      aria-label={ariaLabel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onLostPointerCapture={onPointerUp}
    >
      <div
        ref={trackRef}
        className="logo-loop-track"
        style={{ "--logo-loop-duration": `${duration}s` }}
      >
        {[0, 1].map((copy) => (
          <div
            className="logo-loop-group"
            key={copy}
            aria-hidden={copy === 1 ? "true" : undefined}
          >
            {items.map((item) => (
              <span className="logo-loop-item" key={item.label}>
                <span className="logo-loop-icon" aria-hidden="true">{item.icon}</span>
                <span className="logo-loop-label">{item.label}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
