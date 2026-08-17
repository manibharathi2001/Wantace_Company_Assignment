# Architecture & Decisions

## Overview

Monorepo with `/backend` (Express + MongoDB) and `/frontend` (React + Vite). The public estimator and owner panel share one API. Configuration is versioned in MongoDB so in-flight sessions and historical leads remain tied to the pricing that was active when they submitted.

## Configuration model

- One **active** config document at a time (`isActive: true`).
- On owner save, the current config is deactivated and a new document is created with `version + 1`.
- Public API exposes only active questions and non-sensitive modifiers (`range_spread_pct` only — not waste factor or permit fee).
- Admin API exposes full config including rates, multipliers, and all questions (including inactive).

## Calculation formula

Implemented in `backend/src/services/estimateCalculator.js`:

```
material_cost = roof_area × material_rate
tear_off_cost = roof_area × tear_off_rate
subtotal = material_cost + tear_off_cost
waste_adjusted = subtotal × (1 + waste_factor)
adjusted_cost = waste_adjusted × pitch_multiplier × stories_multiplier
final_estimate = adjusted_cost + permit_flat_fee
estimate_low = final_estimate × (1 - range_spread_pct/100)
estimate_high = final_estimate × (1 + range_spread_pct/100)
```

Monetary values are rounded to two decimal places at each step output.

## Seed configuration

Seed data matches the assignment spec exactly for:

- `roof_area` (300–12000 sq ft)
- Material options and rates
- Pitch multipliers (low 1.0, medium 1.12, steep 1.30)
- Layer tear-off rates (0, 1.15, 2.05)
- Story multipliers (1.0, 1.08, 1.18)
- Modifiers: waste 10%, permit $350, spread 12%

Labels for pitch, layers, and stories were not specified in the brief; sensible defaults were chosen and are editable in the owner panel.

## Seed leads

Three sample leads are seeded with realistic Columbus-area scenarios. No historical lead file was present in the repo, so these were authored to demonstrate the leads table and config-version linkage.

## Authentication

- Single owner account seeded from `OWNER_EMAIL` / `OWNER_PASSWORD` env vars.
- JWT (24h expiry) protects `/api/admin/*`.
- No RBAC — one business owner role only.

## Frontend architecture

- Questions rendered dynamically from `GET /api/config`.
- Multi-step wizard: one question per step, then contact info.
- Client-side validation mirrors server rules for UX; server always re-validates and calculates.
- Contact field labels (`name`, `phone`, `email`) are static form metadata, not pricing config.

## Assumptions

1. MongoDB is available locally for development.
2. Owner is the only admin user needed for this assignment scope.
3. Select question values (`pitch`, `layers`, `stories`) use string keys (`"0"`, `"1"`, `"2"`) for layers/stories to avoid JS object key coercion issues.
4. Currency is always USD for this client.

## Omitted features (intentionally)

- Email notifications / CRM integration
- Payments or deposits
- Analytics, chatbots, file uploads
- Multi-user RBAC, password reset
- Config draft/preview before publish (save immediately creates new version)
- Rate limiting and CAPTCHA

## Client questions for future refinement

1. Should pitch/layers/stories labels match specific marketing copy?
2. Is permit fee always flat, or region-dependent?
3. Should inactive questions be hidden mid-flow if disabled while a user is on the site?
4. Formal quote workflow after lead capture?

## Future work

- Draft config + explicit “Publish” action
- Export leads to CSV
- Email alert on new lead
- Audit log of config changes
- Docker Compose for one-command local setup
