"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { mealPlanApi, recipeApi } from "../_lib/api";
import { MEAL_TYPES } from "../_lib/constants";
import { getTodayString } from "../_lib/format";
import { recipeName } from "../_lib/localize";
import { MealPlan, MealType, Recipe } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import EmptyState from "../_components/emptyState";
import { AccentTitle } from "../_components/accentTitle";

function MealPlannerContent() {
  const { language, t } = useLanguage();
  const [plans, setPlans] = useState<MealPlan[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [recipeId, setRecipeId] = useState("");
  const [date, setDate] = useState(getTodayString());
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([mealPlanApi.getAll(), recipeApi.getAll()])
      .then(([allPlans, allRecipes]) => {
        setPlans(allPlans);
        setRecipes(allRecipes);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!recipeId) {
      setError(t("mealPlan.chooseRecipeError"));
      return;
    }
    try {
      const newPlan = await mealPlanApi.add(recipeId, date, mealType);
      setPlans([...plans, newPlan]);
      setError("");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDelete = async (planId: string) => {
    try {
      await mealPlanApi.remove(planId);
      setPlans(plans.filter((plan) => plan._id !== planId));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (isLoading) return <LoadingState />;

  const plansByDate = plans.reduce<Record<string, MealPlan[]>>((groups, plan) => {
    if (!groups[plan.date]) groups[plan.date] = [];
    groups[plan.date].push(plan);
    return groups;
  }, {});
  const sortedDates = Object.keys(plansByDate).sort();

  const sortedRecipes = [...recipes].sort((a, b) => recipeName(a, language).localeCompare(recipeName(b, language)));

  return (
    <div>
      <AccentTitle text={t("mealPlan.title")} className="page-title" />
      {error && <Notification type="error" message={error} onClose={() => setError("")} />}

      <form className="card filter-bar" onSubmit={handleAdd}>
        <select className="input" value={recipeId} onChange={(event) => setRecipeId(event.target.value)}>
          <option value="">{t("mealPlan.chooseRecipe")}</option>
          {sortedRecipes.map((recipe) => (
            <option key={recipe._id} value={recipe._id}>{recipeName(recipe, language)}</option>
          ))}
        </select>
        <div className="form-actions" style={{ marginTop: 0 }}>
          <input type="date" className="input" style={{ width: 160 }} value={date} onChange={(event) => setDate(event.target.value)} />
          <select className="input" style={{ width: 160 }} value={mealType} onChange={(event) => setMealType(event.target.value as MealType)}>
            {MEAL_TYPES.map((type) => <option key={type} value={type}>{t(`mealType.${type}`)}</option>)}
          </select>
        </div>
        <button type="submit" className="btn">{t("common.add")}</button>
      </form>

      {sortedDates.length === 0 ? (
        <EmptyState title={t("mealPlan.empty")} />
      ) : (
        sortedDates.map((planDate) => (
          <section key={planDate}>
            <h2>{planDate}</h2>
            <ul className="list">
              {plansByDate[planDate]
                .sort((a, b) => MEAL_TYPES.indexOf(a.mealType) - MEAL_TYPES.indexOf(b.mealType))
                .map((plan) => (
                  <li key={plan._id} className="list-row">
                    <span>
                      <span className="badge badge-brown">{t(`mealType.${plan.mealType}`)}</span>{" "}
                      <Link href={`/recipes/${plan.recipe._id}`}><strong>{recipeName(plan.recipe, language)}</strong></Link>
                    </span>
                    <button className="btn btn-danger btn-small" onClick={() => handleDelete(plan._id)}>{t("common.delete")}</button>
                  </li>
                ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

export default function MealPlannerPage() {
  return (
    <ProtectedPage>
      <MealPlannerContent />
    </ProtectedPage>
  );
}
