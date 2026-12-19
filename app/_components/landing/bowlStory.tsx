"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { LazyMotion, MotionValue, domAnimation, m, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { useAuth } from "../authContext";
import { useLanguage } from "../languageContext";
import "./bowlStory.css";

/*
  Oryzo-style story: one 3D object (a wooden Mongolian аяга) pinned in the middle,
  turning and flipping as you scroll. Headlines blur in, paragraphs light up word by word,
  and at the end the bowl fills with milk tea.
*/

const BowlCanvas = dynamic(() => import("./bowlCanvas"), { ssr: false });

const COPY = {
  mn: {
    s1Title: ["ЗҮГЭЭР НЭГ", "АЯГА БИШ."],
    s1Text: "Энэ бол таны хөргөгч, таны жор, таны гэр бүлийн амт — бүгд нэг аяганд.",
    s2Title: "Хөргөгчөөс эхэлнэ",
    s2Tag: "ТАНИЙ МИНИЙ",
    s2Lines: ["ЮУ БАЙГААГАА СОНГО.", "БИД ЖОРЫГ НЬ ОЛНО.", "ЭЭЖ ЧИНЬ БАХАРХАНА."],
    s3Number: "36",
    s3Title: ["УЛАМЖЛАЛТ", "ЖОР."],
    s3Text: "Бууз, хуушуур, цуйван, таван цул — орц бүрийн хэмжээ, алхам бүрийн заавартай.",
    s4Title: "Аягаа дүүргэе.",
    s4Text: "Өнөөдөр юу хийхээ сонго.",
    seeRecipes: "Жор үзэх",
    openFridge: "Хөргөгч нээх",
    note: "* ХАЛУУН СҮҮТЭЙ ЦАЙТАЙ",
    scroll: "ДООШ ГҮЙЛГЭ",
  },
  en: {
    s1Title: ["NOT JUST", "A BOWL."],
    s1Text: "It's your fridge, your recipes and your family's flavour — all in one bowl.",
    s2Title: "Starts in your fridge",
    s2Tag: "TANII MINII",
    s2Lines: ["PICK WHAT YOU HAVE.", "WE FIND THE RECIPE.", "MOM WOULD BE PROUD."],
    s3Number: "36",
    s3Title: ["TRADITIONAL", "RECIPES."],
    s3Text: "Buuz, khuushuur, tsuivan, tavan tsul — every amount, every step, spelled out.",
    s4Title: "Let's fill your bowl.",
    s4Text: "Choose what to cook today.",
    seeRecipes: "See recipes",
    openFridge: "Open fridge",
    note: "* SERVED WITH HOT MILK TEA",
    scroll: "SCROLL TO CONTINUE",
  },
};

type P = MotionValue<number>;

/** Fades a block in and out. Offsets must stay within 0–1 and increase. */
function useBlock(p: P, input: number[], opacities: number[], ys: number[]) {
  const opacity = useTransform(p, input, opacities);
  const y = useTransform(p, input, ys);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return { opacity, y, pointerEvents };
}

/** One word that comes in from a blur. */
function BlurWord({ p, start, end, children }: { p: P; start: number; end: number; children: string }) {
  const blur = useTransform(p, [start, end], [14, 0]);
  const opacity = useTransform(p, [start, end], [0, 1]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  return <m.span className="bs-word" style={{ opacity, filter }}>{children}</m.span>;
}

function BlurLine({ p, text, from, to }: { p: P; text: string; from: number; to: number }) {
  const words = text.split(" ");
  const step = (to - from) / words.length;
  return (
    <>
      {words.map((word, i) => (
        <BlurWord key={i} p={p} start={from + i * step} end={from + (i + 1.6) * step}>{word}</BlurWord>
      ))}
    </>
  );
}

/** Paragraph whose words light up from grey to cream as you scroll. */
function ScrubWord({ p, start, end, children }: { p: P; start: number; end: number; children: string }) {
  const opacity = useTransform(p, [start, end], [0.22, 1]);
  return <m.span style={{ opacity }}>{children} </m.span>;
}
function ScrubText({ p, text, from, to, className }: { p: P; text: string; from: number; to: number; className?: string }) {
  const words = text.split(" ");
  const step = (to - from) / words.length;
  return (
    <p className={className}>
      {words.map((word, i) => (
        <ScrubWord key={i} p={p} start={from + i * step} end={from + (i + 1) * step}>{word}</ScrubWord>
      ))}
    </p>
  );
}

export default function BowlStory() {
  const ref = useRef<HTMLElement>(null);
  const { language } = useLanguage();
  const { user } = useAuth();
  const c = COPY[language];
  const [isReady, setIsReady] = useState(false);
  const handleReady = useCallback(() => setIsReady(true), []);

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const s1 = useBlock(p, [0, 0.2, 0.26], [1, 1, 0], [0, 0, -30]);
  const s2 = useBlock(p, [0.26, 0.3, 0.48, 0.53], [0, 1, 1, 0], [30, 0, 0, -30]);
  const s3 = useBlock(p, [0.55, 0.59, 0.72, 0.77], [0, 1, 1, 0], [30, 0, 0, -30]);
  const s4 = useBlock(p, [0.8, 0.86, 1], [0, 1, 1], [30, 0, 0]);
  const edge = useTransform(p, [0.82, 0.92], [0, 1]);
  const rail = useTransform(p, [0, 1], [0.04, 1]);
  const hint = useTransform(p, [0, 0.04], [1, 0]);

  return (
    <LazyMotion features={domAnimation}>
      <section ref={ref} className="bstory">
        <div className="bs-sticky">
          <div className={isReady ? "bs-canvas ready" : "bs-canvas"}>
            <BowlCanvas progress={p} onReady={handleReady} />
          </div>

          {/* 01 — NOT JUST A BOWL */}
          <m.div className="bs-s1" style={s1}>
            <h2 className="bs-display">
              <BlurLine p={p} text={c.s1Title[0]} from={0} to={0.05} /><br />
              <BlurLine p={p} text={c.s1Title[1]} from={0.03} to={0.08} />
            </h2>
            <ScrubText p={p} text={c.s1Text} from={0.04} to={0.17} className="bs-lead bs-right" />
          </m.div>

          {/* 02 — STARTS IN YOUR FRIDGE */}
          <m.div className="bs-s2" style={s2}>
            <h2 className="bs-hero">
              <BlurLine p={p} text={c.s2Title} from={0.27} to={0.36} />
              <span className="bs-tag">{c.s2Tag}</span>
            </h2>
            <p className="bs-caps">
              {c.s2Lines.map((line) => <span key={line}>{line}</span>)}
            </p>
          </m.div>

          {/* 03 — 36 RECIPES */}
          <m.div className="bs-s3" style={s3}>
            <p className="bs-number">{c.s3Number}</p>
            <h2 className="bs-display">
              <BlurLine p={p} text={c.s3Title[0]} from={0.56} to={0.61} /><br />
              <BlurLine p={p} text={c.s3Title[1]} from={0.58} to={0.63} />
            </h2>
            <ScrubText p={p} text={c.s3Text} from={0.6} to={0.7} className="bs-lead" />
          </m.div>

          {/* 04 — FILL YOUR BOWL */}
          <m.div className="bs-s4" style={s4}>
            <h2 className="bs-hero">
              <BlurLine p={p} text={c.s4Title} from={0.82} to={0.9} />
            </h2>
            <p className="bs-sub">{c.s4Text}</p>
            <div className="bs-actions">
              <Link href="/recipes" className="btn btn-arrow">{c.seeRecipes}</Link>
              <Link href={user ? "/fridge" : "/login"} className="btn btn-outline">{c.openFridge}</Link>
            </div>
          </m.div>

          <m.div className="bs-edge" style={{ opacity: edge }} aria-hidden />
          <div className="bs-rail" aria-hidden><m.span style={{ scaleY: rail }} /></div>
          <p className="bs-note" aria-hidden>{c.note}</p>
          <m.p className="bs-hint" style={{ opacity: hint }} aria-hidden><span>⌄</span>{c.scroll}</m.p>
        </div>
      </section>
    </LazyMotion>
  );
}
