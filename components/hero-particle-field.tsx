"use client";

import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; phase: number; radius: number };

export function HeroParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let pointer = { x: -2000, y: -2000 };
    let particles: Particle[] = [];
    let frame = 0;

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const positions = particles.map((particle) => {
        const baseX = particle.x * width;
        const baseY = particle.y * height;
        const dx = baseX - pointer.x;
        const dy = baseY - pointer.y;
        const distance = Math.hypot(dx, dy);
        const force = !reduced && distance < 190 ? (1 - distance / 190) * 24 : 0;
        const length = distance || 1;
        return { x: baseX + (dx / length) * force, y: baseY + (dy / length) * force, radius: particle.radius, phase: particle.phase };
      });

      positions.forEach((point, index) => {
        for (let next = index + 1; next < positions.length; next += 1) {
          const other = positions[next];
          const distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance > 128) continue;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(242, 130, 97, ${(1 - distance / 128) * 0.13})`;
          context.lineWidth = 0.7;
          context.stroke();
        }
        context.beginPath();
        context.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 206, 174, ${0.19 + point.phase * 0.17})`;
        context.fill();
      });
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const columns = Math.max(5, Math.min(10, Math.round(width / 130)));
      const rows = Math.max(4, Math.min(8, Math.round(height / 125)));
      particles = Array.from({ length: columns * rows }, (_, index) => ({
        x: ((index % columns) + 0.2 + Math.random() * 0.6) / columns,
        y: (Math.floor(index / columns) + 0.2 + Math.random() * 0.6) / rows,
        radius: 0.7 + Math.random() * 1.4,
        phase: Math.random(),
      }));
      draw();
    };
    const move = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      if (!frame) frame = window.requestAnimationFrame(() => { frame = 0; draw(); });
    };
    const reset = () => { pointer = { x: -2000, y: -2000 }; draw(); };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (!reduced) {
      canvas.addEventListener("pointermove", move, { passive: true });
      canvas.addEventListener("pointerleave", reset, { passive: true });
    }
    resize();
    return () => {
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-particle-field" aria-hidden="true" />;
}
