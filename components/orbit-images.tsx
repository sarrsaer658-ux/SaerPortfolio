"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./orbit-images.css";

type OrbitImage = string | { src: string; alt?: string; className?: string };

type OrbitImagesProps = {
  images?: OrbitImage[];
  altPrefix?: string;
  shape?: "ellipse" | "circle" | "square" | "rectangle" | "triangle" | "star" | "heart" | "infinity" | "wave" | "custom";
  customPath?: string;
  baseWidth?: number;
  radiusX?: number;
  radiusY?: number;
  radius?: number;
  starPoints?: number;
  starInnerRatio?: number;
  rotation?: number;
  duration?: number;
  itemSize?: number;
  direction?: "normal" | "reverse";
  fill?: boolean;
  depth?: number;
  alignToPath?: boolean;
  itemRadius?: number | string;
  shadow?: number;
  hoverScale?: number;
  hoverSpeed?: number;
  draggable?: boolean;
  clickToFront?: boolean;
  onItemClick?: (index: number, src: string) => void;
  showPath?: boolean;
  pathColor?: string;
  pathWidth?: number;
  pathDash?: number;
  easing?: "linear" | "easeIn" | "easeOut" | "easeInOut";
  paused?: boolean;
  intro?: boolean;
  centerContent?: ReactNode;
  width?: number | string;
  height?: number | string;
  className?: string;
};

const SAMPLES = 720;
const FRONT_GROW = 0.3;
const BACK_SHRINK = 0.45;
const BACK_DIM = 0.55;
const INTRO_SPREAD = 1.3;
const INTRO_FADE = 0.45;
const DRAG_THRESHOLD = 5;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const toCssLength = (value: number | string) => typeof value === "number" ? `${value}px` : value;
const wrapSigned = (value: number) => value - Math.round(value);

function ellipse(cx: number, cy: number, rx: number, ry: number) {
  return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy}`;
}

function infinityPath(cx: number, cy: number, w: number, h: number) {
  const hw = w / 2;
  const hh = h / 2;
  return `M ${cx} ${cy} C ${cx + hw * 0.5} ${cy - hh}, ${cx + hw} ${cy - hh}, ${cx + hw} ${cy} C ${cx + hw} ${cy + hh}, ${cx + hw * 0.5} ${cy + hh}, ${cx} ${cy} C ${cx - hw * 0.5} ${cy + hh}, ${cx - hw} ${cy + hh}, ${cx - hw} ${cy} C ${cx - hw} ${cy - hh}, ${cx - hw * 0.5} ${cy - hh}, ${cx} ${cy}`;
}

const easeOutQuint = (t: number) => 1 - (1 - t) ** 5;

function createEngine(root: HTMLDivElement, config: { current: Record<string, unknown> }, setAspect: (aspect: number) => void) {
  const query = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  // Engine state is intentionally mutated outside React rendering.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const st: any = {
    lut: null, length: 0, front: 0, yMid: 0, yHalf: 1, bbox: [0, 0, 1, 1],
    width: 0, height: 0, scale: 0, size: 0, items: [], strokes: [], lap: 0, manual: 0,
    glide: 0, speed: 1, drag: null, seek: null, hovered: false, hoverIndex: -1,
    suppressUntil: 0, introStart: -1, introDone: !config.current.intro, visible: typeof IntersectionObserver === "undefined",
    reduced: !!query?.matches, raf: 0, last: 0, destroyed: false,
  };
  st.speed = st.reduced || config.current.paused ? 0 : 1;

  const collect = () => {
    st.items = Array.from(root.querySelectorAll<HTMLElement>("[data-orbit-item]")).map(el => ({ el, t: "", o: "", z: "" }));
    st.strokes = Array.from(root.querySelectorAll<HTMLElement>("[data-orbit-stroke]"));
  };

  const build = () => {
    const cfg = config.current;
    const path = root.querySelector<SVGPathElement>("[data-orbit-path]");
    let length = 0;
    try { length = path ? path.getTotalLength() : 0; } catch { length = 0; }
    if (!path || !length || !isFinite(length)) { st.lut = null; return; }
    const lut = new Float32Array(SAMPLES * 2);
    const angle = (cfg.rotation as number * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const origin = cfg.baseWidth as number / 2;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, front = 0;
    for (let i = 0; i < SAMPLES; i++) {
      const point = path.getPointAtLength((i / SAMPLES) * length);
      const dx = point.x - origin;
      const dy = point.y - origin;
      const x = origin + dx * cos - dy * sin;
      const y = origin + dx * sin + dy * cos;
      lut[i * 2] = x;
      lut[i * 2 + 1] = y;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      if (y > lut[front * 2 + 1] + 1e-6) front = i;
    }
    st.lut = lut;
    st.length = length;
    st.front = front / SAMPLES;
    st.yMid = (y0 + y1) / 2;
    st.yHalf = Math.max(1e-3, (y1 - y0) / 2);
    const depth = clamp(cfg.depth as number, 0, 1);
    const margin = ((cfg.itemSize as number) / 2) * (1 + depth * FRONT_GROW) * Math.max(1, cfg.hoverScale as number) + 2;
    st.bbox = [x0 - margin, y0 - margin, x1 + margin, y1 + margin];
    setAspect((x1 - x0 + margin * 2) / (y1 - y0 + margin * 2));
  };

  const layout = () => {
    const cfg = config.current;
    st.width = root.clientWidth;
    st.height = root.clientHeight;
    if (!st.lut) return;
    const [bx0, by0, bx1, by1] = st.bbox;
    const scale = Math.min(st.width / (bx1 - bx0), st.height / (by1 - by0));
    st.scale = scale > 0 && isFinite(scale) ? scale : 0;
    st.size = (cfg.itemSize as number) * st.scale;
    for (const it of st.items) { it.el.style.width = `${st.size}px`; it.el.style.height = `${st.size}px`; }
    if (!st.scale) return;
    const vw = st.width / st.scale;
    const vh = st.height / st.scale;
    const cx = (bx0 + bx1) / 2;
    const cy = (by0 + by1) / 2;
    root.querySelectorAll<SVGSVGElement>("[data-orbit-svg]").forEach(svg => svg.setAttribute("viewBox", `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`));
    const clip = root.querySelector<SVGRectElement>("[data-orbit-clip]");
    if (clip) {
      clip.setAttribute("x", String(cx - vw)); clip.setAttribute("y", String(st.yMid));
      clip.setAttribute("width", String(vw * 2)); clip.setAttribute("height", String(vh * 2));
    }
    for (const stroke of st.strokes) stroke.style.strokeWidth = String(cfg.pathWidth as number / st.scale);
  };

  const sample = (u: number) => {
    const f = ((((u % 1) + 1) % 1) * SAMPLES);
    const i0 = Math.floor(f) % SAMPLES;
    const i1 = (i0 + 1) % SAMPLES;
    const t = f - Math.floor(f);
    const lut = st.lut;
    return [lut[i0 * 2] + (lut[i1 * 2] - lut[i0 * 2]) * t, lut[i0 * 2 + 1] + (lut[i1 * 2 + 1] - lut[i0 * 2 + 1]) * t];
  };

  const progress = () => {
    const cfg = config.current;
    const whole = Math.floor(st.lap);
    return (whole + (st.lap - whole)) * (cfg.direction === "reverse" ? -1 : 1) + st.manual;
  };

  const offsetOf = (index: number, count: number) => {
    const cfg = config.current;
    if (cfg.fill) return index / Math.max(1, count);
    return (-index * (cfg.itemSize as number) * 1.3) / Math.max(1, st.length);
  };

  const write = (it: { el: HTMLElement; t: string; o: string; z: string }, key: "t" | "o" | "z", prop: "transform" | "opacity" | "zIndex", value: string) => {
    if (it[key] !== value) { it[key] = value; it.el.style[prop] = value; }
  };

  const render = (now: number) => {
    const cfg = config.current;
    if (!st.lut || !st.scale) return;
    const p = progress();
    const count = st.items.length;
    const depth = clamp(cfg.depth as number, 0, 1);
    const [bx0, by0, bx1, by1] = st.bbox;
    const cx = (bx0 + bx1) / 2;
    const cy = (by0 + by1) / 2;
    const half = st.size / 2;
    const introRunning = st.introStart >= 0;
    const elapsed = introRunning ? (now - st.introStart) / 1000 : 0;
    const spread = introRunning ? easeOutQuint(clamp(elapsed / INTRO_SPREAD, 0, 1)) : 1;
    const appear = introRunning ? clamp(elapsed / INTRO_FADE, 0, 1) : 1;
    for (let i = 0; i < count; i++) {
      const it = st.items[i];
      let u = p + offsetOf(i, count);
      if (introRunning) u = st.front + wrapSigned(u - st.front) * spread;
      const [x, y] = sample(u);
      const d = clamp((y - st.yMid) / st.yHalf, -1, 1);
      const w = (d + 1) / 2;
      let scale = 1 + depth * (FRONT_GROW * w - BACK_SHRINK * (1 - w));
      let opacity = 1 - depth * BACK_DIM * (1 - w);
      if (introRunning) {
        scale *= 0.7 + 0.3 * appear;
        opacity *= appear * appear * (3 - 2 * appear);
      }
      const sx = (x - cx) * st.scale + st.width / 2 - half;
      const sy = (y - cy) * st.scale + st.height / 2 - half;
      let z = depth > 0 ? (d <= 0 ? 10 + Math.round((d + 1) * 80) : 110 + Math.round(d * 80)) : 1;
      if (i === st.hoverIndex) z += 200;
      write(it, "t", "transform", `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0px) scale(${scale.toFixed(4)})`);
      write(it, "o", "opacity", opacity > 0.999 ? "" : opacity.toFixed(3));
      write(it, "z", "zIndex", String(z));
    }
  };

  const wake = () => {
    if (st.raf || st.destroyed || !st.visible) return;
    st.last = 0;
    st.raf = requestAnimationFrame(frame);
  };

  const frame = (now: number) => {
    st.raf = 0;
    if (st.destroyed) return;
    const cfg = config.current;
    const dt = st.last ? clamp((now - st.last) / 1000, 0, 0.1) : 0;
    st.last = now;
    let busy = false;
    if (st.lut && st.scale && st.introStart === -1 && !st.introDone && st.visible) {
      if (cfg.intro && !st.reduced) st.introStart = now; else st.introDone = true;
      root.removeAttribute("data-intro");
    }
    if (st.introStart >= 0) {
      if ((now - st.introStart) / 1000 >= INTRO_SPREAD) { st.introStart = -2; st.introDone = true; } else busy = true;
    }
    const want = cfg.paused || st.reduced ? 0 : st.hovered ? clamp(cfg.hoverSpeed as number, 0, 1) : 1;
    if (st.speed !== want) {
      st.speed += (want - st.speed) * (1 - Math.exp(-dt / 0.35));
      if (Math.abs(st.speed - want) < 0.002) st.speed = want;
      busy = true;
    }
    if (st.speed > 0 && (cfg.duration as number) > 0) { st.lap += (dt * st.speed) / (cfg.duration as number); busy = true; }
    if (st.drag?.active) busy = true;
    else if (st.seek) {
      st.seek.t = Math.min(1, st.seek.t + dt / st.seek.dur);
      const e = st.seek.t < 0.5 ? 4 * st.seek.t ** 3 : 1 - (2 - 2 * st.seek.t) ** 3 / 2;
      st.manual = st.seek.from + st.seek.delta * e;
      if (st.seek.t >= 1) st.seek = null;
      busy = true;
    } else if (st.glide) {
      st.manual += st.glide * dt;
      st.glide *= Math.exp(-dt / 0.7);
      if (Math.abs(st.glide) < 0.0004) st.glide = 0;
      busy = true;
    }
    render(now);
    const whole = Math.floor(st.lap);
    if (whole) st.lap -= whole;
    if (!st.drag && !st.seek) st.manual -= Math.floor(st.manual);
    if (busy && st.visible && !st.destroyed) st.raf = requestAnimationFrame(frame);
  };

  const local = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    const k = root.offsetWidth ? r.width / root.offsetWidth || 1 : 1;
    return [(e.clientX - r.left) / k, (e.clientY - r.top) / k];
  };

  const dragRate = () => st.length * st.scale * 0.35;
  const itemIndex = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest("[data-orbit-item]") : null;
    return el && root.contains(el) ? Number(el.getAttribute("data-orbit-item")) : -1;
  };
  const bringToFront = (index: number) => {
    if (!st.lut || index < 0) return;
    const u = progress() + offsetOf(index, st.items.length);
    const delta = wrapSigned(st.front - u);
    st.seek = { from: st.manual, delta, t: 0, dur: 0.45 + Math.abs(delta) * 1.4 };
    wake();
  };
  const onEnter = () => { st.hovered = true; wake(); };
  const onLeave = () => { st.hovered = false; st.hoverIndex = -1; wake(); };
  const onOver = (e: PointerEvent) => {
    const index = itemIndex(e.target);
    if (index !== st.hoverIndex) { st.hoverIndex = index; if (st.lut) render(performance.now()); }
  };
  const onDown = (e: PointerEvent) => {
    if (!config.current.draggable || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (e.target instanceof Element && e.target.closest("[data-orbit-center]")) return;
    const [x, y] = local(e);
    st.drag = { id: e.pointerId, x, y, active: false, samples: [], rate: dragRate(), anchor: 0, manual: 0 };
  };
  const onMove = (e: PointerEvent) => {
    const d = st.drag;
    if (!d || e.pointerId !== d.id) return;
    const [x, y] = local(e);
    const along = x - d.x;
    if (!d.active) {
      if (Math.abs(along) < DRAG_THRESHOLD) return;
      if (Math.abs(y - d.y) > Math.abs(along)) { st.drag = null; return; }
      d.active = true; d.anchor = along; d.manual = st.manual; st.seek = null; st.glide = 0;
      try { root.setPointerCapture(e.pointerId); } catch {}
      root.setAttribute("data-dragging", "");
    }
    if (d.rate) st.manual = d.manual + (along - d.anchor) / d.rate;
    wake();
  };
  const endDrag = (e: PointerEvent) => {
    const d = st.drag;
    if (!d || e.pointerId !== d.id) return;
    st.drag = null;
    if (!d.active) return;
    root.removeAttribute("data-dragging");
    try { root.releasePointerCapture(e.pointerId); } catch {}
  };
  const activate = (index: number) => {
    if (index < 0) return;
    if (config.current.clickToFront) bringToFront(index);
    (config.current.onItemClick as ((index: number, src: string) => void) | undefined)?.(index, (config.current.sources as string[])[index]);
  };
  const onClick = (e: MouseEvent) => {
    if (performance.now() < st.suppressUntil) { e.preventDefault(); e.stopPropagation(); return; }
    activate(itemIndex(e.target));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const index = itemIndex(e.target);
    if (index < 0) return;
    e.preventDefault(); activate(index);
  };

  root.addEventListener("pointerenter", onEnter);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointerover", onOver);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", endDrag);
  root.addEventListener("pointercancel", endDrag);
  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKey);

  const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { layout(); render(performance.now()); wake(); }) : null;
  resizeObserver?.observe(root);
  const intersection = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(entries => {
    st.visible = entries[entries.length - 1].isIntersecting;
    if (st.visible) wake();
  }, { threshold: 0.05 }) : null;
  intersection?.observe(root);
  const refresh = () => { collect(); build(); layout(); render(performance.now()); wake(); };
  const destroy = () => {
    st.destroyed = true;
    if (st.raf) cancelAnimationFrame(st.raf);
    root.removeEventListener("pointerenter", onEnter); root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("pointerover", onOver); root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointermove", onMove); root.removeEventListener("pointerup", endDrag);
    root.removeEventListener("pointercancel", endDrag); root.removeEventListener("click", onClick);
    root.removeEventListener("keydown", onKey);
    resizeObserver?.disconnect(); intersection?.disconnect();
  };
  return { refresh, wake, destroy };
}

export default function OrbitImages({
  images = [], altPrefix = "Orbiting image", shape = "ellipse", customPath, baseWidth = 1400,
  radiusX = 700, radiusY = 170, radius = 300, rotation = -8, duration = 40, itemSize = 64,
  direction = "normal", fill = true, width = "100%", height = "auto", className = "",
  showPath = false, pathColor = "rgba(128,128,128,0.35)", pathWidth = 2, pathDash = 0,
  easing = "linear", paused = false, depth = 0.5, itemRadius = 12, shadow = 0.3,
  hoverScale = 1.08, hoverSpeed = 0.3, draggable = true, clickToFront = true,
  onItemClick, intro = true, centerContent,
}: OrbitImagesProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ReturnType<typeof createEngine> | null>(null);
  const clipId = useId().replace(/:/g, "");
  const [measuredAspect, setAspect] = useState<number | null>(null);
  const center = baseWidth / 2;
  const path = useMemo(() => {
    if (shape === "custom" && customPath) return customPath;
    if (shape === "infinity") return infinityPath(center, center, radiusX * 2, radiusY * 2);
    return ellipse(center, center, radiusX, radiusY);
  }, [shape, customPath, center, radiusX, radiusY]);
  const items = useMemo(() => images.map((image, index) => typeof image === "string"
    ? { src: image, alt: `${altPrefix} ${index + 1}`, className: "" }
    : { src: image.src, alt: image.alt ?? `${altPrefix} ${index + 1}`, className: image.className ?? "" }), [images, altPrefix]);
  const interactive = !!onItemClick;
  const config = useRef<Record<string, unknown>>({});
  const nextConfig = useMemo(() => ({
    baseWidth, rotation, duration, itemSize, direction, fill, pathWidth, pathDash, easing,
    paused, depth, hoverScale, hoverSpeed, draggable, clickToFront, onItemClick, intro,
    sources: items.map(item => item.src),
  }), [baseWidth, rotation, duration, itemSize, direction, fill, pathWidth, pathDash, easing, paused, depth, hoverScale, hoverSpeed, draggable, clickToFront, onItemClick, intro, items]);

  useLayoutEffect(() => {
    config.current = nextConfig;
  }, [nextConfig]);

  useLayoutEffect(() => {
    if (!rootRef.current) return;
    const engine = createEngine(rootRef.current, config, setAspect);
    engineRef.current = engine;
    return () => { engine.destroy(); engineRef.current = null; };
  }, []);

  useLayoutEffect(() => { engineRef.current?.refresh(); }, [path, rotation, baseWidth, itemSize, depth, hoverScale, items.length, showPath, pathWidth, pathDash, measuredAspect, height]);
  useEffect(() => { engineRef.current?.wake(); });

  const wide = shape === "ellipse" || shape === "rectangle" || shape === "infinity" || shape === "wave";
  const w = (wide ? radiusX : radius) * 2 + itemSize * 1.6;
  const h = (wide ? radiusY : radius) * 2 + itemSize * 1.6;
  const aspect = measuredAspect ?? (w > 0 && h > 0 ? w / h : 1);
  const autoHeight = height === "auto" || height === undefined;

  return (
    <div ref={rootRef} className={`orbit-container ${className}`.trim()} style={{
      width: toCssLength(width), height: autoHeight ? undefined : toCssLength(height),
      aspectRatio: autoHeight ? String(aspect) : undefined,
      "--orbit-radius": typeof itemRadius === "number" ? `${(itemRadius / Math.max(1, itemSize)) * 100}%` : itemRadius,
      "--orbit-shadow": String(clamp(shadow, 0, 1)), "--orbit-hover-scale": String(hoverScale),
    } as CSSProperties} aria-hidden={interactive ? undefined : true} data-intro={intro ? "" : undefined} data-draggable={draggable ? "" : undefined}>
      <svg className="orbit-path-svg" data-orbit-svg="" preserveAspectRatio="none" style={{ zIndex: 0, visibility: showPath ? undefined : "hidden" }} aria-hidden="true">
        <path data-orbit-path="" data-orbit-stroke="" d={path} fill="none" stroke={pathColor} strokeLinecap="round" transform={`rotate(${rotation} ${center} ${center})`} />
      </svg>
      {showPath && depth > 0 && centerContent && (
        <svg className="orbit-path-svg" data-orbit-svg="" preserveAspectRatio="none" style={{ zIndex: 105 }} aria-hidden="true">
          <defs><clipPath id={clipId} clipPathUnits="userSpaceOnUse"><rect data-orbit-clip="" /></clipPath></defs>
          <g clipPath={`url(#${clipId})`}><path data-orbit-stroke="" d={path} fill="none" stroke={pathColor} strokeLinecap="round" transform={`rotate(${rotation} ${center} ${center})`} /></g>
        </svg>
      )}
      {items.map((item, index) => (
        <div key={`${item.src}-${index}`} className={`orbit-item ${item.className}`.trim()} data-orbit-item={index} data-clickable={clickToFront || interactive ? "" : undefined}
          role={interactive ? "button" : undefined} tabIndex={interactive ? 0 : undefined} aria-label={interactive ? item.alt : undefined}>
          <div className="orbit-item-inner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.src} alt={item.alt} draggable={false} decoding="async" className="orbit-image" />
          </div>
        </div>
      ))}
      {centerContent && <div className="orbit-center-content" data-orbit-center="">{centerContent}</div>}
    </div>
  );
}
