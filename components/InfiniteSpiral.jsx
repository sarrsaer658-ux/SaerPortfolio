"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import "./InfiniteSpiral.css";

// Adapted from React Bits Infinite Spiral: https://reactbits.dev/components/infinite-spiral
const EMPTY_ITEMS = [];
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const modulo = (value, divisor) => ((value % divisor) + divisor) % divisor;
const smoothstep = (min, max, value) => {
  const x = clamp((value - min) / (max - min || 1), 0, 1);
  return x * x * (3 - 2 * x);
};

export default function InfiniteSpiral({
  items = EMPTY_ITEMS,
  speed = 0.55,
  direction = "up",
  animationMode = "auto",
  radius = 170,
  cardWidth = 100,
  cardHeight = 100,
  verticalSpacing = 60,
  perspective = 1000,
  cardsPerTurn = 7,
  rotation = 0,
  cardTilt = 0,
  cardRadius = 10,
  centerScale = 1.2,
  edgeFade = 0.3,
  edgeBlur = 6,
  pauseOnHover = true,
  className = "",
  ariaLabel = "Infinite spiral of tools",
}) {
  const rootRef = useRef(null);
  const cardRefs = useRef([]);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const autoSpeedRef = useRef(0);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const draggingRef = useRef(false);
  const lastPointerYRef = useRef(0);
  const scheduleFrameRef = useRef(() => {});

  const normalizedItems = useMemo(
    () => items.map((item, index) => ({
      ...item,
      id: item.id ?? `${item.category ?? "tool"}-${item.name ?? index}`,
      label: item.label ?? [item.name, item.category].filter(Boolean).join(" — "),
    })),
    [items]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || normalizedItems.length === 0) return undefined;

    focusedRef.current = false;
    let frameId = 0;
    let visible = false;
    let bounds = root.getBoundingClientRect();
    let previousTime = performance.now();
    let lastScrollY = window.scrollY;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const cancelFrame = () => {
      if (!frameId) return;
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const render = (time) => {
      frameId = 0;
      if (!visible || document.hidden) return;

      const delta = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;
      const autoEnabled = animationMode === "auto" || animationMode === "all";
      const shouldAutoAdvance = autoEnabled
        && !reducedMotion.matches
        && !(pauseOnHover && hoveredRef.current)
        && !focusedRef.current
        && !draggingRef.current
        && speed !== 0;
      const desiredAutoSpeed = shouldAutoAdvance ? speed * (direction === "down" ? -1 : 1) : 0;
      autoSpeedRef.current += (desiredAutoSpeed - autoSpeedRef.current) * (1 - Math.exp(-delta * 7));
      targetProgressRef.current += autoSpeedRef.current * delta;

      const followBlend = 1 - Math.exp(-delta * (draggingRef.current ? 22 : 11));
      progressRef.current += (targetProgressRef.current - progressRef.current) * followBlend;

      const count = normalizedItems.length;
      const half = count / 2;
      const width = Math.max(bounds.width, 1);
      const height = Math.max(bounds.height, 1);
      const fit = Math.min(1, width / (cardWidth * 2.8), height / (cardHeight * 2.35));
      const responsiveRadius = Math.min(radius, Math.max(72, width * 0.3)) * fit;
      const fadeStart = clamp(1 - edgeFade, 0, 0.98);
      const turnSize = Math.max(cardsPerTurn, 1);

      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const offset = modulo(index - progressRef.current + half, count) - half;
        const edge = Math.min(Math.abs(offset) / Math.max(half, 1), 1);
        const opacity = 1 - smoothstep(fadeStart, 1, edge);
        const focus = 1 - Math.min(Math.abs(offset) / Math.max(turnSize * 0.65, 1), 1);
        const scale = (1 + (centerScale - 1) * focus) * fit;
        const angle = offset * (360 / turnSize) + rotation;
        const angleRadians = (angle * Math.PI) / 180;
        const x = Math.sin(angleRadians) * responsiveRadius;
        const z = Math.cos(angleRadians) * responsiveRadius;
        const depthScale = clamp(perspective / Math.max(perspective - z, 1), 0.72, 1.45);
        const visualScale = scale * depthScale;
        const depth = (z / Math.max(responsiveRadius, 1) + 1) / 2;
        const blur = edgeBlur * smoothstep(0.35, 1, edge);
        card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${offset * verticalSpacing * fit}px, 0) rotateZ(${cardTilt}deg) scale(${visualScale})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : "none";
        card.style.zIndex = String(Math.round(depth * 100000) + index);
        card.style.pointerEvents = opacity > 0.25 ? "auto" : "none";
      });

      const settling = Math.abs(autoSpeedRef.current) > 0.0001
        || Math.abs(targetProgressRef.current - progressRef.current) > 0.0001;
      if (shouldAutoAdvance || settling) scheduleFrameRef.current();
    };

    const scheduleFrame = () => {
      if (visible && !document.hidden && !frameId) {
        previousTime = performance.now();
        frameId = requestAnimationFrame(render);
      }
    };
    scheduleFrameRef.current = scheduleFrame;

    const handleScroll = () => {
      const nextScrollY = window.scrollY;
      const scrollDelta = nextScrollY - lastScrollY;
      lastScrollY = nextScrollY;
      if ((animationMode !== "scroll" && animationMode !== "all") || !visible || scrollDelta === 0) return;
      targetProgressRef.current += clamp(
        (scrollDelta * Math.max(speed, 0) / 0.55) / Math.max(verticalSpacing * 2, 1),
        -1.5,
        1.5
      );
      scheduleFrame();
    };

    const handleVisibility = () => {
      if (document.hidden) cancelFrame();
      else scheduleFrame();
    };

    const resizeObserver = typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(() => {
        bounds = root.getBoundingClientRect();
        scheduleFrame();
      });
    resizeObserver?.observe(root);

    const intersectionObserver = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) scheduleFrame();
        else cancelFrame();
      }, { threshold: 0.02 });
    if (intersectionObserver) intersectionObserver.observe(root);
    else {
      visible = true;
      scheduleFrame();
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", scheduleFrame);
    else reducedMotion.addListener(scheduleFrame);

    return () => {
      cancelFrame();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (reducedMotion.removeEventListener) reducedMotion.removeEventListener("change", scheduleFrame);
      else reducedMotion.removeListener(scheduleFrame);
      scheduleFrameRef.current = () => {};
    };
  }, [
    normalizedItems,
    speed,
    direction,
    animationMode,
    radius,
    perspective,
    cardWidth,
    cardHeight,
    verticalSpacing,
    cardsPerTurn,
    rotation,
    cardTilt,
    centerScale,
    edgeFade,
    edgeBlur,
    pauseOnHover,
  ]);

  const dragEnabled = animationMode === "drag" || animationMode === "all";
  const rootStyle = {
    perspective: `${perspective}px`,
    "--infinite-spiral-card-width": `${cardWidth}px`,
    "--infinite-spiral-card-height": `${cardHeight}px`,
    "--infinite-spiral-card-radius": `${cardRadius}px`,
    cursor: dragEnabled ? "grab" : "default",
    touchAction: dragEnabled ? "pan-x" : "auto",
    userSelect: dragEnabled ? "none" : "auto",
  };

  const stopDragging = (event) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.style.cursor = dragEnabled ? "grab" : "default";
    scheduleFrameRef.current();
  };

  return (
    <div
      ref={rootRef}
      className={`infinite-spiral ${className}`.trim()}
      style={rootStyle}
      role="region"
      aria-label={ariaLabel}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        scheduleFrameRef.current();
      }}
      onPointerDown={(event) => {
        if (!dragEnabled || event.button !== 0) return;
        draggingRef.current = true;
        lastPointerYRef.current = event.clientY;
        targetProgressRef.current = progressRef.current;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.style.cursor = "grabbing";
      }}
      onPointerMove={(event) => {
        if (!draggingRef.current) return;
        const pointerDelta = event.clientY - lastPointerYRef.current;
        lastPointerYRef.current = event.clientY;
        targetProgressRef.current -= pointerDelta / Math.max(verticalSpacing, 1);
        scheduleFrameRef.current();
      }}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onLostPointerCapture={stopDragging}
    >
      <div className="infinite-spiral__stage" role="list" aria-label={ariaLabel}>
        {normalizedItems.map((item, index) => (
          <div
            key={item.id}
            ref={(node) => {
              cardRefs.current[index] = node;
            }}
            className="infinite-spiral__item"
            style={{ width: cardWidth, height: cardHeight, borderRadius: cardRadius }}
            role="listitem"
            tabIndex={0}
            aria-label={item.label}
            onFocus={() => {
              focusedRef.current = true;
              targetProgressRef.current = index;
              scheduleFrameRef.current();
            }}
            onBlur={() => {
              focusedRef.current = false;
              scheduleFrameRef.current();
            }}
            onKeyDown={(event) => {
              const nextIndex = event.key === "ArrowDown" || event.key === "ArrowRight"
                ? (index + 1) % normalizedItems.length
                : event.key === "ArrowUp" || event.key === "ArrowLeft"
                  ? (index - 1 + normalizedItems.length) % normalizedItems.length
                  : null;
              if (nextIndex === null) return;
              event.preventDefault();
              cardRefs.current[nextIndex]?.focus();
            }}
          >
            <span className="infinite-spiral__logo" aria-hidden="true">
              {item.logoSrc
                ? <Image src={item.logoSrc} alt="" width={42} height={42} unoptimized />
                : <span className="infinite-spiral__wordmark">{item.logoText ?? item.name}</span>}
            </span>
            <span className="infinite-spiral__name">{item.name}</span>
            <span className="infinite-spiral__category">{item.category}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
