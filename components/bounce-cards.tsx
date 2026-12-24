"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import "./bounce-cards.css";

export type BounceCardsItem = string | { src?: string; alt?: string; label?: string };

type BounceCardsProps = {
  images: BounceCardsItem[];
  containerWidth?: number;
  containerHeight?: number;
  cardSize?: number;
  spread?: number;
  rotation?: number;
  arc?: number;
  pushDistance?: number;
  hoverScale?: number;
  bounciness?: number;
  animationDelay?: number;
  animationStagger?: number;
  borderWidth?: number;
  borderColor?: string;
  radius?: number;
  shadow?: boolean;
  enableHover?: boolean;
  onCardClick?: (index: number) => void;
  className?: string;
  style?: CSSProperties;
};

const PATTERN = [1, 0.5, -0.3, -1, 0.2, 0.75, -0.6, 0.35, -0.85, 0.1];

export default function BounceCards({
  images = [],
  containerWidth = 400,
  containerHeight = 400,
  cardSize = 200,
  spread = 85,
  rotation = 10,
  arc = 0,
  pushDistance = 160,
  hoverScale = 1.06,
  bounciness = 0.6,
  animationDelay = 0.5,
  animationStagger = 0.06,
  enableHover = true,
  borderWidth = 5,
  borderColor = "#ffffff",
  radius = 25,
  shadow = true,
  onCardClick,
  className = "",
  style,
}: BounceCardsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const settingsRef = useRef({
    enableHover,
    pushDistance,
    hoverScale,
  });
  const clickRef = useRef(onCardClick);
  const cards = useMemo(
    () => images.map((item) => typeof item === "string" ? { src: item, alt: "", label: "" } : { src: item.src, alt: item.alt ?? "", label: item.label ?? "" }),
    [images],
  );
  const slots = useMemo(() => {
    const middle = (cards.length - 1) / 2;
    const reach = Math.max(1, middle);
    return cards.map((_, index) => ({
      x: (index - middle) * spread,
      y: arc * ((index - middle) / reach) ** 2,
      rotate: rotation * PATTERN[index % PATTERN.length],
    }));
  }, [arc, cards, rotation, spread]);

  useEffect(() => {
    settingsRef.current = { enableHover, pushDistance, hoverScale };
    clickRef.current = onCardClick;
  }, [enableHover, hoverScale, onCardClick, pushDistance]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { hovered: -1, time: 0 };
    const bodies = cards.map((_, index) => ({
      x: slots[index].x,
      y: slots[index].y,
      rotate: slots[index].rotate,
      scale: reduce ? 1 : 0,
      vx: 0,
      vy: 0,
      vr: 0,
      vs: 0,
    }));
    let frame = 0;
    let last = performance.now();
    let alive = true;

    const wake = () => {
      if (frame || !alive) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      frame = 0;
      if (!alive) return;
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      state.time += dt;
      const settings = settingsRef.current;
      let moving = false;

      cards.forEach((_, index) => {
        const element = cardRefs.current[index];
        if (!element) return;
        const body = bodies[index];
        const slot = slots[index];
        const appeared = reduce || state.time >= animationDelay + index * animationStagger;
        let targetX = slot.x;
        let targetY = slot.y;
        let targetRotate = slot.rotate;
        let targetScale = appeared ? 1 : 0;

        if (settings.enableHover && state.hovered >= 0 && appeared) {
          if (index === state.hovered) {
            targetY -= cardSize * 0.04;
            targetRotate = 0;
            targetScale = settings.hoverScale;
          } else {
            targetX += Math.sign(index - state.hovered) * settings.pushDistance;
          }
        }

        const stiffness = 210;
        const damping = 13;
        body.vx += ((targetX - body.x) * stiffness - body.vx * damping) * dt;
        body.vy += ((targetY - body.y) * stiffness - body.vy * damping) * dt;
        body.vr += ((targetRotate - body.rotate) * stiffness - body.vr * damping) * dt;
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        body.rotate += body.vr * dt;

        if (reduce) {
          body.scale = targetScale;
        } else {
          const popStiffness = 170;
          const popDamping = 2 * (1 - 0.85 * bounciness) * Math.sqrt(popStiffness);
          body.vs += ((targetScale - body.scale) * popStiffness - body.vs * popDamping) * dt;
          body.scale += body.vs * dt;
        }

        element.style.transform = `translate(-50%, -50%) translate3d(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px, 0) rotate(${body.rotate.toFixed(3)}deg) scale(${Math.max(0, body.scale).toFixed(4)})`;
        element.style.zIndex = String(index === state.hovered ? cards.length + 1 : index + 1);
        element.toggleAttribute("data-active", index === state.hovered);

        moving ||= Math.abs(body.vx) + Math.abs(body.vy) + Math.abs(body.vr) + Math.abs(targetX - body.x) + Math.abs(targetY - body.y) > 0.02;
      });

      if (moving) frame = requestAnimationFrame(tick);
    };

    const pickCard = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const px = event.clientX - rect.left - rect.width / 2;
      const py = event.clientY - rect.top - rect.height / 2;
      let best = -1;
      let distance = Infinity;
      slots.forEach((slot, index) => {
        const gap = Math.abs(px - slot.x);
        if (gap < distance) {
          distance = gap;
          best = index;
        }
      });
      if (best < 0 || Math.abs(py - slots[best].y) > cardSize / 2 + 12 || distance > cardSize / 2 + 12) return -1;
      return best;
    };

    const onMove = (event: PointerEvent) => {
      const next = pickCard(event);
      if (next !== state.hovered) {
        state.hovered = next;
        wake();
      }
    };
    const onLeave = () => {
      if (state.hovered !== -1) {
        state.hovered = -1;
        wake();
      }
    };
    const onClick = (event: PointerEvent) => {
      const index = pickCard(event);
      if (index >= 0) clickRef.current?.(index);
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("click", onClick);
    wake();
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("click", onClick);
    };
  }, [animationDelay, animationStagger, arc, bounciness, cardSize, cards, pushDistance, rotation, slots, spread]);

  return (
    <div
      ref={rootRef}
      className={`bounce-cards ${className}`.trim()}
      style={{
        width: containerWidth,
        height: containerHeight,
        "--bounce-cards-size": `${cardSize}px`,
        "--bounce-cards-border": `${borderWidth}px`,
        "--bounce-cards-border-color": borderColor,
        "--bounce-cards-radius": `${radius}px`,
        "--bounce-cards-shadow": shadow ? "0 10px 28px -6px rgb(0 0 0 / 32%)" : "none",
        "--bounce-cards-shadow-active": shadow ? "0 22px 44px -10px rgb(0 0 0 / 42%)" : "none",
        ...style,
      } as CSSProperties}
      role={onCardClick ? "group" : undefined}
      aria-label={onCardClick ? "Sélection des créations" : undefined}
    >
      {cards.map((card, index) => (
        <div
          key={`${card.src}-${index}`}
          ref={(element) => { cardRefs.current[index] = element; }}
          className={`bounce-cards__card${onCardClick ? " bounce-cards__card--clickable" : ""}`}
          role={onCardClick ? "button" : undefined}
          tabIndex={onCardClick ? 0 : undefined}
          aria-label={onCardClick ? card.alt || `Création ${index + 1}` : undefined}
          onKeyDown={onCardClick ? (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onCardClick(index);
            }
          } : undefined}
        >
          {card.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={card.src} alt={card.alt || card.label || ""} draggable={false} />
          ) : (
            <span className="bounce-cards__label">{card.label}</span>
          )}
        </div>
      ))}
    </div>
  );
}
