"use client";
import Link from "next/link";
import { useAuth } from "./_components/authContext";
import { useLanguage } from "./_components/languageContext";

export default function Home() {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <section className="hero">
      <h1>{t("home.title")}</h1>
      <div className="form-actions">
        {user ? (
          <Link href="/dashboard" className="btn">{t("home.goDashboard")}</Link>
        ) : (
          <>
            <Link href="/signup" className="btn">{t("nav.signup")}</Link>
            <Link href="/login" className="btn btn-outline">{t("nav.login")}</Link>
          </>
        )}
      </div>
    </section>
  );
}
