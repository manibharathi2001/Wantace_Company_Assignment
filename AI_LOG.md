# AI Development Log

## Tools used

- **Cursor Agent (Composer)** — primary implementation: project scaffolding, backend API, calculation service, React frontend, admin panel, documentation, git commits, local verification.

## Example: weak output and correction

**Weak output:** Initial instinct was to embed default question labels and material options in a frontend `constants.js` for “fallback” when the API fails.

**Correction:** That violates the assignment’s critical rule — the frontend must not hardcode questions, labels, options, rates, or multipliers. Removed any fallback config; the UI now shows loading, error, and empty states instead of static defaults.

## Manual review areas

1. **Calculation rounding** — verify sample leads in admin match hand-calculated values for edge cases (zero tear-off, steep + 3-story).
2. **Config versioning** — confirm old leads retain their original `configVersion` after owner edits.
3. **Mobile layout** — admin table scrolls horizontally on small screens; acceptable but not ideal.
4. **Security** — JWT secret and owner password must be changed before any real deployment.
5. **Pitch multiplier validation** — server accepts multiplier `1.0`; ensure no falsy checks break low-pitch roofs.

## Human verification performed

- Backend unit tests for `estimateCalculator`
- API smoke tests via curl/fetch after seed
- End-to-end lead submission flow
- Admin login and config/leads views
