"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  RepeatWrapping,
  Scene,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { animate } from "motion";

interface FridgeSceneProps {
  label: string;
  openRequest: number;
  onReady: () => void;
  onOpenStart: () => void;
  onOpened: () => void;
  onError: () => void;
}

const W = 2;
const H = 3.7;
const D = 1.25;
const T = 0.05;
const DOOR_W = W / 2 - 0.008;
const DOOR_H = H - 0.24;
const DOOR_Y = 0.11;
const DOOR_T = 0.1;
const OPEN_ANGLE = 1.95;
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")!];
}

function toTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function brushedTexture(): Texture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#d3d7dc";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const g = (188 + Math.random() * 56) | 0;
    ctx.fillStyle = `rgba(${g},${g + 3},${g + 7},0.35)`;
    ctx.fillRect(Math.random() * 256, 0, 1, 256);
  }
  const texture = toTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

function emojiTexture(emoji: string, size = 128): Texture {
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.font = `${size * 0.78}px ${EMOJI_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = size * 0.06;
  ctx.shadowOffsetY = size * 0.04;
  ctx.fillText(emoji, size / 2, size / 2 + size * 0.04);
  return toTexture(canvas);
}

function noteTexture(label: string): Texture {
  const [canvas, ctx] = makeCanvas(320, 260);
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "#f4eee5";
  ctx.fillRect(16, 26, 288, 218);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "rgba(232,210,160,0.9)";
  ctx.fillRect(118, 10, 84, 34);

  const colors = ["#e2725b", "#6fa357", "#c79a2e", "#8e6fbf", "#4f8fc0", "#d4688f"];
  const words = label.split(" ");
  const half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half).join(" "), words.slice(half).join(" ")].filter(Boolean);
  ctx.font = "bold 46px Georgia, serif";
  ctx.textBaseline = "middle";
  lines.forEach((line, lineIndex) => {
    const chars = [...line];
    const total = chars.reduce((sum, char) => sum + ctx.measureText(char).width + 2, 0);
    const scale = Math.min(1, 260 / total);
    let x = 160 - (total * scale) / 2;
    const y = lines.length === 1 ? 135 : 100 + lineIndex * 74;
    chars.forEach((char, i) => {
      const w = (ctx.measureText(char).width + 2) * scale;
      ctx.save();
      ctx.translate(x + w / 2, y + Math.sin(i * 1.7) * 5);
      ctx.rotate(Math.sin(i * 2.3) * 0.16);
      ctx.scale(scale, scale);
      ctx.fillStyle = colors[(i + lineIndex * 3) % colors.length];
      ctx.textAlign = "center";
      ctx.fillText(char, 0, 0);
      ctx.restore();
      x += w;
    });
  });
  return toTexture(canvas);
}

function shadowTexture(): Texture {
  const [canvas, ctx] = makeCanvas(256, 128);
  const gradient = ctx.createRadialGradient(128, 64, 8, 128, 64, 128);
  gradient.addColorStop(0, "rgba(20,25,30,0.45)");
  gradient.addColorStop(1, "rgba(20,25,30,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 128);
  return toTexture(canvas);
}

function drawDisplay(ctx: CanvasRenderingContext2D, now: Date) {
  ctx.clearRect(0, 0, 256, 128);
  const gradient = ctx.createLinearGradient(0, 0, 0, 128);
  gradient.addColorStop(0, "#232a31");
  gradient.addColorStop(1, "#0c0f12");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(4, 4, 248, 120, 16);
  else ctx.rect(4, 4, 248, 120);
  ctx.fill();

  ctx.fillStyle = "#7f8b96";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FREEZER", 64, 26);
  ctx.fillText("FRIDGE", 192, 26);

  ctx.fillStyle = "#9fe7ff";
  ctx.font = "700 38px ui-monospace, Menlo, monospace";
  ctx.fillText("-18°", 64, 64);
  ctx.fillText("3°", 192, 64);

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  ctx.fillStyle = "#e9f3f8";
  ctx.font = "600 24px ui-monospace, Menlo, monospace";
  ctx.fillText(`${hh}${now.getSeconds() % 2 ? ":" : " "}${mm}`, 128, 104);
}

export default function FridgeScene({ label, openRequest, onReady, onOpenStart, onOpened, onError }: FridgeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<() => void>(() => {});
  const callbacks = useRef({ onReady, onOpenStart, onOpened, onError, label });
  useLayoutEffect(() => {
    callbacks.current = { onReady, onOpenStart, onOpened, onError, label };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: WebGLRenderer;
    try {
      const dpr = window.devicePixelRatio || 1;
      renderer = new WebGLRenderer({ antialias: dpr < 2, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(dpr, 1.75));
    } catch {
      callbacks.current.onError();
      return;
    }
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y";
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    scene.environment = environment;
    scene.add(new AmbientLight(0xffffff, 0.35));
    const sun = new DirectionalLight(0xffffff, 1.3);
    sun.position.set(3, 5, 6);
    scene.add(sun);

    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    const fridge = new Group();
    scene.add(fridge);

    // Materials
    const metal = new MeshStandardMaterial({ color: 0xdfe2e6, map: brushedTexture(), metalness: 0.75, roughness: 0.33 });
    const liner = new MeshStandardMaterial({ color: 0xf6f8fa, roughness: 0.55, emissive: new Color(0xe8f1ff), emissiveIntensity: 0.05 });
    const gasket = new MeshStandardMaterial({ color: 0x2b2f34, roughness: 0.8 });
    const chrome = new MeshStandardMaterial({ color: 0xf2f4f6, metalness: 1, roughness: 0.12 });
    const glass = new MeshStandardMaterial({ color: 0xdff0f7, transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false });

    // Cabinet (hollow so the interior is visible when doors open)
    const box = (w: number, h: number, d: number, x: number, y: number, z: number, mats: Material | Material[]) => {
      const mesh = new Mesh(new BoxGeometry(w, h, d), mats);
      mesh.position.set(x, y, z);
      fridge.add(mesh);
      return mesh;
    };
    const faces = (inner: number, front = true) => {
      const mats: Material[] = [metal, metal, metal, metal, front ? gasket : metal, metal];
      mats[inner] = liner;
      return mats;
    };
    box(T, H, D, -W / 2 + T / 2, 0, 0, faces(0));
    box(T, H, D, W / 2 - T / 2, 0, 0, faces(1));
    box(W, T, D, 0, H / 2 - T / 2, 0, faces(3));
    box(W, T, D, 0, -H / 2 + T / 2, 0, faces(2));
    box(W, H, T, 0, 0, -D / 2 + T / 2, faces(4, false));
    box(0.04, H - 2 * T, D - T, 0, 0, T / 2, liner);
    box(W - 0.04, 0.2, 0.06, 0, -H / 2 + 0.12, D / 2 - 0.02, gasket);

    const innerW = W / 2 - T - 0.03;
    const shelfD = D - T - 0.12;
    [-1, 1].forEach((side) => {
      const levels = side < 0 ? [1.05, 0.35, -0.35, -1.05] : [0.95, 0.2, -0.55];
      levels.forEach((y) => {
        box(innerW, 0.025, shelfD, (side * W) / 4, y, T / 2 - 0.05, glass);
        box(innerW, 0.03, 0.02, (side * W) / 4, y, D / 2 - 0.13, chrome);
      });
    });
    box(innerW, 0.5, shelfD, W / 4, -1.25, T / 2 - 0.05, glass);

    const foods: [string, number, number][] = [
      ["🥛", 0.25, 1.17], ["🧀", 0.7, 1.12], ["🥚", 0.45, 0.42], ["🍅", 0.8, 0.38],
      ["🥬", 0.3, -0.33], ["🍎", 0.72, -0.38], ["🥕", 0.5, -1.2],
      ["🍦", -0.7, 1.22], ["🥩", -0.35, 0.52], ["🧊", -0.65, -0.18], ["🍗", -0.4, -0.88],
    ];
    foods.forEach(([emoji, x, y]) => {
      const sprite = new Sprite(new SpriteMaterial({ map: emojiTexture(emoji), depthWrite: false }));
      sprite.scale.set(0.34, 0.34, 1);
      sprite.position.set(x, y, 0.1);
      fridge.add(sprite);
    });

    // Doors
    const doorGeometry = new RoundedBoxGeometry(DOOR_W, DOOR_H, DOOR_T, 3, 0.035);
    const makeDoor = (side: -1 | 1) => {
      const pivot = new Group();
      pivot.position.set((side * W) / 2, DOOR_Y, D / 2);
      const cx = (-side * DOOR_W) / 2;
      const door = new Mesh(doorGeometry, metal);
      door.position.set(cx, 0, DOOR_T / 2);
      pivot.add(door);

      const inner = new Mesh(new PlaneGeometry(DOOR_W - 0.08, DOOR_H - 0.08), liner);
      inner.rotation.y = Math.PI;
      inner.position.set(cx, 0, -0.001);
      pivot.add(inner);
      [0.7, -0.3, -1.1].forEach((y) => {
        const bin = new Mesh(new BoxGeometry(DOOR_W - 0.18, 0.16, 0.16), glass);
        bin.position.set(cx, y, -0.09);
        pivot.add(bin);
      });

      const hx = cx + (side < 0 ? 1 : -1) * (DOOR_W / 2 - 0.12);
      const handle = new Mesh(new CylinderGeometry(0.035, 0.035, 1.7, 16), chrome);
      handle.position.set(hx, 0.15, DOOR_T + 0.09);
      pivot.add(handle);
      [0.9, -0.6].forEach((y) => {
        const standoff = new Mesh(new BoxGeometry(0.05, 0.06, 0.09), chrome);
        standoff.position.set(hx, y + 0.15, DOOR_T + 0.045);
        pivot.add(standoff);
      });

      const sticker = (texture: Texture, w: number, h: number, x: number, y: number, rotation = 0) => {
        const material = new MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.55, alphaTest: 0.05, depthWrite: false });
        const mesh = new Mesh(new PlaneGeometry(w, h), material);
        mesh.position.set(cx + x, y, DOOR_T + 0.004);
        mesh.rotation.z = rotation;
        pivot.add(mesh);
        return mesh;
      };
      fridge.add(pivot);
      return { pivot, sticker, cx };
    };

    const left = makeDoor(-1);
    const right = makeDoor(1);

    const [displayCanvas, displayCtx] = makeCanvas(256, 128);
    drawDisplay(displayCtx, new Date());
    const displayTexture = toTexture(displayCanvas);
    const display = new Mesh(new PlaneGeometry(0.64, 0.32), new MeshBasicMaterial({ map: displayTexture, transparent: true, toneMapped: false }));
    display.position.set(left.cx - 0.08, 0.62, DOOR_T + 0.004);
    left.pivot.add(display);

    left.sticker(emojiTexture("⭐"), 0.26, 0.26, -0.28, 1.15, 0.3);
    left.sticker(emojiTexture("🍅"), 0.34, 0.34, 0.08, 0.98);
    left.sticker(emojiTexture("🌞"), 0.24, 0.24, 0.1, 0.0);
    left.sticker(emojiTexture("🍓"), 0.26, 0.26, -0.25, -0.45, -0.3);
    left.sticker(emojiTexture("❤️"), 0.2, 0.2, 0.12, -0.85, 0.2);
    left.sticker(emojiTexture("🍎"), 0.3, 0.3, -0.12, -1.25);
    right.sticker(noteTexture(callbacks.current.label), 0.78, 0.63, 0.06, 0.82, -0.07);
    right.sticker(emojiTexture("✨"), 0.26, 0.26, 0.36, 1.25, 0.2);
    right.sticker(emojiTexture("🍎"), 0.36, 0.36, 0.02, 0.0);
    right.sticker(emojiTexture("🐞"), 0.2, 0.2, 0.34, 0.2, 0.5);
    right.sticker(emojiTexture("🍋"), 0.26, 0.26, -0.02, -0.62, -0.2);
    right.sticker(emojiTexture("🌼"), 0.22, 0.22, 0.3, -0.95);

    const floor = new Mesh(new PlaneGeometry(3.4, 1.7), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -H / 2 - 0.002, 0.2);
    fridge.add(floor);

    // Rendering on demand
    let frame = 0;
    let visible = true;
    let opened = false;
    let baseZ = 9;
    const target = { rotY: 0, rotX: 0, peekL: 0, peekR: 0 };
    const render = () => renderer.render(scene, camera);

    const tick = () => {
      frame = 0;
      if (opened) return;
      const k = 0.14;
      fridge.rotation.y += (target.rotY - fridge.rotation.y) * k;
      fridge.rotation.x += (target.rotX - fridge.rotation.x) * k;
      left.pivot.rotation.y += (-target.peekL - left.pivot.rotation.y) * k;
      right.pivot.rotation.y += (target.peekR - right.pivot.rotation.y) * k;
      render();
      const moving =
        Math.abs(target.rotY - fridge.rotation.y) +
          Math.abs(target.rotX - fridge.rotation.x) +
          Math.abs(-target.peekL - left.pivot.rotation.y) +
          Math.abs(target.peekR - right.pivot.rotation.y) >
        0.0005;
      if (moving) requestRender();
    };
    const requestRender = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const fit = () => {
      const { clientWidth: width, clientHeight: height } = container;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      baseZ = Math.max((H + 0.8) / (2 * tan), (W + 1) / (2 * tan * camera.aspect));
      if (!opened) camera.position.set(0, 0.05, baseZ);
      camera.updateProjectionMatrix();
      render();
    };

    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    intersectionObserver.observe(container);

    fit();
    callbacks.current.onReady();

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    fridge.position.y = -0.2;
    fridge.rotation.y = -0.35;
    const intro = animate(0, 1, {
      duration: reduceMotion ? 0.01 : 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (p) => {
        if (opened) return;
        fridge.position.y = -0.2 * (1 - p);
        fridge.rotation.y = -0.35 * (1 - p) + target.rotY * p;
        render();
      },
    });

    const clock = window.setInterval(() => {
      if (!visible || document.hidden || opened) return;
      drawDisplay(displayCtx, new Date());
      displayTexture.needsUpdate = true;
      requestRender();
    }, 1000);

    // Interaction
    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const pick = (event: PointerEvent): Object3D | undefined => {
      const rect = container.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects([left.pivot, right.pivot], true)[0]?.object;
    };
    const sideOf = (object?: Object3D) => (!object ? 0 : object.parent === left.pivot ? -1 : 1);

    let moveQueued = false;
    const onMove = (event: PointerEvent) => {
      if (opened || event.pointerType !== "mouse" || moveQueued) return;
      moveQueued = true;
      requestAnimationFrame(() => {
        moveQueued = false;
        const rect = container.getBoundingClientRect();
        target.rotY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.4;
        target.rotX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.12;
        const side = sideOf(pick(event));
        target.peekL = side === -1 ? 0.09 : 0;
        target.peekR = side === 1 ? 0.09 : 0;
        container.style.cursor = side ? "pointer" : "default";
        requestRender();
      });
    };
    const onLeave = () => {
      Object.assign(target, { rotY: 0, rotX: 0, peekL: 0, peekR: 0 });
      requestRender();
    };

    let openAnimation: { stop: () => void } | null = null;
    const open = () => {
      if (opened) return;
      opened = true;
      intro.stop();
      container.style.cursor = "default";
      callbacks.current.onOpenStart();
      const startZ = camera.position.z;
      const startRotY = fridge.rotation.y;
      const startRotX = fridge.rotation.x;
      const startL = left.pivot.rotation.y;
      const startR = right.pivot.rotation.y;
      const endZ = D / 2 + 1.5;
      openAnimation = animate(0, 1, {
        duration: reduceMotion ? 0.2 : 1.3,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (p) => {
          const door = Math.min(1, p * 1.3);
          const cam = Math.max(0, (p - 0.25) / 0.75);
          left.pivot.rotation.y = startL + (-OPEN_ANGLE - startL) * door;
          right.pivot.rotation.y = startR + (OPEN_ANGLE - startR) * door;
          liner.emissiveIntensity = 0.05 + door * 0.6;
          fridge.rotation.y = startRotY * (1 - p);
          fridge.rotation.x = startRotX * (1 - p);
          camera.position.z = startZ + (endZ - startZ) * cam * cam;
          camera.position.y = 0.05 + 0.15 * cam;
          render();
        },
        onComplete: () => callbacks.current.onOpened(),
      });
    };
    openRef.current = open;

    const onClick = (event: PointerEvent) => {
      if (sideOf(pick(event))) open();
    };

    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    container.addEventListener("pointerup", onClick);

    return () => {
      openRef.current = () => {};
      intro.stop();
      openAnimation?.stop();
      cancelAnimationFrame(frame);
      window.clearInterval(clock);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointerup", onClick);
      const geometries = new Set<BufferGeometry>();
      const materials = new Set<Material>();
      scene.traverse((object) => {
        const mesh = object as Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => materials.add(m));
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => {
        (m as MeshStandardMaterial).map?.dispose();
        m.dispose();
      });
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (openRequest > 0) openRef.current();
  }, [openRequest]);

  return <div ref={containerRef} className="fridge-canvas" style={{ position: "absolute", inset: 0, overflow: "hidden" }} />;
}
