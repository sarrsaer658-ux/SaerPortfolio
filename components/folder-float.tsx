"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Matter from "matter-js";
import "./folder-float.css";

const { Bodies, Body, Composite, Engine } = Matter;

type FolderItem = string | { label: string; value: string };

type FolderFloatProps = {
  items?: FolderItem[];
  label?: string;
  sublabel?: string;
  trigger?: "hover" | "click";
  defaultOpen?: boolean;
  closeOnSelect?: boolean;
  physics?: boolean;
  drift?: number;
  onSelect?: (value: string, index: number) => void;
  folderColor?: string;
  frontColor?: string;
  paperColor?: string;
  itemColor?: string;
  itemTextColor?: string;
  labelColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  spread?: number;
  lift?: number;
  tilt?: number;
  className?: string;
};

const PAD = 28;
const CHAR = 6.8;
const GAP = 12;
const ROW = 52;

function jitter(index: number) {
  const x = Math.sin(index * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
}

function getLayout(items: { label: string }[], spread: number, lift: number, tilt: number) {
  const rows: Array<Array<{ index: number; width: number }>> = [];
  let row: Array<{ index: number; width: number }> = [];
  let rowWidth = 0;

  items.forEach((item, index) => {
    const width = PAD + item.label.length * CHAR;
    if (row.length && rowWidth + GAP + width > spread * 2) {
      rows.push(row);
      row = [];
      rowWidth = 0;
    }
    row.push({ index, width });
    rowWidth += (row.length > 1 ? GAP : 0) + width;
  });
  if (row.length) rows.push(row);

  const positions: Array<{ x: number; y: number; r: number }> = [];
  rows.forEach((currentRow, rowIndex) => {
    const width = currentRow.reduce((sum, item, index) => sum + item.width + (index ? GAP : 0), 0);
    let x = -width / 2;
    const shift = (rowIndex % 2 ? 1 : -1) * Math.min(16, spread * 0.1);
    currentRow.forEach(({ index, width: itemWidth }) => {
      const random = jitter(index);
      positions[index] = {
        x: x + itemWidth / 2 + shift + (random - 0.5) * 6,
        y: -lift - rowIndex * ROW - random * 6,
        r: tilt * (random * 2 - 1),
      };
      x += itemWidth + GAP;
    });
  });
  return positions;
}

export default function FolderFloat({
  items = ["Portfolio", "Design", "Digital"],
  label = "Dossier projet",
  sublabel = "",
  trigger = "hover",
  defaultOpen = false,
  closeOnSelect = true,
  physics = true,
  drift = 0.5,
  onSelect,
  folderColor = "#303034",
  frontColor = "#414145",
  paperColor = "#f5f5f5",
  itemColor = "#f5f5f5",
  itemTextColor = "#18181b",
  labelColor = "#f5f5f5",
  width = 200,
  height = 148,
  radius = 14,
  spread = 180,
  lift = 26,
  tilt = 8,
  className = "",
}: FolderFloatProps) {
  const list = items.map((item) => typeof item === "string" ? { label: item, value: item } : item);
  const [open, setOpen] = useState(defaultOpen);
  const [reduce, setReduce] = useState(false);
  const [live, setLive] = useState(false);
  const openRef = useRef(defaultOpen);
  const folderRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pillRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const engineRef = useRef<Matter.Engine | null>(null);
  const bodiesRef = useRef<Matter.Body[]>([]);
  const frameRef = useRef(0);
  const dragRef = useRef<{ index: number; pointerId: number; dx: number; dy: number } | null>(null);
  const draggedRef = useRef(false);
  const positions = getLayout(list, spread, lift, tilt);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(media.matches);
    queueMicrotask(update);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const stopPhysics = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    if (engineRef.current) {
      Composite.clear(engineRef.current.world, false, true);
      Engine.clear(engineRef.current);
      engineRef.current = null;
    }
    bodiesRef.current = [];
    dragRef.current = null;
    setLive(false);
  }, [setLive]);

  const startPhysics = useCallback(() => {
    if (!physics || reduce || !openRef.current || engineRef.current) return;
    const pills = pillRefs.current.slice(0, list.length);
    if (pills.some((pill) => !pill)) return;

    const engine = Engine.create({ gravity: { x: 0, y: 0 } });
    engine.enableSleeping = false;
    engineRef.current = engine;

    const sizes = pills.map((pill) => ({ width: pill!.offsetWidth, height: pill!.offsetHeight }));
    const top = Math.min(...positions.map((position) => position.y)) - 8;
    const bottom = -lift + Math.max(...sizes.map((size) => size.height));
    const zone = { left: -spread - 8, right: spread + 8, top, bottom };

    const bodyItems = pills.map((_, index) => Bodies.rectangle(
      positions[index].x,
      positions[index].y + sizes[index].height / 2,
      sizes[index].width,
      sizes[index].height,
      {
        chamfer: { radius: 16 },
        restitution: 0.55,
        friction: 0,
        frictionAir: 0.08,
        inertia: Infinity,
      },
    ));
    const thickness = 80;
    const walls = [
      Bodies.rectangle((zone.left + zone.right) / 2, zone.top - thickness / 2, zone.right - zone.left + thickness * 2, thickness, { isStatic: true }),
      Bodies.rectangle((zone.left + zone.right) / 2, zone.bottom + thickness / 2, zone.right - zone.left + thickness * 2, thickness, { isStatic: true }),
      Bodies.rectangle(zone.left - thickness / 2, (zone.top + zone.bottom) / 2, thickness, zone.bottom - zone.top + thickness * 2, { isStatic: true }),
      Bodies.rectangle(zone.right + thickness / 2, (zone.top + zone.bottom) / 2, thickness, zone.bottom - zone.top + thickness * 2, { isStatic: true }),
    ];
    bodiesRef.current = bodyItems;
    Composite.add(engine.world, [...bodyItems, ...walls]);
    setLive(true);

    let previousTime = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      if (!engineRef.current) return;
      const dt = previousTime ? Math.min(32, now - previousTime) : 16;
      previousTime = now;
      const time = (now - startedAt) / 1000;
      bodyItems.forEach((body, index) => {
        if (dragRef.current?.index === index) return;
        const phase = jitter(index) * Math.PI * 2;
        const force = drift * 0.00005 * Math.min(1, time / 2);
        Body.applyForce(body, body.position, {
          x: Math.sin(time * 0.9 + phase) * force * body.mass,
          y: Math.cos(time * 1.3 + phase * 1.7) * force * body.mass,
        });
      });
      Engine.update(engine, dt);
      bodyItems.forEach((body, index) => {
        const pill = pillRefs.current[index];
        const size = sizes[index];
        if (pill) {
          pill.style.setProperty("--x", `${body.position.x.toFixed(1)}px`);
          pill.style.setProperty("--y", `${(body.position.y - size.height / 2).toFixed(1)}px`);
        }
      });
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  }, [drift, lift, list.length, physics, positions, reduce, spread]);

  useEffect(() => {
    if (!open || !physics || reduce) {
      queueMicrotask(stopPhysics);
      return;
    }
    const timer = window.setTimeout(startPhysics, 650);
    return () => window.clearTimeout(timer);
  }, [open, physics, reduce, startPhysics, stopPhysics]);

  useEffect(() => () => stopPhysics(), [stopPhysics]);

  const setFolderOpen = useCallback((next: boolean) => {
    if (openRef.current === next) return;
    openRef.current = next;
    if (!next) stopPhysics();
    setOpen(next);
  }, [setOpen, stopPhysics]);

  const style = {
    "--ff-w": `${width}px`,
    "--ff-h": `${height}px`,
    "--ff-r": `${radius}px`,
    "--ff-back": folderColor,
    "--ff-front": frontColor,
    "--ff-paper": paperColor,
    "--ff-item": itemColor,
    "--ff-item-ink": itemTextColor,
    "--ff-label": labelColor,
    "--ff-spread": `${spread}px`,
    "--ff-lift": `${lift}px`,
  } as CSSProperties;

  return (
    <div
      ref={folderRef}
      className={`folder-float ${className}`.trim()}
      data-open={open ? "" : undefined}
      data-live={live ? "" : undefined}
      data-physics={physics ? "" : undefined}
      onPointerEnter={(event) => {
        if (trigger === "hover" && event.pointerType === "mouse") setFolderOpen(true);
      }}
      onPointerLeave={(event) => {
        if (trigger === "hover" && event.pointerType === "mouse" && !dragRef.current) setFolderOpen(false);
      }}
      style={style}
    >
      <div className="folder-float__folder">
        <span className="folder-float__back" aria-hidden="true" />
        <span className="folder-float__paper" aria-hidden="true" />
        <span className="folder-float__front" aria-hidden="true">
          <span className="folder-float__label">{label}</span>
          <span className="folder-float__sub">{sublabel || `${list.length} éléments`}</span>
        </span>
        <button
          ref={triggerRef}
          type="button"
          className="folder-float__trigger"
          aria-expanded={open}
          aria-label={`${label}, ${sublabel || `${list.length} éléments`}`}
          onClick={() => setFolderOpen(!open)}
        />
      </div>
      <div className="folder-float__items">
        {list.map((item, index) => {
          const position = positions[index];
          return (
            <button
              key={`${item.value}-${index}`}
              ref={(element) => { pillRefs.current[index] = element; }}
              type="button"
              className="folder-float__item"
              tabIndex={open ? 0 : -1}
              aria-hidden={!open}
              style={{
                "--i": index,
                "--x": `${position.x.toFixed(1)}px`,
                "--y": `${position.y.toFixed(1)}px`,
                "--r": `${position.r.toFixed(2)}deg`,
              } as CSSProperties}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                const body = bodiesRef.current[index];
                if (!body || !folderRef.current) return;
                const bounds = folderRef.current.getBoundingClientRect();
                dragRef.current = {
                  index,
                  pointerId: event.pointerId,
                  dx: body.position.x - (event.clientX - bounds.left - width / 2),
                  dy: body.position.y - (event.clientY - bounds.top - 14),
                };
                draggedRef.current = false;
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const drag = dragRef.current;
                if (!drag || drag.index !== index || drag.pointerId !== event.pointerId || !folderRef.current) return;
                draggedRef.current = true;
                const body = bodiesRef.current[index];
                const bounds = folderRef.current.getBoundingClientRect();
                const x = event.clientX - bounds.left - width / 2 + drag.dx;
                const y = event.clientY - bounds.top - 14 + drag.dy;
                Body.setPosition(body, { x, y });
              }}
              onPointerUp={(event) => {
                if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
              }}
              onClick={() => {
                if (draggedRef.current) {
                  draggedRef.current = false;
                  return;
                }
                onSelect?.(item.value, index);
                if (closeOnSelect) setFolderOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setFolderOpen(false);
                  triggerRef.current?.focus();
                }
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
