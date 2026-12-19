"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { pantryApi, recipeApi, shoppingApi } from "../_lib/api";
import { formatAmount, ingredientName, recipeName } from "../_lib/localize";
import { pantryToAvailable, recommendRecipes } from "../_lib/recipeMatcher";
import { PantryItem, Recipe, ShoppingListItem } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import { useAuth } from "../_components/authContext";
import FoodIcon from "../_components/foodIcon";
import { recipePhoto } from "../_lib/foodPhotos";
import Image from "next/image";
import { AccentTitle, Eyebrow } from "../_components/accentTitle";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import RecipeGrid from "../_components/recipeGrid";
import EmptyState from "../_components/emptyState";

function DashboardContent() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [pantry, allRecipes, shopping] = await Promise.all([
          pantryApi.getAll(),
          recipeApi.getAll(),
          shoppingApi.getAll(),
        ]);
        setPantryItems(pantry);
        setRecipes(allRecipes);
        setShoppingItems(shopping);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  if (isLoading) return <LoadingState />;

  const itemsToBuy = shoppingItems.filter((item) => !item.isPurchased);
  const allMatches = recommendRecipes(recipes, pantryToAvailable(pantryItems));
  const topMatches = allMatches.slice(0, 3);
  const cookableCount = allMatches.filter((match) => match.matchPercentage === 100).length;

  const featured = topMatches[0]?.recipe;
  const featuredPhoto = featured ? recipePhoto(featured) : null;
  const stats = [
    { href: "/fridge", icon: "🧊", value: pantryToAvailable(pantryItems).length, label: t("dashboard.inFridge") },
    { href: "/shopping_list", icon: "🛒", value: itemsToBuy.length, label: t("dashboard.toBuy") },
    { href: "/recipes", icon: "🍲", value: cookableCount, label: t("dashboard.canCook") },
  ];

  return (
    <div className="dash">
      {error && <Notification type="error" message={error} />}

      <section className="hero">
        <div className="hero-copy">
          <Eyebrow>{t("dashboard.eyebrow")}</Eyebrow>
          <AccentTitle text={t("dashboard.hello", { name: user?.username ?? "" })} className="hero-title" />
          <span className="hero-rule" aria-hidden />
          <div className="form-actions">
            <Link href="/fridge" className="btn btn-arrow">{t("nav.fridge")}</Link>
            <Link href="/recipes" className="btn btn-outline">{t("nav.recipes")}</Link>
          </div>
          <div className="hero-stats">
            {stats.map((stat) => (
              <Link key={stat.href} href={stat.href} className="hero-stat">
                <span className="hero-stat-icon" aria-hidden>{stat.icon}</span>
                <span className="hero-stat-num">{stat.value}</span>
                <span className="hero-stat-label">{stat.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {featured && (
          <Link href={`/recipes/${featured._id}`} className="hero-plate" aria-label={recipeName(featured, language)}>
            <span className="plate-glow" aria-hidden />
            <span className="plate">
              {featuredPhoto ? (
                <Image src={featuredPhoto} alt="" fill sizes="(max-width: 900px) 80vw, 460px" priority />
              ) : (
                <span className="plate-emoji" aria-hidden>🍲</span>
              )}
            </span>
            <span className="plate-badge">
              <svg viewBox="0 0 100 100" aria-hidden>
                <defs><path id="badge-circle" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs>
                <text><textPath href="#badge-circle">{`${t("dashboard.ready")} · ${t("dashboard.ready")} · ${t("dashboard.ready")} · `}</textPath></text>
              </svg>
              <b>{cookableCount}</b>
            </span>
            <span className="plate-name">{recipeName(featured, language)}</span>
          </Link>
        )}
      </section>

      <section className="dash-block">
        <div className="block-head">
          <AccentTitle as="h2" text={t("dashboard.shoppingTitle")} />
          {itemsToBuy.length > 0 && <Link href="/shopping_list" className="arrow-link" aria-label={t("dashboard.seeAll")}>→</Link>}
        </div>
        {itemsToBuy.length === 0 ? (
          <p className="muted small">✓ {t("dashboard.nothingToBuy")}</p>
        ) : (
          <ul className="buy-chips">
            {itemsToBuy.slice(0, 8).map((item) => (
              <li key={item._id} className="buy-chip">
                <span aria-hidden><FoodIcon ingredient={item.ingredient} /></span>
                <span>{ingredientName(item.ingredient, language)}</span>
                <span className="buy-qty">{formatAmount(item.quantity, item.unit, language)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="dash-block">
        <div className="section-head">
          <Eyebrow center>{t("recipes.eyebrow")}</Eyebrow>
          <AccentTitle as="h2" text={t("dashboard.suggested")} className="section-title" />
        </div>
        {pantryItems.length === 0 ? (
          <EmptyState title={t("fridge.empty")} linkHref="/ingredients" linkText={t("fridge.addIngredients")} />
        ) : (
          <>
            <RecipeGrid matches={topMatches} />
            <p className="center-actions">
              <Link href="/recipes" className="btn btn-outline btn-arrow">{t("dashboard.allRecipes")}</Link>
            </p>
          </>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedPage>
      <DashboardContent />
    </ProtectedPage>
  );
}
