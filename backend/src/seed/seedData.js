export const SEED_CONFIG = {
  version: 1,
  isActive: true,
  companyName: 'Northline Roofing & Exteriors',
  location: 'Columbus, OH',
  currency: 'USD',
  questions: [
    {
      key: 'roof_area',
      type: 'number',
      label: 'Roughly how big is your roof?',
      unit: 'sq ft',
      required: true,
      min: 300,
      max: 12000,
      active: true,
    },
    {
      key: 'material',
      type: 'select',
      label: 'What roofing material would you like?',
      required: true,
      active: true,
      options: [
        { value: 'asphalt_3tab', label: 'Asphalt shingle - 3-tab', rate_per_sqft: 4.25 },
        { value: 'asphalt_arch', label: 'Asphalt shingle - architectural', rate_per_sqft: 5.9 },
        { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.4 },
        { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.1 },
      ],
    },
    {
      key: 'pitch',
      type: 'select',
      label: 'What is the pitch of your roof?',
      required: true,
      active: true,
      options: [
        { value: 'low', label: 'Low pitch', multiplier: 1.0 },
        { value: 'medium', label: 'Medium pitch', multiplier: 1.12 },
        { value: 'steep', label: 'Steep pitch', multiplier: 1.3 },
      ],
    },
    {
      key: 'layers',
      type: 'select',
      label: 'How many existing roof layers need tear-off?',
      required: true,
      active: true,
      options: [
        { value: '0', label: 'None (new construction / already stripped)', tear_off_rate: 0 },
        { value: '1', label: '1 layer', tear_off_rate: 1.15 },
        { value: '2', label: '2 layers', tear_off_rate: 2.05 },
      ],
    },
    {
      key: 'stories',
      type: 'select',
      label: 'How many stories is your home?',
      required: true,
      active: true,
      options: [
        { value: '1', label: '1 story', multiplier: 1.0 },
        { value: '2', label: '2 stories', multiplier: 1.08 },
        { value: '3', label: '3 stories', multiplier: 1.18 },
      ],
    },
  ],
  modifiers: {
    waste_factor: 0.1,
    permit_flat_fee: 350,
    range_spread_pct: 12,
  },
};

export const SEED_LEADS = [
  {
    name: 'Sarah Mitchell',
    phone: '(614) 555-0182',
    email: 'sarah.mitchell@example.com',
    answers: {
      roof_area: 2200,
      material: 'asphalt_arch',
      pitch: 'medium',
      layers: '1',
      stories: '2',
    },
  },
  {
    name: 'James Rodriguez',
    phone: '614-555-0291',
    email: 'j.rodriguez@example.com',
    answers: {
      roof_area: 1800,
      material: 'metal_standing',
      pitch: 'steep',
      layers: '2',
      stories: '2',
    },
  },
  {
    name: 'Emily Chen',
    phone: '6145550344',
    email: 'emily.chen@example.com',
    answers: {
      roof_area: 950,
      material: 'asphalt_3tab',
      pitch: 'low',
      layers: '0',
      stories: '1',
    },
  },
];
