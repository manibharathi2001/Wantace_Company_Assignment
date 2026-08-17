import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateEstimate, roundMoney } from './estimateCalculator.js';

const defaultModifiers = {
  waste_factor: 0.1,
  permit_flat_fee: 350,
  range_spread_pct: 12,
};

describe('roundMoney', () => {
  it('rounds to two decimal places', () => {
    assert.equal(roundMoney(10.456), 10.46);
    assert.equal(roundMoney(10.454), 10.45);
  });
});

describe('calculateEstimate', () => {
  it('calculates estimate for a typical roof', () => {
    const result = calculateEstimate({
      roofArea: 2000,
      materialRate: 5.9,
      tearOffRate: 1.15,
      pitchMultiplier: 1.12,
      storiesMultiplier: 1.08,
      modifiers: defaultModifiers,
    });

    // material: 11800, tear_off: 2300, subtotal: 14100
    // waste: 15510, adjusted: 15510 * 1.12 * 1.08 = 18760.896
    // final: 19110.896, low: 16817.59, high: 21404.20
    assert.equal(result.materialCost, 11800);
    assert.equal(result.tearOffCost, 2300);
    assert.equal(result.finalEstimate, 19110.9);
    assert.equal(result.estimateLow, 16817.59);
    assert.equal(result.estimateHigh, 21404.2);
  });

  it('handles zero tear-off rate', () => {
    const result = calculateEstimate({
      roofArea: 500,
      materialRate: 4.25,
      tearOffRate: 0,
      pitchMultiplier: 1.0,
      storiesMultiplier: 1.0,
      modifiers: defaultModifiers,
    });

    assert.equal(result.tearOffCost, 0);
    assert.equal(result.materialCost, 2125);
    assert.equal(result.subtotal, 2125);
    assert.equal(result.wasteAdjusted, 2337.5);
    assert.equal(result.finalEstimate, 2687.5);
  });
});
