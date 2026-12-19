"use client";
import { formatAmount, ingredientName } from "../_lib/localize";
import { ShoppingListItem as ShoppingItem } from "../_lib/types";
import { useLanguage } from "./languageContext";
import { FoodThumb } from "./foodIcon";

interface ShoppingListItemProps {
  item: ShoppingItem;
  onPurchase: (item: ShoppingItem) => void;
  onDelete: (item: ShoppingItem) => void;
}

export default function ShoppingListItem({ item, onPurchase, onDelete }: ShoppingListItemProps) {
  const { language, t } = useLanguage();

  return (
    <li className={item.isPurchased ? "shopping-item purchased" : "shopping-item"}>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={item.isPurchased}
          disabled={item.isPurchased}
          onChange={() => onPurchase(item)}
        />
        <FoodThumb ingredient={item.ingredient} />
        <span>
          <strong>{ingredientName(item.ingredient, language)}</strong>{" "}
          <span className="muted">{formatAmount(item.quantity, item.unit, language)}</span>
        </span>
      </label>
      <button className="btn btn-danger btn-small" onClick={() => onDelete(item)}>{t("common.delete")}</button>
    </li>
  );
}
