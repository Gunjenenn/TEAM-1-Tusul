"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { recipePhoto } from "../_lib/foodPhotos";
import { recipeName } from "../_lib/localize";
import { Recipe } from "../_lib/types";
import { useLanguage } from "./languageContext";

const INTERVAL = 4000;

export default function HeroPlate({ recipes, readyCount }: { recipes: Recipe[]; readyCount: number }) {
  const { language, t } = useLanguage();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = recipes.length;
  const active = index < count ? index : 0;

  useEffect(() => {
    if (count < 2 || paused || reduce) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => window.clearInterval(id);
  }, [count, paused, reduce]);

  if (count === 0) return null;
  const recipe = recipes[active];
  const photo = recipePhoto(recipe);
  const go = (step: number) => setIndex((active + step + count) % count);

  return (
    <LazyMotion features={domAnimation}>
      <div className="hero-plate-wrap" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        <Link href={`/recipes/${recipe._id}`} className="hero-plate" aria-label={recipeName(recipe, language)}>
          <span className="plate-glow" aria-hidden />
          <span className="plate">
            <AnimatePresence initial={false}>
              <m.span
                key={recipe._id}
                className="plate-slide"
                initial={{ opacity: 0, rotate: -25, scale: 1.08 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 25, scale: 0.94 }}
                transition={{ duration: reduce ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                {photo ? (
                  <Image src={photo} alt="" fill sizes="(max-width: 900px) 80vw, 460px" priority={active === 0} />
                ) : (
                  <span className="plate-emoji" aria-hidden>🍲</span>
                )}
              </m.span>
            </AnimatePresence>
          </span>
          <span className="plate-badge">
            <svg viewBox="0 0 100 100" aria-hidden>
              <defs><path id="badge-circle" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs>
              <text><textPath href="#badge-circle">{`${t("dashboard.ready")} · ${t("dashboard.ready")} · ${t("dashboard.ready")} · `}</textPath></text>
            </svg>
            <b>{readyCount}</b>
          </span>
        </Link>

        <div className="plate-caption">
          {count > 1 && <button className="plate-arrow" onClick={() => go(-1)} aria-label="←">‹</button>}
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={recipe._id}
              className="plate-name"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
            >
              {recipeName(recipe, language)}
            </m.span>
          </AnimatePresence>
          {count > 1 && <button className="plate-arrow" onClick={() => go(1)} aria-label="→">›</button>}
        </div>

        {count > 1 && (
          <div className="plate-dots" role="tablist">
            {recipes.map((item, i) => (
              <button
                key={item._id}
                role="tab"
                aria-selected={i === active}
                aria-label={recipeName(item, language)}
                className={i === active ? "plate-dot on" : "plate-dot"}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        )}
      </div>
    </LazyMotion>
  );
}
