"use client";

import { useEffect, useRef, useState } from "react";

type CursorState = {
  state: "default" | "button" | "project" | "link" | "image";
  label: string;
};

function getCursorState(target: EventTarget | null): CursorState {
  const element = target instanceof Element ? target : null;
  if (!element) return { state: "default", label: "" };

  const labelled = element.closest<HTMLElement>("[data-cursor-label]");
  if (labelled?.dataset.cursorLabel) {
    const label = labelled.dataset.cursorLabel;
    return { state: label.toUpperCase() === "VIEW" ? "project" : "link", label };
  }
  if (element.closest(".project-card, .portfolio-row, .home-projects-carousel-frame, .circular-carousel__card, .flex-carousel__fallback-item, [data-orbit-item][data-clickable]")) {
    return { state: "project", label: "VIEW" };
  }
  if (element.closest("button, [role='button'], input[type='button'], input[type='submit'], .button")) {
    return { state: "button", label: "" };
  }
  if (element.closest("a[href], [role='link']")) {
    return { state: "link", label: "↗" };
  }
  if (element.closest("img, video, .portfolio-image, [data-cursor-image]")) {
    return { state: "image", label: "" };
  }
  return { state: "default", label: "" };
}

export default function SaerCreativeCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const root = document.documentElement;
    const finePointer = window.matchMedia("(min-width: 801px) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let enabled = false;
    let frame = 0;
    let fastTimer = 0;
    let rippleTimer = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastMoveTime = 0;
    let lastFrameTime = 0;
    let hasPosition = false;

    const animate = (time: number) => {
      const blend = lastFrameTime ? 1 - Math.exp(-(time - lastFrameTime) / 48) : 1;
      lastFrameTime = time;
      currentX += (targetX - currentX) * blend;
      currentY += (targetY - currentY) * blend;
      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

      if (Math.abs(targetX - currentX) > 0.15 || Math.abs(targetY - currentY) > 0.15) {
        frame = window.requestAnimationFrame(animate);
      } else {
        currentX = targetX;
        currentY = targetY;
        cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        frame = 0;
        lastFrameTime = 0;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!enabled || event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      cursor.classList.add("is-visible");
      const nextState = getCursorState(event.target);
      cursor.dataset.state = nextState.state;
      cursor.dataset.label = nextState.label;

      if (!hasPosition) {
        currentX = targetX;
        currentY = targetY;
        hasPosition = true;
        cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      } else if (!frame) {
        frame = window.requestAnimationFrame(animate);
      }

      const elapsed = Math.max(1, event.timeStamp - lastMoveTime);
      const speed = lastMoveTime ? Math.hypot(event.clientX - lastX, event.clientY - lastY) / elapsed : 0;
      cursor.classList.toggle("is-fast", speed > 0.9);
      window.clearTimeout(fastTimer);
      if (speed > 0.9) fastTimer = window.setTimeout(() => cursor.classList.remove("is-fast"), 140);
      lastX = event.clientX;
      lastY = event.clientY;
      lastMoveTime = event.timeStamp;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!enabled || event.pointerType === "touch" || event.button !== 0) return;
      cursor.classList.add("is-pressed");
      cursor.classList.add("is-rippling");
      window.clearTimeout(rippleTimer);
      rippleTimer = window.setTimeout(() => cursor.classList.remove("is-rippling"), 580);
      setPulse((value) => value + 1);
    };

    const onPointerUp = () => cursor.classList.remove("is-pressed");
    const onPointerOut = (event: PointerEvent) => {
      if (event.relatedTarget === null) cursor.classList.remove("is-visible", "is-fast", "is-pressed");
    };

    const removePointerListeners = () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("pointerout", onPointerOut);
    };

    const updateEnabled = () => {
      const nextEnabled = finePointer.matches && !reducedMotion.matches;
      if (nextEnabled === enabled) return;
      enabled = nextEnabled;
      root.classList.toggle("has-custom-cursor", enabled);
      if (enabled) {
        document.addEventListener("pointermove", onPointerMove, { passive: true });
        document.addEventListener("pointerdown", onPointerDown, { passive: true });
        document.addEventListener("pointerup", onPointerUp, { passive: true });
        document.addEventListener("pointercancel", onPointerUp, { passive: true });
        document.addEventListener("pointerout", onPointerOut, { passive: true });
      } else {
        removePointerListeners();
        cursor.classList.remove("is-visible", "is-fast", "is-pressed", "is-rippling");
        cursor.dataset.state = "default";
        cursor.dataset.label = "";
        window.cancelAnimationFrame(frame);
        window.clearTimeout(fastTimer);
        window.clearTimeout(rippleTimer);
        frame = 0;
      }
    };

    updateEnabled();
    finePointer.addEventListener("change", updateEnabled);
    reducedMotion.addEventListener("change", updateEnabled);

    return () => {
      finePointer.removeEventListener("change", updateEnabled);
      reducedMotion.removeEventListener("change", updateEnabled);
      removePointerListeners();
      root.classList.remove("has-custom-cursor");
      cursor.classList.remove("is-visible", "is-fast", "is-pressed", "is-rippling");
      window.cancelAnimationFrame(frame);
      window.clearTimeout(fastTimer);
      window.clearTimeout(rippleTimer);
    };
  }, []);

  return (
    <div className="custom-cursor" ref={cursorRef} data-state="default" aria-hidden="true">
      <span className="custom-cursor-trail" />
      <span className="custom-cursor-ring" />
      <span className="custom-cursor-dot" />
      <span key={pulse} className="custom-cursor-ripple" />
    </div>
  );
}
