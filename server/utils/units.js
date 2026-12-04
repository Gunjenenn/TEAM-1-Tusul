const GRAMS_OR_ML = {
  "г": { base: "г", factor: 1 },
  "кг": { base: "г", factor: 1000 },
  "мл": { base: "мл", factor: 1 },
  "л": { base: "мл", factor: 1000 },
};

export const convertQuantity = (quantity, fromUnit, toUnit) => {
  if (fromUnit === toUnit) return Number(quantity);

  const from = GRAMS_OR_ML[fromUnit];
  const to = GRAMS_OR_ML[toUnit];
  if (!from || !to || from.base !== to.base) return null;

  return (Number(quantity) * from.factor) / to.factor;
};
