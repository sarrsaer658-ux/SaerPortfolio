"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { useLocale } from "@/components/locale-provider";
import SplashCursor from "@/components/SplashCursor";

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
    let fontsReady = !document.fonts;
    const markFontsReady = () => { fontsReady = true; };
    if (document.fonts) void document.fonts.ready.then(markFontsReady, markFontsReady);
    let frame = 0;
    let finishTimer = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const next = elapsed >= 1000 || (fontsReady && elapsed >= 480)
        ? 100
        : Math.min(92, Math.round((elapsed / 1000) * 92));
      setProgress(next);
      if (next < 100) frame = window.requestAnimationFrame(tick);
      else {
        finishTimer = window.setTimeout(() => {
          setLeaving(true);
          try { window.sessionStorage.setItem("saer-intro-seen", "1"); } catch { /* The intro remains a one-page experience without storage access. */ }
          finishTimer = window.setTimeout(() => setVisible(false), 520);
        }, 80);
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
      <div className="intro-sequence-center"><BrandLogo className="intro-sequence-logo" /><span className="intro-sequence-name">SAER SARR</span></div>
      <div className="intro-sequence-bottom">
        <span>{locale === "fr" ? "CRÉATION NUMÉRIQUE · DAKAR" : "DIGITAL CREATIVE · DAKAR"}</span>
        <div className="intro-progress" role="presentation"><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
        <strong>{String(progress).padStart(2, "0")}%</strong>
      </div>
    </div>
  );
}

function ScrollProgress() {
  const pathname = usePathname();
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname === "/maintenance") return;
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const range = document.documentElement.scrollHeight - window.innerHeight;
        const progress = range > 0 ? window.scrollY / range : 0;
        barRef.current?.style.setProperty("transform", `scaleX(${Math.max(0, Math.min(1, progress))})`);
        frame = 0;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  if (pathname.startsWith("/admin") || pathname === "/maintenance") return null;
  return <div className="scroll-progress" aria-hidden="true"><span ref={barRef} /></div>;
}

function ProjectCursorPreview({ previewRef }: { previewRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div className="project-cursor-preview" ref={previewRef} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- The source changes with the hovered CMS project. */}
      <img alt="" />
      <span />
    </div>
  );
}

export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname === "/maintenance") return <>{children}</>;
  return <div className="route-transition" key={pathname}>{children}</div>;
}

export function CreativeInteractions() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const splashExcluded = pathname.startsWith("/admin") || pathname.startsWith("/sarr") || pathname === "/maintenance";

  useEffect(() => {
    if (splashExcluded) return;
    const root = document.documentElement;
    const updateTheme = () => setTheme(root.dataset.theme === "dark" ? "dark" : "light");
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [splashExcluded]);

  useEffect(() => {
    const isPrivatePage = pathname.startsWith("/admin") || pathname === "/maintenance";
    if (isPrivatePage) return;
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finePointer = window.matchMedia("(min-width: 801px) and (pointer: fine)").matches && !reduceMotion;
    const cursor = cursorRef.current;
    const preview = previewRef.current;
    const previewImage = preview?.querySelector("img");
    const previewTitle = preview?.querySelector("span");
    const parallaxTargets = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const visibleParallaxTargets = new Set<HTMLElement>();
    const parallaxObserver = !reduceMotion && "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) visibleParallaxTargets.add(entry.target as HTMLElement);
        else visibleParallaxTargets.delete(entry.target as HTMLElement);
      }), { rootMargin: "120px 0px" })
      : null;
    if (parallaxObserver) parallaxTargets.forEach((element) => parallaxObserver.observe(element));
    else if (!reduceMotion) parallaxTargets.forEach((element) => visibleParallaxTargets.add(element));
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let activeMagnet: HTMLElement | null = null;
    let activeTilt: HTMLElement | null = null;
    let activePortrait: HTMLElement | null = null;

    const clearMagnet = () => {
      activeMagnet?.style.setProperty("--magnet-x", "0px");
      activeMagnet?.style.setProperty("--magnet-y", "0px");
      activeMagnet?.classList.remove("is-pulled");
      activeMagnet = null;
    };
    const clearTilt = () => {
      activeTilt?.style.setProperty("--tilt-x", "0deg");
      activeTilt?.style.setProperty("--tilt-y", "0deg");
      activeTilt?.classList.remove("is-tilting");
      activeTilt = null;
    };
    const clearPortrait = () => {
      activePortrait?.style.setProperty("--portrait-tilt-x", "0deg");
      activePortrait?.style.setProperty("--portrait-tilt-y", "0deg");
      activePortrait = null;
    };
    const updatePointer = (event: PointerEvent) => {
      if (!finePointer) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      const target = event.target instanceof Element ? event.target : null;
      const magnet = target?.closest<HTMLElement>(".magnetic, .button, .text-link, .project-detail-cta, .project-external-action") ?? null;
      if (magnet !== activeMagnet) {
        clearMagnet();
        activeMagnet = magnet;
        activeMagnet?.classList.add("is-pulled");
      }
      if (activeMagnet) {
        const rect = activeMagnet.getBoundingClientRect();
        activeMagnet.style.setProperty("--magnet-x", `${(pointerX - rect.left - rect.width / 2) * 0.075}px`);
        activeMagnet.style.setProperty("--magnet-y", `${(pointerY - rect.top - rect.height / 2) * 0.075}px`);
      }

      const card = target?.closest<HTMLElement>(".project-card, .portfolio-row") ?? null;
      if (card !== activeTilt) {
        clearTilt();
        activeTilt = card;
        activeTilt?.classList.add("is-tilting");
      }
      if (activeTilt) {
        const rect = activeTilt.getBoundingClientRect();
        const x = (pointerX - rect.left) / rect.width - 0.5;
        const y = (pointerY - rect.top) / rect.height - 0.5;
        activeTilt.style.setProperty("--tilt-x", `${x * 2.2}deg`);
        activeTilt.style.setProperty("--tilt-y", `${y * -1.7}deg`);
      }

      const portrait = target?.closest<HTMLElement>(".home-portrait, .about-profile-portrait") ?? null;
      if (portrait !== activePortrait) {
        clearPortrait();
        activePortrait = portrait;
      }
      if (activePortrait) {
        const rect = activePortrait.getBoundingClientRect();
        const x = Math.max(-0.5, Math.min(0.5, (pointerX - rect.left) / rect.width - 0.5));
        const y = Math.max(-0.5, Math.min(0.5, (pointerY - rect.top) / rect.height - 0.5));
        activePortrait.style.setProperty("--portrait-tilt-x", `${x * 2.4}deg`);
        activePortrait.style.setProperty("--portrait-tilt-y", `${y * -1.8}deg`);
      }

      const interactive = target?.closest("a, button, input, textarea, select, [data-cursor-label]");
      cursor?.classList.toggle("is-active", Boolean(interactive));
      cursor?.classList.toggle("is-link", interactive instanceof HTMLAnchorElement);
      if (!frame) frame = window.requestAnimationFrame(() => {
        cursor?.style.setProperty("transform", `translate3d(${pointerX}px, ${pointerY}px, 0)`);
        frame = 0;
      });
    };
    const onPointerOut = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
      if (activeMagnet && target?.closest(".magnetic, .button, .text-link, .project-detail-cta, .project-external-action") === activeMagnet && (!related || !activeMagnet.contains(related))) clearMagnet();
      if (activeTilt && target?.closest(".project-card, .portfolio-row") === activeTilt && (!related || !activeTilt.contains(related))) clearTilt();
      if (activePortrait && target?.closest(".home-portrait, .about-profile-portrait") === activePortrait && (!related || !activePortrait.contains(related))) clearPortrait();
      const previewTrigger = target?.closest<HTMLElement>("[data-project-preview-src]");
      if (previewTrigger && (!related || !previewTrigger.contains(related))) {
        preview?.classList.remove("is-visible");
        if (previewImage) previewImage.removeAttribute("src");
      }
    };
    const onPointerOver = (event: PointerEvent) => {
      if (!finePointer) return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-project-preview-src]") : null;
      const src = target?.dataset.projectPreviewSrc;
      if (!target || !src || !preview || !previewImage) return;
      previewImage.src = src;
      if (previewTitle) previewTitle.textContent = target.dataset.projectPreviewTitle ?? "";
      preview.classList.add("is-visible");
    };
    const updatePreview = (event: PointerEvent) => {
      if (!finePointer || !preview?.classList.contains("is-visible")) return;
      const x = Math.min(event.clientX + 26, window.innerWidth - 290);
      const y = Math.min(event.clientY + 24, window.innerHeight - 200);
      preview.style.setProperty("--preview-x", `${Math.max(16, x)}px`);
      preview.style.setProperty("--preview-y", `${Math.max(16, y)}px`);
    };
    const updateParallax = () => {
      visibleParallaxTargets.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const distance = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        element.style.setProperty("--parallax-y", `${Math.max(-18, Math.min(18, distance * -24))}px`);
      });
    };
    let scrollFrame = 0;
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => { updateParallax(); scrollFrame = 0; });
    };

    if (finePointer) {
      root.classList.add("has-custom-cursor");
      document.addEventListener("pointermove", updatePointer, { passive: true });
      document.addEventListener("pointermove", updatePreview, { passive: true });
      document.addEventListener("pointerover", onPointerOver, { passive: true });
      document.addEventListener("pointerout", onPointerOut, { passive: true });
    }
    if (!reduceMotion) {
      updateParallax();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }

    return () => {
      document.removeEventListener("pointermove", updatePointer);
      document.removeEventListener("pointermove", updatePreview);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      parallaxObserver?.disconnect();
      visibleParallaxTargets.clear();
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(scrollFrame);
      clearMagnet();
      clearTilt();
      clearPortrait();
      cursor?.classList.remove("is-active", "is-link");
      preview?.classList.remove("is-visible");
      root.classList.remove("has-custom-cursor");
    };
  }, [pathname]);

  if (pathname.startsWith("/admin") || pathname === "/maintenance") return null;
  return <>
    <IntroSequence />
    <ScrollProgress />
    <ProjectCursorPreview previewRef={previewRef} />
    <div className="custom-cursor" ref={cursorRef} aria-hidden="true"><span /></div>
    {!splashExcluded && <SplashCursor
      colors={["#B86446", "#8E462F", "#D29A82"]}
      rainbow={false}
      colorSpeed={0.12}
      intensity={0.65}
      size={0.72}
      force={0.72}
      swirl={2.2}
      trail={0.72}
      momentum={0.7}
      shading={0.55}
      quality="low"
      intro={false}
      clickSplash
      theme={theme}
      zIndex={28}
    />}
  </>;
}
