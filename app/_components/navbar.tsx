"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { TranslationKey } from "../_lib/translations";
import { useAuth } from "./authContext";
import { useLanguage } from "./languageContext";

const PRIVATE_LINKS: { href: string; labelKey: TranslationKey }[] = [
  { href: "/dashboard", labelKey: "nav.dashboard" },
  { href: "/fridge", labelKey: "nav.fridge" },
  { href: "/ingredients", labelKey: "nav.ingredients" },
  { href: "/recipes", labelKey: "nav.recipes" },
  { href: "/shopping_list", labelKey: "nav.shopping" },
  { href: "/meal-planner", labelKey: "nav.mealPlan" },
  { href: "/favorites", labelKey: "nav.favorites" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const toggleLanguage = () => {
    setLanguage(language === "mn" ? "en" : "mn");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="logo">{t("app.name")}</Link>

        {user && (
          <nav className="nav-links">
            {PRIVATE_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={pathname.startsWith(link.href) ? "nav-link active" : "nav-link"}
              >
                {t(link.labelKey)}
              </Link>
            ))}
          </nav>
        )}

        <div className="nav-user">
          <button className="btn btn-outline btn-small" onClick={toggleLanguage}>{t("nav.switchLanguage")}</button>
          {user ? (
            <>
              <Link href="/profile" className="nav-link">{user.username}</Link>
              <button className="btn btn-outline btn-small" onClick={handleLogout}>{t("nav.logout")}</button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">{t("nav.login")}</Link>
              <Link href="/signup" className="btn btn-small">{t("nav.signup")}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
