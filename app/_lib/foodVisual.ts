import { Ingredient } from "./types";

const FOOD_EMOJI: [RegExp, string][] = [
  [/milk|сүү|airag|айраг|kefir|тараг/i, "🥛"],
  [/yog|йогурт/i, "🥣"],
  [/egg|өндөг/i, "🥚"],
  [/cheese|бяслаг|aaruul|ааруул|byaslag|curd/i, "🧀"],
  [/butter|цөцгийн тос|шар тос/i, "🧈"],
  [/cream|öröm|өрөм|цөцгий|ice/i, "🍦"],
  [/chicken|тахиа/i, "🍗"],
  [/fish|загас|salmon/i, "🐟"],
  [/sausage|хиам|bacon/i, "🌭"],
  [/meat|beef|mutton|lamb|goat|pork|мах|үхэр|хонь|ямаа|гахай|steak/i, "🥩"],
  [/tomato|улаан лооль/i, "🍅"],
  [/potato|төмс/i, "🥔"],
  [/carrot|лууван/i, "🥕"],
  [/garlic|сармис/i, "🧄"],
  [/onion|сонгино|leek/i, "🧅"],
  [/cabbage|байцаа|lettuce|salad|spinach|greens/i, "🥬"],
  [/pepper|чинжүү|перц/i, "🫑"],
  [/cucumber|өргөст хэмх/i, "🥒"],
  [/mushroom|мөөг/i, "🍄"],
  [/corn|эрдэнэ шиш/i, "🌽"],
  [/broccoli/i, "🥦"],
  [/apple|алим/i, "🍎"],
  [/banana|гадил/i, "🍌"],
  [/lemon|lime|нимбэг/i, "🍋"],
  [/orange|жүрж/i, "🍊"],
  [/berry|жимс|strawberr/i, "🍓"],
  [/grape|усан үзэм/i, "🍇"],
  [/bread|талх|bun|боов/i, "🍞"],
  [/noodle|гоймон|pasta/i, "🍜"],
  [/rice|будаа/i, "🍚"],
  [/flour|гурил/i, "🌾"],
  [/sugar|элсэн чихэр|honey|зөгийн бал/i, "🍯"],
  [/salt|давс/i, "🧂"],
  [/oil|тос/i, "🫒"],
  [/tea|цай/i, "🍵"],
  [/water|^ус($|\s)/i, "💧"],
  [/juice|шүүс/i, "🧃"],
  [/chocolate|шоколад/i, "🍫"],
];

const cache = new Map<string, string>();

export function foodEmoji(ingredient: Pick<Ingredient, "name" | "nameEn">): string {
  const key = `${ingredient.nameEn}|${ingredient.name}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const match = FOOD_EMOJI.find(([pattern]) => pattern.test(ingredient.nameEn || "") || pattern.test(ingredient.name || ""));
  const emoji = match ? match[1] : "🥫";
  cache.set(key, emoji);
  return emoji;
}
