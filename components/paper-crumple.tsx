"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import "./paper-crumple.css";

type PaperCrumpleProps = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  sceneHeight?: number;
  imageFit?: "cover" | "contain";
  crumpleAmount?: number;
  releaseDuration?: number;
  paperColor?: string;
  foldCount?: number;
  wrinkleDepth?: number;
  className?: string;
  style?: CSSProperties;
};

export default function PaperCrumple({
  src,
  alt = "Crumplable image",
  width = 320,
  height = 400,
  sceneHeight = 560,
  imageFit = "cover",
  crumpleAmount = 0.85,
  releaseDuration = 0.4,
  paperColor = "#f4f0e8",
  foldCount = 6,
  wrinkleDepth = 0.65,
  className = "",
  style,
}: PaperCrumpleProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const optionsRef = useRef({ crumpleAmount, releaseDuration });

  useEffect(() => {
    optionsRef.current = { crumpleAmount, releaseDuration };
  }, [crumpleAmount, releaseDuration]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const hit = hitRef.current;
    if (!root || !canvas || !hit) return;

    queueMicrotask(() => setStatus("loading"));
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      queueMicrotask(() => setStatus("error"));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 5;

    const geometry = new THREE.PlaneGeometry(1, 1, 32, 40);
    const frontMaterial = new THREE.MeshStandardMaterial({
      side: THREE.FrontSide,
      roughness: 0.82,
      metalness: 0,
    });
    const backMaterial = new THREE.MeshStandardMaterial({
      side: THREE.BackSide,
      color: paperColor,
      roughness: 0.92,
    });
    const paper = new THREE.Group();
    const front = new THREE.Mesh(geometry, frontMaterial);
    const back = new THREE.Mesh(geometry, backMaterial);
    paper.add(front, back);
    scene.add(paper);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x77716b, 1.8));
    const light = new THREE.DirectionalLight(0xfffaf0, 2.2);
    light.position.set(-2.5, 4, 5);
    scene.add(light);

    const position = geometry.attributes.position;
    const base = new Float32Array(position.array as ArrayLike<number>);
    let held = false;
    let amount = 0;
    let targetAmount = 0;
    let pointerId: number | null = null;
    let frame = 0;
    let disposed = false;
    let lastTime = performance.now();
    let texture: THREE.Texture | null = null;

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const getScale = () => {
      const rect = root.getBoundingClientRect();
      return Math.min(1, (rect.width - 48) / width, (rect.height - 48) / height);
    };

    const deform = () => {
      const folds = Math.round(clamp(foldCount, 3, 16));
      const depth = clamp(wrinkleDepth, 0, 2);
      for (let index = 0; index < position.count; index += 1) {
        const baseIndex = index * 3;
        const x = base[baseIndex];
        const y = base[baseIndex + 1];
        const radial = 1 - amount;
        const first = Math.sin((x * folds + y * 1.7) * Math.PI) * amount * 0.13 * depth;
        const second = Math.cos((y * folds - x * 0.8) * Math.PI) * amount * 0.09 * depth;
        const edgeCurl = Math.pow(Math.abs(x), 5) * amount * 0.18;
        position.setXYZ(
          index,
          base[baseIndex] * (0.9 + radial * 0.1),
          base[baseIndex + 1] * (0.94 + radial * 0.06),
          first + second + edgeCurl,
        );
      }
      position.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
    };

    const render = (time: number) => {
      frame = 0;
      if (disposed) return;
      const dt = Math.min(0.04, (time - lastTime) / 1000);
      lastTime = time;
      const speed = held ? 1 / Math.max(0.06, 0.55) : 1 / Math.max(0.06, optionsRef.current.releaseDuration);
      amount += (targetAmount - amount) * (1 - Math.exp(-speed * 8 * dt));
      if (Math.abs(targetAmount - amount) < 0.001) amount = targetAmount;
      deform();
      renderer.render(scene, camera);
      if (amount !== targetAmount) wake();
    };

    const wake = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(render);
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const viewportWidth = Math.max(1, rect.width);
      const viewportHeight = Math.max(1, rect.height);
      const scale = getScale();
      camera.aspect = viewportWidth / viewportHeight;
      camera.position.z = viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      camera.updateProjectionMatrix();
      renderer.setSize(viewportWidth, viewportHeight, false);
      paper.scale.set(width * scale, height * scale, 1);
      wake();
    };

    const start = () => {
      held = true;
      targetAmount = clamp(optionsRef.current.crumpleAmount, 0, 1);
      hit.dataset.held = "true";
      hit.setAttribute("aria-pressed", "true");
      wake();
    };

    const finish = () => {
      if (!held) return;
      held = false;
      targetAmount = 0;
      hit.dataset.held = "false";
      hit.setAttribute("aria-pressed", "false");
      if (pointerId !== null && hit.hasPointerCapture(pointerId)) hit.releasePointerCapture(pointerId);
      pointerId = null;
      wake();
    };

    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      pointerId = event.pointerId;
      hit.setPointerCapture(event.pointerId);
      start();
    };

    const onPointerMove = (event: globalThis.PointerEvent) => {
      if (!held || event.pointerId !== pointerId) return;
      const rect = root.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.16;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.16;
      paper.position.x = clamp(x, -0.12, 0.12);
      paper.position.y = clamp(-y, -0.12, 0.12);
      paper.rotation.x = clamp(y * 0.5, -0.12, 0.12);
      paper.rotation.y = clamp(x * 0.5, -0.12, 0.12);
      wake();
    };

    const onPointerUp = (event: globalThis.PointerEvent) => {
      if (event.pointerId === pointerId) finish();
    };

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.key === " " || event.key === "Enter") && !held) {
        event.preventDefault();
        start();
      }
      if (event.key === "Escape") {
        event.preventDefault();
        held = false;
        targetAmount = 0;
        amount = 0;
        paper.position.set(0, 0, 0);
        paper.rotation.set(0, 0, 0);
        deform();
        wake();
      }
    };

    const onKeyUp = (event: globalThis.KeyboardEvent) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        finish();
      }
    };

    hit.addEventListener("pointerdown", onPointerDown as unknown as EventListener);
    hit.addEventListener("pointermove", onPointerMove as unknown as EventListener);
    hit.addEventListener("pointerup", onPointerUp as unknown as EventListener);
    hit.addEventListener("pointercancel", onPointerUp as unknown as EventListener);
    hit.addEventListener("keydown", onKeyDown as unknown as EventListener);
    hit.addEventListener("keyup", onKeyUp as unknown as EventListener);

    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();
    deform();

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      src,
      (loadedTexture) => {
        if (disposed) {
          loadedTexture.dispose();
          return;
        }
        texture = loadedTexture;
        loadedTexture.colorSpace = THREE.SRGBColorSpace;
        loadedTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

        const imageAspect = loadedTexture.image.width / loadedTexture.image.height;
        const targetAspect = width / height;
        let repeatX = 1;
        let repeatY = 1;
        if (imageFit === "cover") {
          if (imageAspect > targetAspect) repeatX = targetAspect / imageAspect;
          else repeatY = imageAspect / targetAspect;
        } else {
          if (imageAspect > targetAspect) repeatY = imageAspect / targetAspect;
          else repeatX = targetAspect / imageAspect;
        }
        loadedTexture.repeat.set(repeatX, repeatY);
        loadedTexture.offset.set((1 - repeatX) / 2, (1 - repeatY) / 2);
        frontMaterial.map = loadedTexture;
        frontMaterial.needsUpdate = true;
        setStatus("ready");
        wake();
      },
      undefined,
      () => setStatus("error"),
    );

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      hit.removeEventListener("pointerdown", onPointerDown as unknown as EventListener);
      hit.removeEventListener("pointermove", onPointerMove as unknown as EventListener);
      hit.removeEventListener("pointerup", onPointerUp as unknown as EventListener);
      hit.removeEventListener("pointercancel", onPointerUp as unknown as EventListener);
      hit.removeEventListener("keydown", onKeyDown as unknown as EventListener);
      hit.removeEventListener("keyup", onKeyUp as unknown as EventListener);
      texture?.dispose();
      geometry.dispose();
      frontMaterial.dispose();
      backMaterial.dispose();
      renderer.dispose();
    };
  }, [src, width, height, imageFit, foldCount, wrinkleDepth, paperColor]);

  return (
    <div
      ref={rootRef}
      className={`paper-crumple ${className}`.trim()}
      style={{ height: sceneHeight, ...style }}
      data-status={status}
    >
      <canvas ref={canvasRef} className="paper-crumple-canvas" aria-hidden="true" />
      {status !== "ready" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="paper-crumple-fallback" src={src} alt={alt} draggable={false} />
      )}
      <button
        ref={hitRef}
        type="button"
        className="paper-crumple-hit"
        disabled={status !== "ready"}
        aria-label={`${alt}. Maintenez pour froisser, relâchez pour déplier.`}
        aria-pressed="false"
      />
      <span className="paper-crumple-sr" role="status">
        {status === "loading" ? "Chargement de l’image interactive." : status === "error" ? "Effet 3D indisponible." : ""}
      </span>
    </div>
  );
}
