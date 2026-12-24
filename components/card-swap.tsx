"use client";

import { gsap } from "gsap";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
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
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export default function CardSwap({ items, locale, onCardClick, className = "" }: CardSwapProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const positionRef = useRef(0);
  const activeRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const dragRef = useRef<{ x: number; moved: boolean; pointerId: number } | null>(null);
  const suppressClickRef = useRef(false);
  const [active, setActive] = useState(0);
  const count = items.length;

  const layout = useCallback((position: number, hovered = false) => {
    if (!count) return;
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      let distance = index - position;
      distance = ((distance % count) + count) % count;
      if (distance > count / 2) distance -= count;

      const depth = Math.max(0, distance);
      const spread = hovered ? 1.18 : 1;
      const x = distance * 86 * spread;
      const y = depth * 24 + Math.abs(distance) * 5;
      const z = -depth * 74;
      const rotateZ = distance * -2.2;
      const rotateY = clamp(distance * -7.5, -18, 18);
      const opacity = depth > 3 ? 0 : 1 - depth * 0.12;
      const scale = 1 - depth * 0.055;

      gsap.set(card, {
        x,
        y,
        z,
        rotationZ: rotateZ,
        rotationY: rotateY,
        scale,
        opacity,
        zIndex: 100 - depth * 10,
        filter: `brightness(${1 - depth * 0.055})`,
        force3D: true,
      });
    });
  }, [count]);

  const moveTo = useCallback((index: number, animate = true) => {
    if (!count) return;
    const next = ((index % count) + count) % count;
    tweenRef.current?.kill();
    const proxy = { position: positionRef.current };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    tweenRef.current = gsap.to(proxy, {
      position: next,
      duration: animate && !reduced ? 0.72 : 0,
      ease: "power3.inOut",
      onUpdate: () => {
        positionRef.current = proxy.position;
        layout(proxy.position);
      },
      onComplete: () => {
        positionRef.current = next;
        activeRef.current = next;
        setActive(next);
        layout(next);
      },
    });
  }, [count, layout]);

  const navigate = useCallback((direction: -1 | 1) => {
    moveTo(activeRef.current + direction, true);
  }, [moveTo]);

  const stopAutoplay = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const startAutoplay = useCallback(() => {
    stopAutoplay();
    if (count < 2) return;
    timerRef.current = window.setInterval(() => navigate(1), 4800);
  }, [count, navigate, stopAutoplay]);

  useEffect(() => {
    layout(positionRef.current);
    startAutoplay();
    return () => {
      stopAutoplay();
      tweenRef.current?.kill();
    };
  }, [layout, startAutoplay, stopAutoplay]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    stopAutoplay();
    suppressClickRef.current = false;
    dragRef.current = { x: event.clientX, moved: false, pointerId: event.pointerId };
    rootRef.current?.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = event.clientX - drag.x;
    if (Math.abs(distance) > 6) drag.moved = true;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (rootRef.current?.hasPointerCapture(event.pointerId)) rootRef.current.releasePointerCapture(event.pointerId);
    const distance = event.clientX - drag.x;
    if (drag.moved && Math.abs(distance) > 42) {
      suppressClickRef.current = true;
      navigate(distance < 0 ? 1 : -1);
    }
    startAutoplay();
  };

  return (
    <div
      ref={rootRef}
      className={`card-swap ${className}`.trim()}
      role="group"
      aria-roledescription="carousel"
      aria-label={locale === "fr" ? "Projets en carte 3D" : "3D project cards"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerEnter={() => {
        stopAutoplay();
        layout(positionRef.current, true);
      }}
      onPointerLeave={() => {
        layout(positionRef.current, false);
        startAutoplay();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") navigate(-1);
        if (event.key === "ArrowRight") navigate(1);
      }}
      tabIndex={0}
    >
      <div className="card-swap__stage">
        {items.map((item, index) => (
          <article
            key={item.id}
            ref={(element) => { cardRefs.current[index] = element; }}
            className={`card-swap__card${active === index ? " is-active" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={`${item.title}. ${item.category}`}
            aria-current={active === index ? "true" : undefined}
            onClick={() => {
              if (suppressClickRef.current) {
                suppressClickRef.current = false;
                return;
              }
              if (index !== activeRef.current) {
                moveTo(index, true);
                return;
              }
              onCardClick(item);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (index === activeRef.current) onCardClick(item);
                else moveTo(index, true);
              }
            }}
          >
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="card-swap__image" src={item.image} alt="" draggable={false} loading="lazy" />
            ) : (
              <div className="card-swap__placeholder" aria-hidden="true" />
            )}
            <div className="card-swap__wash" aria-hidden="true" />
            <div className="card-swap__copy">
              <p>{item.category}</p>
              <h3>{item.title}</h3>
              {item.description && <span>{item.description}</span>}
            </div>
            <span className="card-swap__index">{String(index + 1).padStart(2, "0")}</span>
          </article>
        ))}
      </div>

      {count > 1 && (
        <>
          <button type="button" className="card-swap__arrow card-swap__arrow--prev" aria-label={locale === "fr" ? "Projet précédent" : "Previous project"} onClick={() => navigate(-1)}>←</button>
          <button type="button" className="card-swap__arrow card-swap__arrow--next" aria-label={locale === "fr" ? "Projet suivant" : "Next project"} onClick={() => navigate(1)}>→</button>
          <div className="card-swap__progress" aria-label={locale === "fr" ? "Progression du carrousel" : "Carousel progress"}>
            {items.map((item, index) => (
              <button
                type="button"
                key={item.id}
                className={active === index ? "is-active" : ""}
                aria-label={`${locale === "fr" ? "Afficher" : "Show"} ${item.title}`}
                aria-current={active === index ? "true" : undefined}
                onClick={() => moveTo(index, true)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
