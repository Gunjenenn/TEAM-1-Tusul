"use client";
import { memo } from "react";
import { m } from "motion/react";
import FoodIcon from "../foodIcon";
import { formatAmount, ingredientName } from "../../_lib/localize";
import { getDaysUntilExpiry, isLowStock, isOutOfStock } from "../../_lib/pantryAlerts";
import { EXPIRY_WARNING_DAYS } from "../../_lib/constants";
import { Language } from "../../_lib/translations";
import { PantryItem } from "../../_lib/types";

interface ShelfItemProps {
  item: PantryItem;
  index: number;
  language: Language;
  onSelect: (id: string) => void;
}

function getDot(item: PantryItem): "red" | "amber" | null {
  const days = getDaysUntilExpiry(item);
  if (isOutOfStock(item) || (days !== null && days < 0)) return "red";
  if (isLowStock(item) || (days !== null && days <= EXPIRY_WARNING_DAYS)) return "amber";
  return null;
}

function ShelfItem({ item, index, language, onSelect }: ShelfItemProps) {
  const dot = getDot(item);
  return (
    <m.button
      className={isOutOfStock(item) ? "shelf-item is-out" : "shelf-item"}
      onClick={() => onSelect(item._id)}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.025, 0.35), ease: "easeOut" }}
    >
      {dot && <span className={`shelf-dot dot-${dot}`}>{dot === "red" ? "×" : "!"}</span>}
      <span className="shelf-emoji" aria-hidden><FoodIcon ingredient={item.ingredient} /></span>
      <span className="shelf-name">{ingredientName(item.ingredient, language)}</span>
      <span className="shelf-qty">{formatAmount(item.quantity, item.unit, language)}</span>
    </m.button>
  );
}

export default memo(ShelfItem);
