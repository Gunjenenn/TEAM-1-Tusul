"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./authContext";
import { useLanguage } from "./languageContext";
import FloatingDock from "./fridge/floatingDock";

const NO_DOCK = ["/", "/login", "/signup"];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <>
      <header className={pathname.startsWith("/fridge") ? "topbar dark" : "topbar"}>
        <div className="container topbar-inner">
          <Link href={user ? "/dashboard" : "/"} className="brand">
            <span className="brand-mark" aria-hidden>🧊</span>
            <span className="brand-name">{t("app.name")}</span>
          </Link>

          <div className="topbar-actions">
            <button
              className="chip-btn"
              onClick={() => setLanguage(language === "mn" ? "en" : "mn")}
              aria-label={t("nav.switchLanguage")}
            >
              {language === "mn" ? "EN" : "MN"}
            </button>
            {user ? (
              <>
                <Link href="/profile" className="avatar" aria-label={user.username} title={user.username}>
                  {user.username.charAt(0).toUpperCase()}
                </Link>
                <button className="icon-btn" onClick={handleLogout} aria-label={t("nav.logout")} title={t("nav.logout")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />
                  </svg>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="chip-btn">{t("nav.login")}</Link>
                <Link href="/signup" className="chip-btn solid">{t("nav.signup")}</Link>
              </>
            )}
          </div>
        </div>
      </header>
      {user && !NO_DOCK.includes(pathname) && <FloatingDock />}
    </>
  );
}
