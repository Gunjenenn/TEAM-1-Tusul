"use client";
import { useEffect, useRef } from "react";
import "./scrollBackdrop.css";

/*
  App-wide animated background (Oryzo style): warm light that drifts as you scroll.
  Writes --sp (smoothed page progress 0→1) and --sv (scroll speed 0→1) on the layer;
  the CSS turns those into blob movement and brightness.
*/
export default function ScrollBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let target = 0;
    let current = 0;
    let speed = 0;
    let lastY = window.scrollY;

    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? window.scrollY / max : 0;
    };
    const tick = () => {
      current += (target - current) * 0.07;
      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      speed += (Math.min(1, dy / 60) - speed) * 0.08;
      el.style.setProperty("--sp", current.toFixed(4));
      el.style.setProperty("--sv", speed.toFixed(3));
      frame = Math.abs(target - current) > 0.0004 || speed > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => {
      read();
      if (!frame) frame = requestAnimationFrame(tick);
    };

    read();
    current = target;
    el.style.setProperty("--sp", current.toFixed(4));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="backdrop" aria-hidden>
      <span className="bd-blob bd-a" />
      <span className="bd-blob bd-b" />
      <span className="bd-blob bd-c" />
      <span className="bd-vignette" />
      <span className="bd-grain" />
    </div>
  );
}
