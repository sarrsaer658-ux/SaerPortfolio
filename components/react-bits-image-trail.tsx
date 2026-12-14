"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

/** Adapted from React Bits ImageTrail: https://github.com/DavidHDev/react-bits */
export default function ReactBitsImageTrail({
  items,
  size = 142,
  threshold = 84,
  lifetime = 0.48,
  rotation = 11,
  tilt = 7,
}: {
  items: string[];
  size?: number;
  threshold?: number;
  lifetime?: number;
  rotation?: number;
  tilt?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !items.length) return;
    const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-trail-image]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = { x: 0, y: 0, lastX: 0, lastY: 0, index: 0, lastAt: 0 };
    let visible: HTMLElement[] = [];
    let frame = 0;
    let inside = false;
    let active = true;
    let destroyed = false;
    const scene = root.parentElement;
    const observer = scene && "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => { active = Boolean(entry?.isIntersecting) && !document.hidden; }, { threshold: 0.05 })
      : null;
    if (scene) observer?.observe(scene);

    const positionTrail = () => {
      frame = 0;
      if (destroyed || reduced.matches || !active || document.hidden) return;
      const dx = state.x - state.lastX;
      const dy = state.y - state.lastY;
      const now = performance.now();
      if (inside && Math.hypot(dx, dy) >= threshold && now - state.lastAt > 120) {
        const tile = tiles[state.index % tiles.length];
        state.index += 1;
        state.lastX = state.x;
        state.lastY = state.y;
        state.lastAt = now;
        const bounds = root.getBoundingClientRect();
        const x = state.x - bounds.left;
        const y = state.y - bounds.top;
        const image = tile.querySelector<HTMLElement>(".react-bits-image-trail__inner");
        gsap.killTweensOf(tile);
        if (image) gsap.killTweensOf(image);
        gsap.set(tile, { zIndex: state.index, x: x - size / 2, y: y - size / 2, opacity: 0, rotation: gsap.utils.random(-rotation, rotation), rotationX: gsap.utils.random(-tilt, tilt), rotationY: gsap.utils.random(-tilt, tilt), scale: 0.72, transformPerspective: 900 });
        if (image) gsap.set(image, { scale: 1.12, filter: "brightness(1.08)" });
        visible = [...visible.filter((item) => item !== tile), tile];
        const old = visible.length > 4 ? visible.shift() : null;
        if (old) gsap.to(old, { opacity: 0, scale: 0.72, duration: 0.32, ease: "power2.in" });
        const timeline = gsap.timeline();
        timeline.to(tile, { x: x - size / 2 + dx * 0.14, y: y - size / 2 + dy * 0.14, opacity: 0.82, scale: 1, rotationX: 0, rotationY: 0, duration: 0.34, ease: "power2.out" }, 0)
          .to(tile, { opacity: 0, scale: 0.86, y: `+=${Math.sign(dy || 1) * 8}`, duration: 0.4, ease: "power2.in" }, lifetime);
        if (image) timeline.to(image, { scale: 1, filter: "brightness(1)", duration: 0.35, ease: "power2.out" }, 0);
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = root.getBoundingClientRect();
      inside = event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (!inside) return;
      state.x = event.clientX;
      state.y = event.clientY;
      if (!frame) frame = requestAnimationFrame(positionTrail);
    };
    const onVisibility = () => { active = !document.hidden; };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    const onMotionChange = () => {
      if (!reduced.matches) return;
      tiles.forEach((tile) => {
        gsap.killTweensOf(tile);
        const image = tile.querySelector<HTMLElement>(".react-bits-image-trail__inner");
        if (image) gsap.killTweensOf(image);
        gsap.set(tile, { opacity: 0 });
      });
    };
    reduced.addEventListener("change", onMotionChange);

    return () => {
      destroyed = true;
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onMotionChange);
      tiles.forEach((tile) => {
        gsap.killTweensOf(tile);
        const image = tile.querySelector<HTMLElement>(".react-bits-image-trail__inner");
        if (image) gsap.killTweensOf(image);
      });
    };
  }, [items, lifetime, rotation, size, threshold, tilt]);

  return <div className="react-bits-image-trail" ref={rootRef} aria-hidden="true" inert>
    {items.map((src, index) => <span className="react-bits-image-trail__tile" data-trail-image key={`${src}-${index}`}><span className="react-bits-image-trail__inner" style={{ backgroundImage: `url("${src.replaceAll('"', '%22')}")` }} /></span>)}
  </div>;
}
