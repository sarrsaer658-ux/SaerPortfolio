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
};

type CardSwapProps = {
  items: CardSwapItem[];
  locale: "fr" | "en";
  onCardClick: (item: CardSwapItem) => void;
};

const VISIBLE_CARDS = 4;
const CARD_DISTANCE = 72;
const VERTICAL_DISTANCE = 34;
const DEPTH_DISTANCE = 88;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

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
        x: position * CARD_DISTANCE * spread,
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
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      stopAutoplay();
      tweenRef.current.forEach((tween) => tween.kill());
      document.removeEventListener("visibilitychange", onVisibilityChange);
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

  const openProject = (item: CardSwapItem) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const current = orderRef.current;
    if (current[0] !== item.id) {
      commitOrder([item.id, ...current.filter((id) => id !== item.id)]);
    }
    onCardClick(item);
  };

  return (
    <div
      ref={rootRef}
      className="card-swap"
      role="region"
      aria-roledescription="carousel"
      aria-label={locale === "fr" ? "Projets en cartes 3D" : "Projects in 3D cards"}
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
              aria-label={`${item.title}. ${item.category}`}
              style={{ "--card-swap-shade": `${Math.min(0.26, position * 0.075)}` } as CSSProperties}
              onClick={() => openProject(item)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openProject(item);
                }
              }}
            >
              <header className="card-swap__header">
                <span>{item.category}</span>
                <span>{String(index + 1).padStart(2, "0")} <i>/</i> {String(count).padStart(2, "0")}</span>
              </header>
              <div className="card-swap__media">
                {item.image ? (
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
                <span className="card-swap__view">{locale === "fr" ? "VOIR LE PROJET" : "VIEW PROJECT"} <span aria-hidden="true">↗</span></span>
              </footer>
              <span className="card-swap__shade" aria-hidden="true" />
            </article>
          );
        })}
      </div>
      {count > 1 && (
        <div className="card-swap__controls">
          <button type="button" aria-label={locale === "fr" ? "Projet précédent" : "Previous project"} onClick={() => rotateDeck(-1)}>←</button>
          <span>{String(items.findIndex((item) => item.id === order[0]) + 1).padStart(2, "0")} <i>/</i> {String(count).padStart(2, "0")}</span>
          <button type="button" aria-label={locale === "fr" ? "Projet suivant" : "Next project"} onClick={() => rotateDeck(1)}>→</button>
        </div>
      )}
    </div>
  );
}
