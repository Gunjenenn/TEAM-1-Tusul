"use client";
import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import {
  ACESFilmicToneMapping,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LatheGeometry,
  Material,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* A turned wooden Mongolian bowl (аяга) with a silver rim.
   Scroll progress (0→1) drives its pose; milk tea fills it near the end. */

const RIM_R = 1.16;
const RIM_Y = 0.82;
const BASE_Y = 0.2;
const THICK = 0.07;
const PI = Math.PI;

const outerR = (t: number) => 0.66 + (RIM_R - 0.66) * Math.sin((t * PI) / 2) ** 0.85;
const outerY = (t: number) => 0.14 + (RIM_Y - 0.14) * t;
const innerR = (y: number) => {
  const t = Math.min(1, Math.max(0, (y - BASE_Y) / (RIM_Y - 0.02 - BASE_Y)));
  return Math.max(0.001, (RIM_R - THICK) * Math.sin((t * PI) / 2) ** 0.55);
};

// Pose keyframes: [progress, rotX, rotY, rotZ, x, y, scale]
const KEYS: number[][] = [
  [0.0, 1.3, 0.0, 0.0, 0, -0.05, 1.0],
  [0.2, 0.95, 0.4, -0.1, 0, 0, 1.04],
  [0.3, 0.95 + PI * 0.5, 1.2, 0.35, 0, 0.1, 1.0],
  [0.42, 0.9 + PI, 1.6, 0.0, 0, 0.05, 0.95],
  [0.5, 0.85 + PI * 2, 2.0, 0.0, 0, 0, 1.0],
  [0.58, 0.7 + PI * 2, 2.2, 0.15, 1.35, -0.05, 0.9],
  [0.72, 0.6 + PI * 2, 2.6, 0.1, 1.35, -0.05, 0.9],
  [0.82, 0.62 + PI * 2, 3.1, 0.0, 0, -0.5, 0.9],
  [1.0, 0.7 + PI * 2, 3.4, 0.0, 0, -0.55, 0.92],
];

const smooth = (t: number) => t * t * (3 - 2 * t);
function pose(p: number) {
  const i = Math.max(0, KEYS.findIndex((k) => k[0] > p) - 1);
  const a = KEYS[Math.min(i, KEYS.length - 1)];
  const b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  const t = b[0] === a[0] ? 0 : smooth(Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))));
  return a.map((v, j) => v + (b[j] - v) * t);
}

function woodTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const g = c.getContext("2d")!;
  const base = g.createLinearGradient(0, 0, 0, c.height);
  base.addColorStop(0, "#5a5044");
  base.addColorStop(0.5, "#6b5f50");
  base.addColorStop(1, "#5e5346");
  g.fillStyle = base;
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 340; i++) {
    const y = Math.random() * c.height;
    const dark = Math.random() < 0.6;
    g.strokeStyle = dark ? `rgba(40,34,28,${0.08 + Math.random() * 0.22})` : `rgba(197,169,144,${0.05 + Math.random() * 0.14})`;
    g.lineWidth = 0.6 + Math.random() * 2.4;
    g.beginPath();
    const amp = 1 + Math.random() * 5;
    const freq = 2 + Math.floor(Math.random() * 4);
    const phase = Math.random() * PI * 2;
    for (let x = 0; x <= c.width; x += 8) {
      const yy = y + Math.sin((x / c.width) * PI * 2 * freq + phase) * amp;
      if (x === 0) g.moveTo(x, yy);
      else g.lineTo(x, yy);
    }
    g.stroke();
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

export default function BowlCanvas({ progress, onReady }: { progress: MotionValue<number>; onReady?: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    scene.environment = environment;

    const camera = new PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 0, 8.5);

    scene.add(new HemisphereLight("#f4f0e9", "#6b5f50", 0.45));
    const key = new DirectionalLight("#f4f0e9", 2.4);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new DirectionalLight("#c5a990", 1.2);
    rim.position.set(4, -1, -3);
    scene.add(rim);

    // geometry
    const pts: Vector2[] = [new Vector2(0.001, 0), new Vector2(0.55, 0), new Vector2(0.6, 0.02), new Vector2(0.63, 0.1), new Vector2(0.64, 0.13)];
    for (let i = 0; i <= 48; i++) pts.push(new Vector2(outerR(i / 48), outerY(i / 48)));
    pts.push(new Vector2(RIM_R - 0.012, RIM_Y + 0.02), new Vector2(RIM_R - THICK + 0.012, RIM_Y + 0.02));
    for (let i = 48; i >= 0; i--) {
      const y = BASE_Y + ((RIM_Y - BASE_Y) * i) / 48;
      pts.push(new Vector2(innerR(y), y));
    }
    const wood = woodTexture();
    const geometries: BufferGeometry[] = [];
    const materials: Material[] = [];
    const track = <G extends BufferGeometry, M extends Material>(g: G, m: M) => {
      geometries.push(g);
      materials.push(m);
      return new Mesh(g, m);
    };

    const bowl = track(
      new LatheGeometry(pts, 180),
      new MeshPhysicalMaterial({ map: wood, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.5, envMapIntensity: 0.45, side: DoubleSide }),
    );
    const silver = new MeshStandardMaterial({ color: "#ddd6cc", metalness: 1, roughness: 0.26 });
    materials.push(silver);
    const rimRing = new Mesh(new TorusGeometry(RIM_R - THICK / 2, 0.042, 24, 180), silver);
    rimRing.rotation.x = -PI / 2;
    rimRing.position.y = RIM_Y + 0.018;
    geometries.push(rimRing.geometry);
    const footRing = new Mesh(new TorusGeometry(0.625, 0.03, 16, 140), silver);
    footRing.rotation.x = -PI / 2;
    footRing.position.y = 0.07;
    geometries.push(footRing.geometry);
    const tea = track(
      new CircleGeometry(1, 120),
      new MeshPhysicalMaterial({ color: "#8a5530", roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.3 }),
    );
    tea.rotation.x = -PI / 2;
    tea.visible = false;

    const inner = new Group();
    inner.add(bowl, rimRing, footRing, tea);
    inner.position.y = -0.45;
    const pivot = new Group();
    pivot.add(inner);
    scene.add(pivot);

    // sizing
    let aspect = 1;
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      aspect = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // loop (only while on screen)
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    io.observe(host);

    let current = progress.get();
    let frame = 0;
    let readySent = false;
    const start = performance.now();
    const tick = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      current += (progress.get() - current) * 0.1;
      const t = (performance.now() - start) / 1000;
      const [, rx, ry, rz, x, y, s] = pose(current);
      const fit = Math.min(1, aspect / 0.95);
      pivot.rotation.set(rx + Math.sin(t * 0.8) * 0.03, ry + t * 0.05, rz);
      pivot.position.set(aspect > 1.1 ? x : 0, y + Math.sin(t * 1.1) * 0.04, 0);
      pivot.scale.setScalar(s * fit);
      key.position.x = -3 + 6 * current;

      const fill = smooth(Math.min(1, Math.max(0, (current - 0.74) / 0.24)));
      tea.visible = fill > 0.01;
      const teaY = BASE_Y + 0.02 + fill * (RIM_Y - 0.12 - BASE_Y);
      tea.position.y = teaY;
      tea.scale.setScalar(innerR(teaY) - 0.004);

      renderer.render(scene, camera);
      if (!readySent) {
        readySent = true;
        onReady?.();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onVisibility = () => {
      if (!document.hidden && !frame) frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
      io.disconnect();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      wood.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, onReady]);

  return <div ref={hostRef} className="bowl-canvas" aria-hidden />;
}
