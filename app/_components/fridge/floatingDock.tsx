"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TranslationKey } from "../../_lib/translations";
import { useLanguage } from "../languageContext";

const ICONS: Record<string, React.ReactNode> = {
  home: <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  fridge: <path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM6 10h12M9 6v2M9 13v3" />,
  recipes: <path d="M4 11h16a8 8 0 0 1-16 0zM8 7c0-1 1-1.5 1-2.5M12 7c0-1 1-1.5 1-2.5M16 7c0-1 1-1.5 1-2.5" />,
  cart: <path d="M3 4h2l2.4 10.5a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 8H6.2M9 20h.01M17 20h.01" />,
  plan: <path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
};

const LINKS: { href: string; icon: string; labelKey: TranslationKey }[] = [
  { href: "/dashboard", icon: "home", labelKey: "nav.dashboard" },
  { href: "/fridge", icon: "fridge", labelKey: "nav.fridge" },
  { href: "/recipes", icon: "recipes", labelKey: "nav.recipes" },
  { href: "/shopping_list", icon: "cart", labelKey: "nav.shopping" },
  { href: "/meal-planner", icon: "plan", labelKey: "nav.mealPlan" },
  { href: "/favorites", icon: "heart", labelKey: "nav.favorites" },
];

function Icon({ name }: { name: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

export default function FloatingDock() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <div className="dock-wrap">
      <nav className="dock">
        {LINKS.map((link) => {
          const isActive = pathname.startsWith(link.href);
          return (
            <Link key={link.href} href={link.href} className={isActive ? "dock-link active" : "dock-link"} aria-label={t(link.labelKey)} title={t(link.labelKey)}>
              <Icon name={link.icon} />
              <span className="dock-label">{t(link.labelKey)}</span>
            </Link>
          );
        })}
      </nav>
      <Link href="/ingredients" className={pathname.startsWith("/ingredients") ? "dock-add active" : "dock-add"} aria-label={t("fridge.addIngredients")} title={t("fridge.addIngredients")}>
        <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </Link>
    </div>
  );
}
