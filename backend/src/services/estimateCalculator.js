/**
 * Server-side roofing estimate calculator.
 * All monetary values rounded to 2 decimal places.
 */

export function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

/**
 * @param {object} params
 * @param {number} params.roofArea
 * @param {number} params.materialRate
 * @param {number} params.tearOffRate
 * @param {number} params.pitchMultiplier
 * @param {number} params.storiesMultiplier
 * @param {object} params.modifiers
 */
export function calculateEstimate({
  roofArea,
  materialRate,
  tearOffRate,
  pitchMultiplier,
  storiesMultiplier,
  modifiers,
}) {
  const materialCost = roofArea * materialRate;
  const tearOffCost = roofArea * tearOffRate;
  const subtotal = materialCost + tearOffCost;
  const wasteAdjusted = subtotal * (1 + modifiers.waste_factor);
  const adjustedCost = wasteAdjusted * pitchMultiplier * storiesMultiplier;
  const finalEstimate = adjustedCost + modifiers.permit_flat_fee;
  const spread = modifiers.range_spread_pct / 100;
  const estimateLow = finalEstimate * (1 - spread);
  const estimateHigh = finalEstimate * (1 + spread);

  return {
    materialCost: roundMoney(materialCost),
    tearOffCost: roundMoney(tearOffCost),
    subtotal: roundMoney(subtotal),
    wasteAdjusted: roundMoney(wasteAdjusted),
    adjustedCost: roundMoney(adjustedCost),
    finalEstimate: roundMoney(finalEstimate),
    estimateLow: roundMoney(estimateLow),
    estimateHigh: roundMoney(estimateHigh),
  };
}
