"use client";
import { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { m, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { storageKey } from "../../_lib/localize";
import { useLanguage } from "../languageContext";

interface Fridge3DProps {
  open: boolean;
  drawerOpen: boolean;
  onToggle: () => void;
  onToggleDrawer: () => void;
  itemCount: number;
  alertCount: number;
  freezerCount: number;
  children: ReactNode;
  freezer: ReactNode;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Fridge3D({
  open,
  drawerOpen,
  onToggle,
  onToggleDrawer,
  itemCount,
  alertCount,
  freezerCount,
  children,
  freezer,
}: Fridge3DProps) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const tilt = useMotionValue(0);
  const rotateY = useSpring(tilt, { stiffness: 70, damping: 18 });

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reduce || open) return;
    const rect = event.currentTarget.getBoundingClientRect();
    tilt.set(((event.clientX - rect.left) / rect.width - 0.5) * 8);
  };

  const onDoorKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!open && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onToggle();
    }
  };

  const fill = Math.min(itemCount / 40, 1);

  return (
    <div className="fx-stage" onPointerMove={onPointerMove} onPointerLeave={() => tilt.set(0)}>
      <div className="fx-controls">
        <button
          className={open ? "fx-pill on" : "fx-pill"}
          onClick={onToggle}
          aria-pressed={open}
          aria-label={open ? t("fridge.closeDoor") : t("fridge.openDoor")}
          title={open ? t("fridge.closeDoor") : t("fridge.openDoor")}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {open ? <path d="M6 3h12v18H6zM9 10v4" /> : <path d="M6 3h8l4 2v16l-4-2H6zM11 11v3" />}
          </svg>
          <span>{t("storage.Fridge")}</span>
        </button>
        <button
          className={drawerOpen ? "fx-pill on" : "fx-pill"}
          onClick={onToggleDrawer}
          aria-pressed={drawerOpen}
          aria-label={drawerOpen ? t("fridge.closeDrawer") : t("fridge.openDrawer")}
          title={drawerOpen ? t("fridge.closeDrawer") : t("fridge.openDrawer")}
        >
          <span aria-hidden>❄️</span>
          <span>{freezerCount}</span>
        </button>
      </div>

      <m.div className="fx-tilt" style={{ rotateY }}>
        <m.div
          className="fx-fridge"
          initial={false}
          animate={{ rotateY: open ? 0 : 9, rotateX: open ? 0 : 2 }}
          transition={reduce ? { duration: 0 } : { duration: 1, ease: EASE }}
        >
          <span className="fx-side" aria-hidden />

          <div className="fx-upper">
            <div className="fx-cavity">
              {children}
              <m.span
                className="fx-dark"
                aria-hidden
                initial={false}
                animate={{ opacity: open ? [0.5, 0.1, 0.35, 0] : 0.5 }}
                transition={open && !reduce ? { duration: 0.7, times: [0, 0.3, 0.45, 1], delay: 0.2 } : { duration: reduce ? 0 : 0.4 }}
              />
            </div>

            <m.div
              className={open ? "fx-door is-open" : "fx-door"}
              role="button"
              tabIndex={open ? -1 : 0}
              aria-label={t("fridge.openDoor")}
              aria-hidden={open}
              onClick={() => !open && onToggle()}
              onKeyDown={onDoorKey}
              style={{ z: 2 }}
              initial={false}
              animate={{ rotateY: open ? 108 : 0 }}
              transition={reduce ? { duration: 0 } : open ? { type: "spring", stiffness: 48, damping: 13, mass: 1.2 } : { type: "spring", stiffness: 90, damping: 16 }}
            >
              <div className="fx-door-front">
                <span className="fx-handle" aria-hidden />
                <div className="fx-display" aria-hidden>
                  <div className="fx-temp"><span className="fx-ico">▤</span>3<sup>°C</sup></div>
                  <i className="fx-rule" />
                  <div className="fx-temp"><span className="fx-ico">❄</span>-18<sup>°C</sup></div>
                  <span className="fx-meter"><i style={{ width: `${fill * 100}%` }} /></span>
                  <span className="fx-stat">{t("fridge.items", { count: itemCount })}{alertCount > 0 && ` · ⚠ ${alertCount}`}</span>
                </div>
                <span className="fx-hint" aria-hidden>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11V5a2 2 0 0 1 4 0v5l4 .6a2 2 0 0 1 1.7 2.3l-.8 5A2 2 0 0 1 16 20h-5.2a2 2 0 0 1-1.6-.8L6 15" /></svg>
                </span>
              </div>
              <div className="fx-door-back" aria-hidden><i /><i /><i /></div>
              <span className="fx-door-edge" aria-hidden />
            </m.div>
          </div>

          <div className="fx-lower">
            <m.div
              className="fx-bin"
              initial={false}
              animate={{ height: drawerOpen ? "auto" : 0, opacity: drawerOpen ? 1 : 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.55, ease: EASE }}
            >
              <div className="fx-bin-inner">{freezer}</div>
            </m.div>
            <button className="fx-drawer" onClick={onToggleDrawer} aria-expanded={drawerOpen}>
              <span className="fx-drawer-handle" aria-hidden />
              <span className="fx-drawer-label">{t(storageKey("Freezer"))} · {freezerCount}</span>
            </button>
          </div>
        </m.div>
      </m.div>
      <span className="fx-floor" aria-hidden />
    </div>
  );
}
