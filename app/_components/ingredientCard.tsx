"use client";
import { useState } from "react";
import { formatAmount, ingredientName, storageKey } from "../_lib/localize";
import { getDaysUntilExpiry, isLowStock, isOutOfStock } from "../_lib/pantryAlerts";
import { TranslationKey } from "../_lib/translations";
import { PantryFormValues, PantryItem } from "../_lib/types";
import IngredientForm from "./ingredientForm";
import { useLanguage } from "./languageContext";
import { FoodThumb } from "./foodIcon";

interface IngredientCardProps {
  item: PantryItem;
  onUpdate: (item: PantryItem, values: PantryFormValues) => void;
  onDelete: (item: PantryItem) => void;
}

function getStatus(item: PantryItem): { labelKey: TranslationKey; className: string } {
  const days = getDaysUntilExpiry(item);
  if (isOutOfStock(item)) return { labelKey: "status.out", className: "badge badge-red" };
  if (days !== null && days < 0) return { labelKey: "status.expired", className: "badge badge-red" };
  if (isLowStock(item)) return { labelKey: "status.low", className: "badge badge-yellow" };
  return { labelKey: "status.available", className: "badge badge-green" };
}

export default function IngredientCard({ item, onUpdate, onDelete }: IngredientCardProps) {
  const { language, t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const status = getStatus(item);

  const handleSave = (values: PantryFormValues) => {
    onUpdate(item, values);
    setIsEditing(false);
  };

  return (
    <div className="card ingredient-card">
      <div className="card-row">
        <div className="thumb-row">
          <FoodThumb ingredient={item.ingredient} size="lg" />
          <div>
          <h3>{ingredientName(item.ingredient, language)}</h3>
          <p className="muted small">{t(storageKey(item.ingredient.storageArea))}</p>
          </div>
        </div>
        <span className={status.className}>{t(status.labelKey)}</span>
      </div>

      {isEditing ? (
        <IngredientForm
          initialValues={{
            quantity: item.quantity,
            unit: item.unit,
            expiryDate: item.expiryDate ? item.expiryDate.slice(0, 10) : "",
          }}
          submitLabel={t("common.save")}
          onSubmit={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <>
          <p className="amount">{formatAmount(item.quantity, item.unit, language)}</p>
          {item.expiryDate && (
            <p className="muted small">{t("form.expiry")}: {item.expiryDate.slice(0, 10)}</p>
          )}
          <div className="form-actions">
            <button className="btn btn-outline btn-small" onClick={() => setIsEditing(true)}>{t("common.edit")}</button>
            <button className="btn btn-danger btn-small" onClick={() => onDelete(item)}>{t("common.delete")}</button>
          </div>
        </>
      )}
    </div>
  );
}
