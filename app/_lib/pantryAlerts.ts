import { EXPIRY_WARNING_DAYS } from "./constants";
import { formatAmount, ingredientName } from "./localize";
import { Language, TranslateFunction } from "./translations";
import { PantryItem } from "./types";

type AlertType = "error" | "warning";

interface PantryAlert {
  pantryId: string;
  type: AlertType;
  message: string;
}

function getLowStockLimit(unit: string): number {
  if (unit === "г" || unit === "мл") return 100;
  if (unit === "кг" || unit === "л") return 0.1;
  return 1;
}

export function isOutOfStock(item: PantryItem): boolean {
  return item.quantity <= 0;
}

export function isLowStock(item: PantryItem): boolean {
  return item.quantity > 0 && item.quantity <= getLowStockLimit(item.unit);
}

export function getDaysUntilExpiry(item: PantryItem): number | null {
  if (!item.expiryDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(item.expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.round((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getAlertForItem(item: PantryItem, t: TranslateFunction, language: Language): PantryAlert | null {
  const name = ingredientName(item.ingredient, language);
  const days = getDaysUntilExpiry(item);

  if (isOutOfStock(item)) return { pantryId: item._id, type: "error", message: t("alert.out", { name }) };
  if (days !== null && days < 0) return { pantryId: item._id, type: "error", message: t("alert.expired", { name }) };
  if (days !== null && days <= EXPIRY_WARNING_DAYS) {
    return { pantryId: item._id, type: "warning", message: t("alert.expiresSoon", { name, days }) };
  }
  if (isLowStock(item)) {
    const amount = formatAmount(item.quantity, item.unit, language);
    return { pantryId: item._id, type: "warning", message: t("alert.low", { name, amount }) };
  }
  return null;
}

export function getPantryAlerts(pantryItems: PantryItem[], t: TranslateFunction, language: Language): PantryAlert[] {
  return pantryItems
    .map((item) => getAlertForItem(item, t, language))
    .filter((alert): alert is PantryAlert => alert !== null);
}
