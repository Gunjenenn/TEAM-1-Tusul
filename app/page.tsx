"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AccentTitle, Eyebrow } from "./_components/accentTitle";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LazyMotion, domAnimation, m } from "motion/react";
import { useAuth } from "./_components/authContext";
import { useLanguage } from "./_components/languageContext";
import BowlStory from "./_components/landing/bowlStory";

const FridgeScene = dynamic(() => import("./_components/fridge/fridgeScene"), { ssr: false });

export default function Home() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [openRequest, setOpenRequest] = useState(0);
  const target = user ? "/fridge" : "/login";

  useEffect(() => {
    router.prefetch(target);
  }, [router, target]);

  const openFridge = () => {
    if (hasFailed) router.push(target);
    else setOpenRequest((count) => count + 1);
  };

  return (
    <LazyMotion features={domAnimation}>
      <section className="home">
        <m.div
          className="home-copy"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Eyebrow>{t("home.eyebrow")}</Eyebrow>
          <AccentTitle text={t("home.title")} className="hero-title" />
          <p className="home-hint">{t("home.openHint")}</p>
          <div className="form-actions">
            <button className="btn btn-arrow" onClick={openFridge} disabled={isOpening}>{t("home.openFridge")}</button>
            {user ? (
              <Link href="/dashboard" className="btn btn-outline">{t("home.goDashboard")}</Link>
            ) : (
              <>
                <Link href="/signup" className="btn btn-outline">{t("nav.signup")}</Link>
                <Link href="/login" className="btn btn-outline">{t("nav.login")}</Link>
              </>
            )}
          </div>
        </m.div>

        <div className="fridge-stage">
          {(!isReady || hasFailed) && (
            <button className="fridge-poster" onClick={openFridge} aria-label={t("home.openFridge")}>
              <span /><span />
            </button>
          )}
          {!hasFailed && (
            <m.div className="fridge-canvas-wrap" initial={{ opacity: 0 }} animate={{ opacity: isReady ? 1 : 0 }} transition={{ duration: 0.4 }}>
              <FridgeScene
                label={t("app.name")}
                openRequest={openRequest}
                onReady={() => setIsReady(true)}
                onOpenStart={() => setIsOpening(true)}
                onOpened={() => router.push(target)}
                onError={() => setHasFailed(true)}
              />
            </m.div>
          )}
        </div>

        <AnimatePresence>
          {isOpening && (
            <m.div
              className="fridge-flash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            />
          )}
        </AnimatePresence>
      </section>

      <BowlStory />
    </LazyMotion>
  );
}
