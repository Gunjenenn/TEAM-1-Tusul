"use client";
import { useEffect } from "react";
import { m } from "motion/react";
import FoodIcon from "../foodIcon";
import { PantryFormValues, PantryItem } from "../../_lib/types";
import IngredientCard from "../ingredientCard";

interface ItemSheetProps {
  item: PantryItem;
  onClose: () => void;
  onUpdate: (item: PantryItem, values: PantryFormValues) => void;
  onDelete: (item: PantryItem) => void;
}

export default function ItemSheet({ item, onClose, onUpdate, onDelete }: ItemSheetProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <m.div
        className="sheet-backdrop"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <m.div
        className="sheet"
        role="dialog"
        aria-modal="true"
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        exit={{ y: "110%" }}
        transition={{ type: "spring", damping: 32, stiffness: 340 }}
      >
        <div className="sheet-grabber" />
        <div className="sheet-hero" aria-hidden><FoodIcon ingredient={item.ingredient} /></div>
        <IngredientCard item={item} onUpdate={onUpdate} onDelete={onDelete} />
      </m.div>
    </>
  );
}
