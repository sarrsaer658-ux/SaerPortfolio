"use client";

import { gsap } from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./depth-carousel.css";

export type DepthCarouselItem = {
  image?: string;
  alt?: string;
  label?: string;
};

type CarouselConfig = {
  count: number;
  depth: number;
  spread: number;
  tilt: number;
  tiltDirection: "left" | "right";
  visibleCards: number;
  falloff: number;
  blur: number;
  duration: number;
  ease: string;
  loop: boolean;
  cardWidth: number;
  autoplayDelay: number;
  paused: boolean;
};

type DragState = {
  x: number;
  startPosition: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  moved: boolean;
  pointerId: number;
};

type DepthCarouselProps = {
  items: Array<string | DepthCarouselItem>;
  cardWidth?: number;
  cardHeight?: number;
  radius?: number;
  tint?: string;
  depth?: number;
  spread?: number;
  tilt?: number;
  tiltDirection?: "left" | "right";
  perspective?: number;
  visibleCards?: number;
  falloff?: number;
  blur?: number;
  duration?: number;
  ease?: string;
  autoplay?: boolean;
  autoplayDelay?: number;
  paused?: boolean;
  loop?: boolean;
  showControls?: boolean;
  showIndicators?: boolean;
  ariaLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  indicatorsLabel?: string;
  emptyLabel?: string;
  getSlideLabel?: (index: number, count: number) => string;
  getIndicatorLabel?: (index: number, count: number) => string;
  onChange?: (index: number, item: DepthCarouselItem) => void;
  onItemClick?: (index: number, item: DepthCarouselItem) => void;
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const normalizeItem = (item: string | DepthCarouselItem): DepthCarouselItem => typeof item === "string" ? { image: item } : item;

export default function DepthCarousel({
  items,
  cardWidth = 300,
  cardHeight = 380,
  radius = 18,
  tint = "#05060a",
  depth = 220,
  spread = 90,
  tilt = 22,
  tiltDirection = "right",
  perspective = 1400,
  visibleCards = 4,
  falloff = 0.2,
  blur = 6,
  duration = 700,
  ease = "power3.out",
  autoplay = false,
  autoplayDelay = 3200,
  paused = false,
  loop = true,
  showControls = true,
  showIndicators = true,
  ariaLabel = "Depth carousel",
  previousLabel = "Previous slide",
  nextLabel = "Next slide",
  indicatorsLabel = "Slides",
  emptyLabel = "No creations to show",
  getSlideLabel = (index, count) => `Slide ${index + 1} of ${count}`,
  getIndicatorLabel = (index, count) => `Go to slide ${index + 1} of ${count}`,
  onChange,
  onItemClick,
  className = "",
}: DepthCarouselProps) {
  const data = useMemo(() => items.map(normalizeItem), [items]);
  const count = data.length;
  const config = useMemo<CarouselConfig>(() => ({
    count,
    depth,
    spread,
    tilt,
    tiltDirection,
    visibleCards,
    falloff,
    blur,
    duration,
    ease,
    loop,
    cardWidth,
    autoplayDelay,
    paused,
  }), [autoplayDelay, blur, cardWidth, count, depth, duration, ease, falloff, loop, paused, spread, tilt, tiltDirection, visibleCards]);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const overlayRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const positionRef = useRef(0);
  const focusRef = useRef(0);
  const scaleRef = useRef(1);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const wheelTimerRef = useRef<number | null>(null);
  const autoplayTimerRef = useRef<number | null>(null);
  const focusResetTimerRef = useRef<number | null>(null);
  const clickResetTimerRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const onChangeRef = useRef(onChange);
  const onItemClickRef = useRef(onItemClick);
  const configRef = useRef<CarouselConfig>(config);
  const [active, setActive] = useState(0);

  useEffect(() => {
    configRef.current = config;
    onChangeRef.current = onChange;
    onItemClickRef.current = onItemClick;
  }, [config, onChange, onItemClick]);

  const layout = useCallback((position: number) => {
    const config = configRef.current;
    const { count: total } = config;
    if (!total) return;
    const direction = config.tiltDirection === "left" ? -1 : 1;
    const scale = scaleRef.current;

    for (let index = 0; index < total; index += 1) {
      const card = cardRefs.current[index];
      if (!card) continue;

      let distance = index - position;
      if (config.loop && total > 1) {
        distance = ((distance % total) + total) % total;
        if (distance > total / 2) distance -= total;
      }

      const behind = Math.max(0, distance);
      const absoluteDistance = Math.abs(distance);
      const shown = absoluteDistance <= config.visibleCards + 0.5;
      const translateZ = -config.depth * distance;
      const translateX = direction * config.spread * distance;
      const rotateY = direction * config.tilt * clamp(distance, 0, 1);
      let opacity = distance < 0 ? Math.max(0, 1 + distance) : 1;
      if (!shown) opacity = 0;

      const brightness = Math.max(0.15, 1 - behind * config.falloff);
      const blurAmount = config.blur > 0
        ? Math.min(config.blur, (behind / Math.max(1, config.visibleCards)) * config.blur)
        : 0;
      card.style.transform = `translate(-50%, -50%) scale(${scale}) translateX(${translateX.toFixed(2)}px) translateZ(${translateZ.toFixed(2)}px) rotateY(${rotateY.toFixed(3)}deg)`;
      card.style.opacity = opacity.toFixed(3);
      card.style.filter = `brightness(${brightness.toFixed(3)}) blur(${blurAmount.toFixed(2)}px)`;
      card.style.zIndex = String(Math.round(2000 - distance * 20));
      card.style.pointerEvents = shown && opacity > 0.05 ? "auto" : "none";

      const overlay = overlayRefs.current[index];
      if (overlay) overlay.style.opacity = clamp(behind * config.falloff * 1.25, 0, 0.86).toFixed(3);
    }
  }, []);

  const notify = useCallback((index: number) => {
    setActive(index);
    onChangeRef.current?.(index, data[index]);
  }, [data]);

  const tweenTo = useCallback((target: number, animate: boolean) => {
    tweenRef.current?.kill();
    const config = configRef.current;
    const proxy = { position: positionRef.current };
    tweenRef.current = gsap.to(proxy, {
      position: target,
      duration: animate && !reducedMotionRef.current ? config.duration / 1000 : 0,
      ease: config.ease,
      overwrite: true,
      onUpdate: () => {
        positionRef.current = proxy.position;
        layout(proxy.position);
      },
      onComplete: () => {
        const total = configRef.current.count;
        if (total > 0 && configRef.current.loop) {
          positionRef.current = ((positionRef.current % total) + total) % total;
        }
        layout(positionRef.current);
      },
    });
  }, [layout]);

  const setFocus = useCallback((rawIndex: number, animate = true) => {
    const config = configRef.current;
    const total = config.count;
    if (!total) return;
    const index = config.loop
      ? ((rawIndex % total) + total) % total
      : clamp(rawIndex, 0, total - 1);
    let delta = index - positionRef.current;
    if (config.loop && total > 1) {
      delta = ((delta % total) + total) % total;
      if (delta > total / 2) delta -= total;
    }
    tweenTo(positionRef.current + delta, animate);
    if (index !== focusRef.current) {
      focusRef.current = index;
      notify(index);
    }
  }, [notify, tweenTo]);

  const navigateBy = useCallback((step: number) => setFocus(focusRef.current + step), [setFocus]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const resize = () => {
      const width = root.clientWidth;
      const config = configRef.current;
      const needed = config.cardWidth + Math.abs(config.spread) * 2 + 120;
      scaleRef.current = clamp(width / needed, 0.4, 1);
      layout(positionRef.current);
    };
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", resize);
      resize();
      return () => window.removeEventListener("resize", resize);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();
    return () => observer.disconnect();
  }, [layout]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const clearAutoplay = () => {
      if (autoplayTimerRef.current !== null) window.clearInterval(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    };
    const startAutoplay = () => {
      clearAutoplay();
      if (!autoplay || paused || count < 2 || reducedMotionRef.current || document.hidden) return;
      autoplayTimerRef.current = window.setInterval(
        () => navigateBy(1),
        Math.max(autoplayDelay, 600),
      );
    };
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => {
      reducedMotionRef.current = motionPreference.matches;
      if (reducedMotionRef.current) {
        clearAutoplay();
        tweenRef.current?.kill();
        positionRef.current = focusRef.current;
        layout(positionRef.current);
      } else {
        startAutoplay();
      }
    };
    const onPointerEnter = () => clearAutoplay();
    const onPointerLeave = () => startAutoplay();
    const onFocusIn = () => clearAutoplay();
    const onFocusOut = () => {
      if (focusResetTimerRef.current !== null) window.clearTimeout(focusResetTimerRef.current);
      focusResetTimerRef.current = window.setTimeout(() => {
        focusResetTimerRef.current = null;
        if (!root.contains(document.activeElement)) startAutoplay();
      }, 0);
    };
    const onVisibilityChange = () => document.hidden ? clearAutoplay() : startAutoplay();

    root.addEventListener("pointerenter", onPointerEnter);
    root.addEventListener("pointerleave", onPointerLeave);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionPreference.addEventListener("change", updateMotionPreference);
    updateMotionPreference();

    return () => {
      clearAutoplay();
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionPreference.removeEventListener("change", updateMotionPreference);
      if (focusResetTimerRef.current !== null) window.clearTimeout(focusResetTimerRef.current);
    };
  }, [autoplay, autoplayDelay, count, layout, navigateBy, paused]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onWheel = (event: WheelEvent) => {
      const config = configRef.current;
      if (config.count < 2 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      tweenRef.current?.kill();
      const step = clamp(event.deltaX / (config.cardWidth * 0.9), -0.6, 0.6);
      positionRef.current += step;
      layout(positionRef.current);
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(() => {
        wheelTimerRef.current = null;
        setFocus(Math.round(positionRef.current), true);
      }, 130);
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [layout, setFocus]);

  useEffect(() => () => {
    tweenRef.current?.kill();
    if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    if (autoplayTimerRef.current !== null) window.clearInterval(autoplayTimerRef.current);
    if (focusResetTimerRef.current !== null) window.clearTimeout(focusResetTimerRef.current);
    if (clickResetTimerRef.current !== null) window.clearTimeout(clickResetTimerRef.current);
  }, []);

  const onPointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (configRef.current.count < 2) return;
    if (clickResetTimerRef.current !== null) window.clearTimeout(clickResetTimerRef.current);
    clickResetTimerRef.current = null;
    suppressClickRef.current = false;
    tweenRef.current?.kill();
    dragRef.current = {
      x: event.clientX,
      startPosition: positionRef.current,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
      pointerId: event.pointerId,
    };
  }, []);

  const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const config = configRef.current;
    const stepPixels = Math.max(config.cardWidth * 0.55 * scaleRef.current, 40);
    const deltaX = event.clientX - drag.x;
    if (!drag.moved && Math.abs(deltaX) > 4) {
      drag.moved = true;
      rootRef.current?.setPointerCapture(drag.pointerId);
    }
    if (!drag.moved) return;
    suppressClickRef.current = true;
    const now = performance.now();
    const elapsed = Math.max(now - drag.lastTime, 1);
    drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    positionRef.current = drag.startPosition - deltaX / stepPixels;
    layout(positionRef.current);
  }, [layout]);

  const onPointerEnd = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.moved) return;
    const config = configRef.current;
    const stepPixels = Math.max(config.cardWidth * 0.55 * scaleRef.current, 40);
    const projected = positionRef.current - (drag.velocity * 180) / stepPixels;
    setFocus(Math.round(projected), true);
    clickResetTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      clickResetTimerRef.current = null;
    }, 150);
  }, [setFocus]);

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateBy(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      navigateBy(1);
    }
  }, [navigateBy]);

  const onCardClick = useCallback((index: number) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      if (clickResetTimerRef.current !== null) window.clearTimeout(clickResetTimerRef.current);
      clickResetTimerRef.current = null;
      return;
    }
    setFocus(index, true);
    onItemClickRef.current?.(index, data[index]);
  }, [data, setFocus]);

  return (
    <div
      ref={rootRef}
      className={`depth-carousel ${className}`.trim()}
      style={{ perspective: `${perspective}px` }}
      role="group"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      {count ? (
        <div className="depth-carousel__stage">
          {data.map((item, index) => (
            <div
              key={`${item.image ?? item.label ?? "slide"}-${index}`}
              className="depth-carousel__card"
              ref={(element) => { cardRefs.current[index] = element; }}
              style={{ width: cardWidth, height: cardHeight, borderRadius: radius }}
              role="group"
              aria-roledescription="slide"
              aria-label={getSlideLabel(index, count)}
              aria-hidden={active !== index}
              onClick={() => onCardClick(index)}
            >
              {item.label ? (
                <div className="tools-gridmotion-card">
                  <span className="tools-gridmotion-card-art">
                    {item.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="tools-gridmotion-card-logo" src={item.image} alt="" draggable={false} loading="lazy" decoding="async" />
                    )}
                    <span className="tools-gridmotion-card-name">{item.label}</span>
                  </span>
                </div>
              ) : item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="depth-carousel__img" src={item.image} alt={item.alt ?? ""} draggable={false} loading="lazy" decoding="async" />
              ) : null}
              <span className="depth-carousel__tint" ref={(element) => { overlayRefs.current[index] = element; }} style={{ background: tint }} />
            </div>
          ))}
        </div>
      ) : (
        <p className="depth-carousel__empty">{emptyLabel}</p>
      )}

      {showControls && count > 1 && (
        <>
          <button type="button" className="depth-carousel__arrow depth-carousel__arrow--prev" aria-label={previousLabel} disabled={!loop && active === 0} onClick={() => navigateBy(-1)}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="depth-carousel__arrow depth-carousel__arrow--next" aria-label={nextLabel} disabled={!loop && active === count - 1} onClick={() => navigateBy(1)}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </>
      )}

      {showIndicators && count > 1 && (
        <div className="depth-carousel__dots" role="group" aria-label={indicatorsLabel}>
          {data.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`depth-carousel__dot${active === index ? " is-active" : ""}`}
              aria-label={getIndicatorLabel(index, count)}
              aria-pressed={active === index}
              onClick={() => setFocus(index, true)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
