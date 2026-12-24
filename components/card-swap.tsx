"use client";

import { gsap } from "gsap";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./card-swap.css";

export type CardSwapItem = {
  id: string;
  title: string;
  category: string;
  description: string;
  image?: string;
  video?: string;
  icon?: string;
  visual?: string;
  visualRows?: string[];
};

type CardSwapProps = {
  items: CardSwapItem[];
  locale: "fr" | "en";
  onCardClick?: (item: CardSwapItem) => void;
};

const VISIBLE_CARDS = 4;
const CARD_DISTANCE = 72;
const VERTICAL_DISTANCE = 34;
const DEPTH_DISTANCE = 88;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const TOOL_ICON_PATHS: Record<string, string> = {
  explorer: "M3 7.5h7l2 2H21v10H3z M3 7.5V5h7l2 2",
  search: "M10.8 18.6a7.8 7.8 0 1 1 0-15.6 7.8 7.8 0 0 1 0 15.6Z M16.5 16.5 21 21",
  git: "M7 4v13 M7 9h8a3 3 0 0 0 3-3V4 M7 13h8a3 3 0 0 1 3 3v4 M7 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM18 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM18 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z",
  terminal: "m5 7 5 5-5 5 M13 17h6",
  debug: "M12 8v8 M8 10h8 M8 14h8 M9 5l1.5 3 M15 5l-1.5 3 M6 9 4 7 M18 9l2-2 M6 15l-2 2 M18 15l2 2 M12 4v4 M12 8a6 6 0 0 0-6 6v2a6 6 0 0 0 12 0v-2a6 6 0 0 0-6-6Z",
  extensions: "M8 3H5a2 2 0 0 0-2 2v3h3a2 2 0 1 1 0 4H3v4a2 2 0 0 0 2 2h3v-3a2 2 0 1 1 4 0v3h3a2 2 0 0 0 2-2v-3h3a2 2 0 1 0 0-4h-3V5a2 2 0 0 0-2-2h-3v3a2 2 0 1 1-4 0z",
  intellisense: "m8 5 4-3 4 3 M8 19l4 3 4-3 M5 9v6 M19 9v6 M9 12h6",
  projects: "M3 7h7l2 2h9v10H3z M3 7V5h7l2 2 M7 13h10",
  tasks: "M4 5h3v3H4z M10 6.5h10 M4 11h3v3H4z M10 12.5h10 M4 17h3v3H4z M10 18.5h10",
  tests: "M9 3h6 M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3 M8 15h8 M10 17l1.5 1.5L15 15",
  copilot: "M12 3v4 M12 17v4 M3 12h4 M17 12h4 M5.6 5.6l2.8 2.8 M15.6 15.6l2.8 2.8 M18.4 5.6l-2.8 2.8 M8.4 15.6l-2.8 2.8 M12 9l1 2 2 1-2 1-1 2-1-2-2-1 2-1z",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.6 2.8-.2-.1a1.7 1.7 0 0 0-1.9.3l-.1.1h-3.2l-.1-.2a1.7 1.7 0 0 0-1.5-1 1.7 1.7 0 0 0-1.5 1l-.1.2H6.4l-.1-.1a1.7 1.7 0 0 0-1.9-.3l-.2.1-1.6-2.8.1-.1A1.7 1.7 0 0 0 3 15l-.1-.2v-3.2L3 11.5a1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.6-2.8.2.1a1.7 1.7 0 0 0 1.9-.3l.1-.1h3.2l.1.2a1.7 1.7 0 0 0 3 0l.1-.2h3.2l.1.1a1.7 1.7 0 0 0 1.9.3l.2-.1 1.6 2.8-.1.1a1.7 1.7 0 0 0-.3 1.9l.1.1v3.2z",
};

export default function CardSwap({ items, locale, onCardClick }: CardSwapProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [order, setOrder] = useState(() => items.map((item) => item.id));
  const orderRef = useRef(order);
  const timerRef = useRef<number | null>(null);
  const tweenRef = useRef<gsap.core.Tween[]>([]);
  const dragRef = useRef<{ id: string; pointerId: number; x: number; y: number; lastX: number; lastY: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);
  const count = items.length;

  const positionCards = useCallback((nextOrder: string[], animate: boolean, hovered = false) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cardDistance = Math.min(CARD_DISTANCE, (rootRef.current?.clientWidth ?? window.innerWidth) * 0.09);
    tweenRef.current.forEach((tween) => tween.kill());
    tweenRef.current = [];

    nextOrder.forEach((id, position) => {
      const itemIndex = items.findIndex((item) => item.id === id);
      const card = cardRefs.current[itemIndex];
      if (!card) return;
      const visible = position < VISIBLE_CARDS;
      const spread = hovered ? 1.16 : 1;
      const perspectiveScale = 900 / (900 + position * DEPTH_DISTANCE);
      const vars = {
        xPercent: -50,
        yPercent: -50,
        x: position * cardDistance * spread,
        y: -position * VERTICAL_DISTANCE * spread,
        z: -position * DEPTH_DISTANCE,
        rotationY: clamp(-position * 2.4, -10, 0),
        rotationZ: position * -0.5,
        scale: perspectiveScale,
        opacity: visible ? 1 : 0,
        visibility: visible ? "visible" as const : "hidden" as const,
        zIndex: count - position,
        filter: `brightness(${1 - position * 0.1})`,
        force3D: true as const,
        duration: animate && !reducedMotion ? 0.72 : 0,
        ease: "back.out(1.12)",
      };
      if (animate && !reducedMotion) {
        tweenRef.current.push(gsap.to(card, vars));
      } else {
        gsap.set(card, vars);
      }
    });
  }, [count, items]);

  const commitOrder = useCallback((nextOrder: string[], animate = true, hovered = false) => {
    orderRef.current = nextOrder;
    setOrder(nextOrder);
    positionCards(nextOrder, animate, hovered);
  }, [positionCards]);

  const rotateDeck = useCallback((direction: -1 | 1) => {
    if (count < 2) return;
    const current = orderRef.current;
    const next = direction > 0
      ? [...current.slice(1), current[0]]
      : [current[current.length - 1], ...current.slice(0, -1)];
    commitOrder(next);
  }, [commitOrder, count]);

  const startAutoplay = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    if (count < 2 || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timerRef.current = window.setInterval(() => rotateDeck(1), 4200);
  }, [count, rotateDeck]);

  const stopAutoplay = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    positionCards(orderRef.current, false);
    startAutoplay();
    const onVisibilityChange = () => document.hidden ? stopAutoplay() : startAutoplay();
    const onResize = () => positionCards(orderRef.current, false);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", onResize);
    return () => {
      stopAutoplay();
      tweenRef.current.forEach((tween) => tween.kill());
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);
    };
  }, [positionCards, startAutoplay, stopAutoplay]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>(".card-swap__card") : null;
    if (!target || target.dataset.cardId !== orderRef.current[0] || event.button !== 0) return;
    stopAutoplay();
    target.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: target.dataset.cardId,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const card = cardRefs.current[items.findIndex((item) => item.id === drag.id)];
    if (!card) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    gsap.set(card, {
      x: dx,
      y: dy,
      z: 24,
      rotationZ: clamp(dx * 0.035, -10, 10),
      rotationY: clamp(dx * -0.025, -12, 12),
      scale: 1.025,
    });
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const card = cardRefs.current[items.findIndex((item) => item.id === drag.id)];
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (card && drag.moved && Math.hypot(dx, dy) > 85) {
      suppressClickRef.current = true;
      const current = orderRef.current;
      commitOrder([...current.slice(1), current[0]]);
    } else {
      positionCards(orderRef.current, true);
    }
    startAutoplay();
  };

  const selectCard = (item: CardSwapItem) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const current = orderRef.current;
    if (current[0] !== item.id) {
      commitOrder([item.id, ...current.filter((id) => id !== item.id)]);
    }
    onCardClick?.(item);
  };

  return (
    <div
      ref={rootRef}
      className="card-swap"
      role="region"
      aria-roledescription="carousel"
      aria-label={locale === "fr" ? "Outils en cartes 3D" : "Tools in 3D cards"}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerEnter={() => {
        stopAutoplay();
        positionCards(orderRef.current, true, true);
      }}
      onPointerLeave={() => {
        positionCards(orderRef.current, true);
        startAutoplay();
      }}
      onFocus={() => stopAutoplay()}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) startAutoplay();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowDown") rotateDeck(1);
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") rotateDeck(-1);
      }}
    >
      <div className="card-swap__stage">
        {items.map((item, index) => {
          const position = order.indexOf(item.id);
          const isVisible = position >= 0 && position < VISIBLE_CARDS;
          return (
            <article
              key={item.id}
              ref={(element) => { cardRefs.current[index] = element; }}
              className={`card-swap__card${position === 0 ? " is-active" : ""}`}
              data-card-id={item.id}
              role="button"
              tabIndex={isVisible ? 0 : -1}
              aria-hidden={!isVisible}
              aria-label={`${item.title}. ${item.category}${item.description ? `. ${item.description}` : ""}`}
              style={{ "--card-swap-shade": `${Math.min(0.26, position * 0.075)}` } as CSSProperties}
              onClick={() => selectCard(item)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  selectCard(item);
                }
              }}
            >
              <header className="card-swap__header">
                <span className="card-swap__context">
                  {item.visual && (
                    <span className="card-swap__tool-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d={TOOL_ICON_PATHS[item.icon ?? ""] ?? TOOL_ICON_PATHS.copilot} />
                      </svg>
                    </span>
                  )}
                  {item.category}
                </span>
                <span>{String(index + 1).padStart(2, "0")} <i>/</i> {String(count).padStart(2, "0")}</span>
              </header>
              <div className="card-swap__media">
                {item.visual ? (
                  <div className={`card-swap__editor card-swap__editor--${item.visual}`} aria-hidden="true">
                    <div className="card-swap__editor-titlebar">
                      <span className="card-swap__editor-dots"><i /><i /><i /></span>
                      <span>{item.title}</span>
                      <span className="card-swap__editor-mark">VS CODE</span>
                    </div>
                    <div className="card-swap__editor-content">
                      <div className="card-swap__editor-rail"><i /><i /><i /><i /></div>
                      <div className="card-swap__editor-panel">
                        <div className="card-swap__editor-tabs"><span>{item.visualRows?.[0] ?? item.title}</span><span>×</span></div>
                        <div className="card-swap__editor-rows">
                          {(item.visualRows ?? [item.title]).map((row, rowIndex) => (
                            <div className="card-swap__editor-row" key={`${row}-${rowIndex}`}>
                              <span>{String(rowIndex + 1).padStart(2, "0")}</span>
                              <i className={`is-tone-${rowIndex % 3}`} />
                              <b>{row}</b>
                            </div>
                          ))}
                          <div className="card-swap__editor-cursor" />
                        </div>
                        <div className="card-swap__editor-status"><span>main*</span><span>{item.visualRows?.[1] ?? "Ready"}</span></div>
                      </div>
                    </div>
                  </div>
                ) : item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt="" draggable={false} loading="lazy" decoding="async" />
                ) : item.video ? (
                  <video src={item.video} muted playsInline loop autoPlay preload="metadata" aria-hidden="true" />
                ) : (
                  <div className="card-swap__placeholder" aria-hidden="true">
                    <span>{item.title}</span>
                  </div>
                )}
              </div>
              <footer className="card-swap__footer">
                <h3>{item.title}</h3>
                {item.description && <p>{item.description}</p>}
                <span className="card-swap__view">{locale === "fr" ? "DÉCOUVRIR L’OUTIL" : "EXPLORE TOOL"} <span aria-hidden="true">↗</span></span>
              </footer>
              <span className="card-swap__shade" aria-hidden="true" />
            </article>
          );
        })}
      </div>
      {count > 1 && (
        <div className="card-swap__controls">
          <button type="button" aria-label={locale === "fr" ? "Outil précédent" : "Previous tool"} onClick={() => rotateDeck(-1)}>←</button>
          <span>{String(items.findIndex((item) => item.id === order[0]) + 1).padStart(2, "0")} <i>/</i> {String(count).padStart(2, "0")}</span>
          <button type="button" aria-label={locale === "fr" ? "Outil suivant" : "Next tool"} onClick={() => rotateDeck(1)}>→</button>
        </div>
      )}
    </div>
  );
}
