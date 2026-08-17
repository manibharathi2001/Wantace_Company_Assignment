import { calculateEstimate } from './estimateCalculator.js';
import { resolvePricingFromConfig } from './configService.js';

export function buildEstimateFromAnswers(config, answers) {
  const resolved = resolvePricingFromConfig(config, answers);
  if (resolved.errors) {
    return { success: false, errors: resolved.errors };
  }

  const estimate = calculateEstimate(resolved);
  return { success: true, estimate };
}
