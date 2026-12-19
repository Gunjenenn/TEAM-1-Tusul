"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { LazyMotion, MotionValue, domAnimation, m, useScroll, useSpring, useTransform } from "motion/react";
import { useAuth } from "../authContext";
import { useLanguage } from "../languageContext";
import "./story.css";

/*
  Scroll story (Pinterest "GRIND / POUR / FIND YOUR CUP" pattern):
  one object stays centred in a sticky stage while the scroll drives the story around it.
    01 ОРЦ    — ingredients from the fridge fall into a clay pot
    02 ЖИГНЭХ — the pot becomes a steamer of buuz, steam rising
    03 ЖОР    — a plate of buuz with recipe cards orbiting it in 3D
*/

const COPY = {
  mn: {
    words: ["ОРЦ", "ЖИГНЭХ", "ЖОР"],
    steps: [
      { n: "01", eyebrow: "Хөргөгчөөс", title: "Байгаа орцоо сонго", text: "Хөргөгчиндөө юу байгааг тэмдэглээд, түүгээрээ хийж болох хоолоо шууд хар." },
      { n: "02", eyebrow: "Алхам алхмаар", title: "Яг ээжийнх шиг", text: "Бууз, хуушуур, цуйван — орц бүрийн хэмжээ, алхам бүрийн заавартай." },
      { n: "03", eyebrow: "36 уламжлалт хоол", title: "Жороо ол", text: "Монгол гэрийн хоолны жорууд нэг дор. Өнөөдөр юу хийхээ сонго." },
    ],
    seeRecipes: "Жор үзэх",
    openFridge: "Хөргөгч нээх",
    scroll: "Доош гүйлгэ",
  },
  en: {
    words: ["FRESH", "STEAM", "RECIPES"],
    steps: [
      { n: "01", eyebrow: "From your fridge", title: "Pick what you have", text: "Mark what's in your fridge and instantly see the dishes you can cook with it." },
      { n: "02", eyebrow: "Step by step", title: "Just like mom's", text: "Buuz, khuushuur, tsuivan — every amount and every step, spelled out." },
      { n: "03", eyebrow: "36 traditional dishes", title: "Find your recipe", text: "Mongolian home cooking in one place. Choose what to make today." },
    ],
    seeRecipes: "See recipes",
    openFridge: "Open fridge",
    scroll: "Scroll",
  },
};

// Ingredients that rain into the pot. x = start offset (vw), r = start rotation, s = size (vmin)
const FALLING = [
  { src: "/foods/mutton.webp", x: -22, r: -30, s: 15 },
  { src: "/foods/onion.webp", x: 18, r: 25, s: 11 },
  { src: "/foods/garlic.webp", x: -8, r: 60, s: 9 },
  { src: "/foods/flour.webp", x: 26, r: -15, s: 12 },
  { src: "/foods/carrots.webp", x: -28, r: 80, s: 12 },
  { src: "/foods/minced-mutton.webp", x: 10, r: -50, s: 12 },
  { src: "/foods/black-pepper.webp", x: -16, r: 20, s: 8 },
  { src: "/foods/potatoes.webp", x: 24, r: -70, s: 11 },
  { src: "/foods/salt.webp", x: -4, r: 40, s: 8 },
  { src: "/foods/cabbage.webp", x: -24, r: -20, s: 12 },
];

const CARDS = [
  { slug: "buuz", mn: "Бууз", en: "Buuz" },
  { slug: "khuushuur", mn: "Хуушуур", en: "Khuushuur" },
  { slug: "tsuivan", mn: "Цуйван", en: "Tsuivan" },
  { slug: "khorkhog", mn: "Хорхог", en: "Khorkhog" },
  { slug: "bansh", mn: "Банш", en: "Bansh" },
  { slug: "guriltai-shul", mn: "Гурилтай шөл", en: "Guriltai Shul" },
  { slug: "boortsog", mn: "Боорцог", en: "Boortsog" },
  { slug: "suutei-tsai", mn: "Сүүтэй цай", en: "Suutei Tsai" },
];

function FallingItem({ progress, item, index }: { progress: MotionValue<number>; item: (typeof FALLING)[number]; index: number }) {
  const start = 0.01 + index * 0.02;
  const end = start + 0.1;
  const y = useTransform(progress, [start, end], ["-62vh", "2vmin"]);
  const x = useTransform(progress, [start, end], [`${item.x}vw`, `${item.x * 0.08}vw`]);
  const rotate = useTransform(progress, [start, end], [item.r, item.r + 140]);
  const scale = useTransform(progress, [start, end], [1, 0.5]);
  const opacity = useTransform(progress, [Math.max(0, start - 0.005), start, end - 0.015, end], [0, 1, 1, 0]);
  return (
    <m.div className="story-fall" style={{ x, y, rotate, scale, opacity, width: `${item.s * 1.35}vmin`, height: `${item.s * 1.35}vmin` }}>
      <Image src={item.src} alt="" fill sizes="22vmin" unoptimized />
    </m.div>
  );
}

function StepCopy({ progress, range, step, children }: {
  progress: MotionValue<number>;
  range: [number, number, number, number];
  step: (typeof COPY)["mn"]["steps"][number];
  children?: React.ReactNode;
}) {
  const opacity = useTransform(progress, range, [0, 1, 1, 0]);
  const y = useTransform(progress, range, [40, 0, 0, -40]);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return (
    <m.div className="story-copy" style={{ opacity, y, pointerEvents }}>
      <p className="story-eyebrow"><span>{step.n}</span> — {step.eyebrow}</p>
      <h2 className="story-title">{step.title}</h2>
      <p className="story-text">{step.text}</p>
      {children}
    </m.div>
  );
}

function GhostWord({ progress, range, word }: { progress: MotionValue<number>; range: number[]; word: string }) {
  const opacity = useTransform(progress, range, range.length === 4 ? [0, 1, 1, 0] : [0, 1, 1]);
  const x = useTransform(progress, [range[0], range[range.length - 1]], ["8%", "-8%"]);
  return (
    <m.div className="story-word" style={{ opacity, x }} aria-hidden>
      <span className="story-word-solid">{word}</span>
      <span className="story-word-ghost">{word}</span>
    </m.div>
  );
}

export default function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const { language } = useLanguage();
  const { user } = useAuth();
  const copy = COPY[language];

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.35 });

  // 01 — clay pot
  const potY = useTransform(p, [0, 0.3, 0.38], ["14vh", "14vh", "40vh"]);
  const potScale = useTransform(p, [0, 0.3, 0.38], [1, 1, 0.75]);
  const potOpacity = useTransform(p, [0.3, 0.37], [1, 0]);

  // 02 — steamer of buuz
  const steamerY = useTransform(p, [0.32, 0.42, 0.62, 0.7], ["60vh", "8vh", "4vh", "-6vh"]);
  const steamerScale = useTransform(p, [0.32, 0.42, 0.62, 0.7], [0.75, 1, 1.06, 1.3]);
  const steamerRotate = useTransform(p, [0.38, 0.66], [-8, 8]);
  const steamerOpacity = useTransform(p, [0.32, 0.4, 0.62, 0.69], [0, 1, 1, 0]);
  const steamOpacity = useTransform(p, [0.4, 0.47, 0.6, 0.66], [0, 1, 1, 0]);

  // 03 — plate + orbiting recipe cards
  const plateOpacity = useTransform(p, [0.66, 0.75], [0, 1]);
  const plateScale = useTransform(p, [0.66, 0.78], [0.55, 0.82]);
  const ringRotate = useTransform(p, [0.66, 1], [40, -200]);
  const plateCounter = useTransform(ringRotate, (r) => -r);
  const ringOpacity = useTransform(p, [0.66, 0.76], [0, 1]);
  const ringTilt = useTransform(p, [0.66, 0.85], [-22, -10]);

  const railScale = useTransform(p, [0, 1], [0, 1]);
  const hintOpacity = useTransform(p, [0, 0.04], [1, 0]);

  return (
    <LazyMotion features={domAnimation}>
      <section ref={ref} className="story" aria-label={copy.steps.map((s) => s.title).join(" · ")}>
        <div className="story-sticky">
          <div className="story-glow" aria-hidden />

          <GhostWord progress={p} range={[0, 0.02, 0.28, 0.34]} word={copy.words[0]} />
          <GhostWord progress={p} range={[0.34, 0.4, 0.6, 0.66]} word={copy.words[1]} />
          <GhostWord progress={p} range={[0.66, 0.74, 1]} word={copy.words[2]} />

          {/* 01 */}
          <div className="story-fall-origin" aria-hidden>
            {FALLING.map((item, i) => (
              <FallingItem key={item.src} progress={p} item={item} index={i} />
            ))}
          </div>
          <m.div className="story-object story-pot" style={{ y: potY, scale: potScale, opacity: potOpacity }} aria-hidden>
            <Image src="/landing/pot.webp" alt="" width={900} height={786} priority />
          </m.div>

          {/* 02 */}
          <m.div className="story-object story-steamer" style={{ y: steamerY, scale: steamerScale, rotate: steamerRotate, opacity: steamerOpacity }} aria-hidden>
            <m.div className="story-steam" style={{ opacity: steamOpacity }}>
              <span /><span /><span /><span /><span />
            </m.div>
            <Image src="/landing/steamer.webp" alt="" width={900} height={729} />
          </m.div>

          {/* 03 */}
          <m.div className="story-ring-wrap" style={{ opacity: ringOpacity, rotateX: ringTilt }}>
            <m.div className="story-ring" style={{ rotateY: ringRotate }}>
              {CARDS.map((card, i) => (
                <Link
                  key={card.slug}
                  href="/recipes"
                  className="story-card"
                  style={{ transform: `rotateY(${(360 / CARDS.length) * i}deg) translateZ(var(--ring-r))` }}
                >
                  <Image src={`/recipes/${card.slug}.webp`} alt="" fill sizes="180px" />
                  <span className="story-card-name">{card[language]}</span>
                </Link>
              ))}
              <m.div className="story-plate" style={{ rotateY: plateCounter, scale: plateScale, opacity: plateOpacity }} aria-hidden>
                <Image src="/landing/plate.webp" alt="" width={900} height={687} />
              </m.div>
            </m.div>
          </m.div>

          <div className="story-copy-col">
            <StepCopy progress={p} range={[-0.01, 0, 0.26, 0.32]} step={copy.steps[0]} />
            <StepCopy progress={p} range={[0.38, 0.44, 0.58, 0.64]} step={copy.steps[1]} />
            <StepCopy progress={p} range={[0.72, 0.8, 1, 1.01]} step={copy.steps[2]}>
              <div className="story-actions">
                <Link href="/recipes" className="btn btn-arrow">{copy.seeRecipes}</Link>
                <Link href={user ? "/fridge" : "/login"} className="btn btn-outline">{copy.openFridge}</Link>
              </div>
            </StepCopy>
          </div>

          <div className="story-rail" aria-hidden>
            <m.span style={{ scaleY: railScale }} />
          </div>
          <m.p className="story-hint" style={{ opacity: hintOpacity }} aria-hidden>{copy.scroll} ↓</m.p>
        </div>
      </section>
    </LazyMotion>
  );
}
