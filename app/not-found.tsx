"use client";
import Link from "next/link";
import { useLanguage } from "./_components/languageContext";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="empty-state">
      <h3>{t("notFound.title")}</h3>
      <Link href="/" className="btn">{t("notFound.home")}</Link>
    </div>
  );
}
