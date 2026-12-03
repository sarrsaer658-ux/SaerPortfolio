"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { useLocale } from "@/components/locale-provider";

function IntroSequence() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hasSeen = false;
    try { hasSeen = window.sessionStorage.getItem("saer-intro-seen") === "1"; } catch { hasSeen = false; }
    if (pathname !== "/" || reduceMotion || hasSeen) return;

    const start = performance.now();
    let frame = 0;
    let finishTimer = 0;
    const tick = (now: number) => {
      const next = Math.min(100, Math.round(((now - start) / 920) * 100));
      setProgress(next);
      if (next < 100) frame = window.requestAnimationFrame(tick);
      else {
        finishTimer = window.setTimeout(() => {
          setLeaving(true);
          try { window.sessionStorage.setItem("saer-intro-seen", "1"); } catch { /* The intro remains a one-page experience without storage access. */ }
          finishTimer = window.setTimeout(() => setVisible(false), 560);
        }, 100);
      }
    };
    frame = window.requestAnimationFrame(() => {
      setVisible(true);
      frame = window.requestAnimationFrame(tick);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(finishTimer);
    };
  }, [pathname]);

  if (!visible) return null;
  return (
    <div className={`intro-sequence${leaving ? " is-leaving" : ""}`} aria-hidden="true">
      <BrandLogo className="intro-sequence-logo" />
      <div className="intro-sequence-bottom">
        <span>{locale === "fr" ? "CRÉATION NUMÉRIQUE · DAKAR" : "DIGITAL CREATIVE · DAKAR"}</span>
        <div className="intro-progress" role="presentation"><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
        <strong>{String(progress).padStart(2, "0")}</strong>
      </div>
    </div>
  );
}

export function CreativeInteractions() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (pathname.startsWith("/admin") || pathname === "/maintenance" || !finePointer || reduceMotion) return;

    const cursor = cursorRef.current;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");
    let frame = 0;
    let x = 0;
    let y = 0;
    const updateCursor = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        if (cursor) cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        frame = 0;
      });
    };
    const updateHover = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a, button, input, textarea, select, [data-cursor-label]") : null;
      cursor?.classList.toggle("is-active", Boolean(target));
      cursor?.classList.toggle("is-link", target instanceof HTMLAnchorElement);
    };
    const resetMagnet = (element: HTMLElement) => {
      element.style.setProperty("--magnet-x", "0px");
      element.style.setProperty("--magnet-y", "0px");
    };
    const moveMagnet = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(".magnetic") : null;
      document.querySelectorAll<HTMLElement>(".magnetic.is-pulled").forEach((item) => {
        if (item !== target) {
          item.classList.remove("is-pulled");
          resetMagnet(item);
        }
      });
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.classList.add("is-pulled");
      target.style.setProperty("--magnet-x", `${(event.clientX - rect.left - rect.width / 2) * 0.09}px`);
      target.style.setProperty("--magnet-y", `${(event.clientY - rect.top - rect.height / 2) * 0.09}px`);
    };
    const releaseMagnet = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(".magnetic") : null;
      target?.classList.remove("is-pulled");
      if (target) resetMagnet(target);
    };

    window.addEventListener("pointermove", updateCursor, { passive: true });
    window.addEventListener("pointermove", updateHover, { passive: true });
    window.addEventListener("pointermove", moveMagnet, { passive: true });
    window.addEventListener("pointerout", releaseMagnet, { passive: true });
    return () => {
      window.removeEventListener("pointermove", updateCursor);
      window.removeEventListener("pointermove", updateHover);
      window.removeEventListener("pointermove", moveMagnet);
      window.removeEventListener("pointerout", releaseMagnet);
      window.cancelAnimationFrame(frame);
      document.querySelectorAll<HTMLElement>(".magnetic").forEach((item) => resetMagnet(item));
      root.classList.remove("has-custom-cursor");
    };
  }, [pathname]);

  return <><IntroSequence /><div className="custom-cursor" ref={cursorRef} aria-hidden="true"><span /></div></>;
}
