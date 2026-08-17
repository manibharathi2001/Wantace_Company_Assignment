import { calculateEstimate } from './estimateCalculator.js';

export { calculateEstimate };

/**
 * Resolve pricing inputs from config and user answers.
 */
export function resolvePricingFromConfig(config, answers) {
  const answerMap =
    answers instanceof Map ? Object.fromEntries(answers) : { ...answers };

  const activeQuestions = config.questions.filter((q) => q.active);
  const errors = [];

  for (const question of activeQuestions) {
    if (question.required) {
      const value = answerMap[question.key];
      if (value === undefined || value === null || value === '') {
        errors.push(`${question.label} is required.`);
      }
    }

    if (question.type === 'number' && answerMap[question.key] !== undefined) {
      const num = Number(answerMap[question.key]);
      if (Number.isNaN(num)) {
        errors.push(`${question.label} must be a number.`);
      } else {
        if (question.min !== undefined && num < question.min) {
          errors.push(`${question.label} must be at least ${question.min}${question.unit ? ` ${question.unit}` : ''}.`);
        }
        if (question.max !== undefined && num > question.max) {
          errors.push(`${question.label} must be at most ${question.max}${question.unit ? ` ${question.unit}` : ''}.`);
        }
      }
    }

    if (question.type === 'select' && answerMap[question.key] !== undefined) {
      const valid = question.options?.some((o) => o.value === answerMap[question.key]);
      if (!valid) {
        errors.push(`Invalid selection for ${question.label}.`);
      }
    }
  }

  if (errors.length > 0) {
    return { errors };
  }

  const roofArea = Number(answerMap.roof_area);
  const materialQuestion = config.questions.find((q) => q.key === 'material');
  const pitchQuestion = config.questions.find((q) => q.key === 'pitch');
  const layersQuestion = config.questions.find((q) => q.key === 'layers');
  const storiesQuestion = config.questions.find((q) => q.key === 'stories');

  const materialOption = materialQuestion?.options?.find(
    (o) => o.value === answerMap.material
  );
  const pitchOption = pitchQuestion?.options?.find((o) => o.value === answerMap.pitch);
  const layersOption = layersQuestion?.options?.find((o) => o.value === answerMap.layers);
  const storiesOption = storiesQuestion?.options?.find(
    (o) => o.value === answerMap.stories
  );

  if (!materialOption?.rate_per_sqft && materialOption?.rate_per_sqft !== 0) {
    errors.push('Material rate not found in configuration.');
  }
  if (layersOption?.tear_off_rate === undefined) {
    errors.push('Tear-off rate not found in configuration.');
  }
  if (!pitchOption?.multiplier) {
    errors.push('Pitch multiplier not found in configuration.');
  }
  if (!storiesOption?.multiplier) {
    errors.push('Stories multiplier not found in configuration.');
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    roofArea,
    materialRate: materialOption.rate_per_sqft,
    tearOffRate: layersOption.tear_off_rate,
    pitchMultiplier: pitchOption.multiplier,
    storiesMultiplier: storiesOption.multiplier,
    modifiers: config.modifiers,
  };
}

export function toPublicConfig(config) {
  const obj = config.toObject ? config.toObject() : config;
  return {
    version: obj.version,
    companyName: obj.companyName,
    location: obj.location,
    currency: obj.currency,
    questions: obj.questions.filter((q) => q.active),
    modifiers: {
      range_spread_pct: obj.modifiers.range_spread_pct,
    },
  };
}

export function toAdminConfig(config) {
  const obj = config.toObject ? config.toObject() : config;
  return {
    _id: obj._id,
    version: obj.version,
    isActive: obj.isActive,
    companyName: obj.companyName,
    location: obj.location,
    currency: obj.currency,
    questions: obj.questions,
    modifiers: obj.modifiers,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}
