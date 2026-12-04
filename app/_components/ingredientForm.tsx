"use client";
import { useState } from "react";
import { UNITS } from "../_lib/constants";
import { unitLabel } from "../_lib/localize";
import { PantryFormValues } from "../_lib/types";
import { useLanguage } from "./languageContext";

interface IngredientFormProps {
  initialValues?: PantryFormValues;
  submitLabel: string;
  onSubmit: (values: PantryFormValues) => void;
  onCancel: () => void;
}

const EMPTY_VALUES: PantryFormValues = { quantity: 1, unit: "ширхэг", expiryDate: "" };

export default function IngredientForm({ initialValues, submitLabel, onSubmit, onCancel }: IngredientFormProps) {
  const { language, t } = useLanguage();
  const [values, setValues] = useState<PantryFormValues>(initialValues || EMPTY_VALUES);
  const [hasError, setHasError] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (values.quantity < 0 || Number.isNaN(values.quantity)) {
      setHasError(true);
      return;
    }
    onSubmit(values);
  };

  return (
    <form className="ingredient-form" onSubmit={handleSubmit}>
      <label>
        {t("form.quantity")}
        <input
          type="number"
          className="input"
          min={0}
          step="any"
          value={values.quantity}
          onChange={(event) => setValues({ ...values, quantity: Number(event.target.value) })}
        />
      </label>

      <label>
        {t("form.unit")}
        <select
          className="input"
          value={values.unit}
          onChange={(event) => setValues({ ...values, unit: event.target.value })}
        >
          {UNITS.map((unit) => (
            <option key={unit} value={unit}>{unitLabel(unit, language)}</option>
          ))}
        </select>
      </label>

      <label>
        {t("form.expiry")}
        <input
          type="date"
          className="input"
          value={values.expiryDate}
          onChange={(event) => setValues({ ...values, expiryDate: event.target.value })}
        />
      </label>

      {hasError && <p className="form-error">{t("form.quantityError")}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-small">{submitLabel}</button>
        <button type="button" className="btn btn-outline btn-small" onClick={onCancel}>{t("common.cancel")}</button>
      </div>
    </form>
  );
}
