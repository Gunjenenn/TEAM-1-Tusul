"use client";
import { useId, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "motion/react";
import { foodEmoji } from "../_lib/foodVisual";
import { foodCutout, recipePhoto } from "../_lib/foodPhotos";
import { formatAmount, ingredientName } from "../_lib/localize";
import { Recipe, RecipeMatch } from "../_lib/types";
import { useLanguage } from "./languageContext";

const MAX_LAYERS = 9;
const SINGLE_PIECE = new Set(["🥛", "💧", "🧂", "🫒", "🍯", "🧈", "🍵", "🧃", "🥣", "🍦", "🥫", "🌾", "🍚"]);
const PIECES = [
  { x: -34, y: 6, r: -18, s: 0.85 },
  { x: 0, y: -4, r: 6, s: 1 },
  { x: 34, y: 4, r: 22, s: 0.9 },
];

/* ───────── Bowl art: real photo when available, otherwise a rendered clay pot ───────── */
export function BowlArt({ recipe, priority = false }: { recipe: Recipe; priority?: boolean }) {
  const photo = recipePhoto(recipe);
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const garnish = recipe.ingredients.slice(0, 4).map((item) => foodEmoji(item.ingredient));
  const isDairy = recipe.category === "dairy";

  if (photo) {
    return (
      <div className="bowl-photo">
        <Image src={photo} alt="" fill sizes="(max-width: 700px) 100vw, 560px" priority={priority} />
      </div>
    );
  }

  const id = (name: string) => `${name}-${rawId}`;
  return (
    <svg className="bowl-svg" viewBox="0 0 240 160" aria-hidden>
      <defs>
        <linearGradient id={id("clay")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b48a66" />
          <stop offset="0.45" stopColor="#7a5236" />
          <stop offset="1" stopColor="#2c1b10" />
        </linearGradient>
        <linearGradient id={id("rim")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9a27c" />
          <stop offset="1" stopColor="#6d4a31" />
        </linearGradient>
        <radialGradient id={id("broth")} cx="0.45" cy="0.35" r="0.75">
          <stop offset="0" stopColor={isDairy ? "#fffaf0" : "#f0b266"} />
          <stop offset="0.6" stopColor={isDairy ? "#f1e2c2" : "#c7702c"} />
          <stop offset="1" stopColor={isDairy ? "#cdb68a" : "#7a3a12"} />
        </radialGradient>
        <radialGradient id={id("board")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <pattern id={id("speck")} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="3" r="0.7" fill="rgba(30,18,10,.35)" />
          <circle cx="7" cy="7" r="0.5" fill="rgba(255,235,210,.18)" />
        </pattern>
      </defs>
      <ellipse cx="120" cy="146" rx="118" ry="14" fill={`url(#${id("board")})`} />
      <path d="M10 70 q-10 2 -8 12 q3 8 14 4" fill="#5e3e28" />
      <path d="M230 70 q10 2 8 12 q-3 8 -14 4" fill="#5e3e28" />
      <path d="M14 66 C14 122 58 146 120 146 C182 146 226 122 226 66 Z" fill={`url(#${id("clay")})`} />
      <path d="M14 66 C14 122 58 146 120 146 C182 146 226 122 226 66 Z" fill={`url(#${id("speck")})`} />
      <path d="M30 82 C36 112 62 128 96 134" stroke="rgba(255,236,210,.22)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="120" cy="66" rx="106" ry="27" fill={`url(#${id("rim")})`} />
      <ellipse cx="120" cy="64" rx="104" ry="25" fill="none" stroke="rgba(255,240,220,.35)" strokeWidth="1.2" />
      <ellipse cx="120" cy="68" rx="95" ry="21" fill="#3b2516" />
      <ellipse cx="120" cy="71" rx="90" ry="18" fill={`url(#${id("broth")})`} />
      {!isDairy && (
        <g fill="#4f8a3a" opacity="0.9">
          <path d="M62 70 q6 -7 13 -1 q-6 5 -13 1z" />
          <path d="M150 64 q7 -6 12 1 q-7 4 -12 -1z" />
          <path d="M104 78 q5 -6 11 -1 q-5 5 -11 1z" />
          <path d="M176 76 q6 -5 11 0 q-6 4 -11 0z" />
        </g>
      )}
      <ellipse cx="88" cy="64" rx="16" ry="3" fill="rgba(255,255,255,.28)" />
      <ellipse cx="146" cy="74" rx="9" ry="2" fill="rgba(255,255,255,.2)" />
      {garnish.map((emoji, i) => (
        <text key={i} x={70 + i * 34} y={78 - (i % 2) * 7} fontSize="22" textAnchor="middle">{emoji}</text>
      ))}
    </svg>
  );
}

/* ───────── Exploded hero (detail page) ───────── */
export default function ExplodedBowl({ match }: { match: RecipeMatch }) {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const pointerType = useRef("mouse");
  const { recipe, checkedIngredients } = match;

  const layers = checkedIngredients.slice(0, MAX_LAYERS).map((checked) => {
    const ingredient = checked.recipeIngredient.ingredient;
    const emoji = foodEmoji(ingredient);
    const alternatives = checked.recipeIngredient.alternatives
      .map((alternative) => ingredientName(alternative, language))
      .filter((name) => name !== ingredientName(ingredient, language));
    return {
      id: checked.recipeIngredient._id,
      emoji,
      cutout: foodCutout(ingredient),
      pieces: SINGLE_PIECE.has(emoji) ? [PIECES[1]] : PIECES,
      label: ingredientName(ingredient, language),
      sub: alternatives.length
        ? alternatives.slice(0, 2).join(", ")
        : checked.recipeIngredient.quantity === null
          ? t("recipe.toTaste")
          : formatAmount(checked.recipeIngredient.quantity, checked.recipeIngredient.unit, language),
      have: checked.status === "available",
    };
  });
  const extra = checkedIngredients.length - layers.length;
  const hasPhoto = recipePhoto(recipe) !== null;
  // Photos show ingredients falling top→bottom in recipe order, so the first one sits highest.
  if (hasPhoto) layers.reverse();
  const rowHeight = 62 / Math.max(layers.length, 4);

  return (
    <div
      className={isOpen ? "bowl-hero open" : "bowl-hero"}
      tabIndex={0}
      role="button"
      aria-expanded={isOpen}
      aria-label={t("recipes.hoverHint")}
      onPointerDown={(event) => (pointerType.current = event.pointerType)}
      onPointerEnter={(event) => event.pointerType === "mouse" && setIsOpen(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setIsOpen(false)}
      onClick={() => pointerType.current !== "mouse" && setIsOpen((open) => !open)}
      onFocus={() => setIsOpen(true)}
      onBlur={() => setIsOpen(false)}
    >
      <div className="bowl-scene" aria-hidden />

      <AnimatePresence>
        {isOpen &&
          layers.map((layer, i) => {
            const side = i % 2 === 0 ? "left" : "right";
            const delay = 0.04 + i * 0.07;
            return (
              <m.div
                key={layer.id}
                className={`bowl-layer ${side}`}
                style={{ bottom: `${33 + i * rowHeight}%`, height: `${rowHeight}%` }}
                initial={{ opacity: 0, y: 60, scale: 0.5 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 40, scale: 0.6, transition: { duration: 0.18, delay: (layers.length - i) * 0.025 } }}
                transition={{ type: "spring", stiffness: 210, damping: 20, delay }}
              >
                <span className="bowl-label-cell left-cell">
                  {side === "left" && <Label text={layer.label} sub={layer.sub} have={layer.have} side="left" delay={delay + 0.12} />}
                </span>
                <span className="bowl-food">
                  {hasPhoto ? null : layer.cutout ? (
                    <Image src={layer.cutout} alt="" width={120} height={80} className="bowl-cutout" />
                  ) : (
                    layer.pieces.map((piece, p) => (
                      <span
                        key={p}
                        className="bowl-piece"
                        style={{ transform: `translate(${piece.x}%, ${piece.y}%) rotate(${piece.r}deg) scale(${piece.s})` }}
                      >
                        {layer.emoji}
                      </span>
                    ))
                  )}
                </span>
                <span className="bowl-label-cell right-cell">
                  {side === "right" && <Label text={layer.label} sub={layer.sub} have={layer.have} side="right" delay={delay + 0.12} />}
                </span>
              </m.div>
            );
          })}
      </AnimatePresence>

      <m.div
        className="bowl-pot"
        animate={hasPhoto ? { scale: isOpen ? 1 : 1.55, y: "0%" } : isOpen ? { scale: 0.86, y: "6%" } : { scale: 1, y: "0%" }}
        transition={hasPhoto ? { duration: 0.7, ease: [0.22, 1, 0.36, 1] } : { type: "spring", stiffness: 200, damping: 24 }}
      >
        <span className="bowl-steam" aria-hidden><i /><i /><i /></span>
        <BowlArt recipe={recipe} priority />
      </m.div>

      <AnimatePresence>
        {isOpen && extra > 0 && (
          <m.span className="bowl-more" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>+{extra}</m.span>
        )}
      </AnimatePresence>
      <span className="bowl-hint">{t("recipes.hoverHint")}</span>
    </div>
  );
}

function Label({ text, sub, have, side, delay }: { text: string; sub: string; have: boolean; side: "left" | "right"; delay: number }) {
  const line = (
    <m.i className="bowl-line" style={{ originX: side === "left" ? 1 : 0 }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay, duration: 0.35 }} />
  );
  return (
    <span className={`bowl-label ${side}`}>
      {side === "right" && line}
      <m.span
        className="bowl-text-wrap"
        initial={{ opacity: 0, x: side === "left" ? -10 : 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: delay + 0.12, duration: 0.3 }}
      >
        <span className={have ? "bowl-text have" : "bowl-text"}>{have && "✓ "}{text}</span>
        <span className="bowl-sub">{sub}</span>
      </m.span>
      {side === "left" && line}
    </span>
  );
}
