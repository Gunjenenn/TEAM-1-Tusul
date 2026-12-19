import Image from "next/image";
import { foodCutout } from "../_lib/foodPhotos";
import { foodEmoji } from "../_lib/foodVisual";
import { Ingredient } from "../_lib/types";
import "./foodIcon.css";

// Real photo cut-out (public/foods) when available, emoji fallback otherwise.
// Sized in em, so it scales with the font-size of whatever emoji slot it sits in.
export default function FoodIcon({ ingredient }: { ingredient: Pick<Ingredient, "name" | "nameEn"> }) {
  const src = foodCutout(ingredient);
  if (!src) return <>{foodEmoji(ingredient)}</>;
  return <Image src={src} alt="" width={96} height={96} className="food-icon-img" draggable={false} unoptimized />;
}

// Small rounded tile with the ingredient picture, for list rows (shopping list, recipe ingredients, search…).
export function FoodThumb({ ingredient, size = "md" }: { ingredient: Pick<Ingredient, "name" | "nameEn">; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`food-thumb food-thumb-${size}`} aria-hidden>
      <FoodIcon ingredient={ingredient} />
    </span>
  );
}
