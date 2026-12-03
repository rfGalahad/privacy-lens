export const FEATURE_LABELS: Record<string, string> = {
  'pia.create': 'Create PIAs',
  'pia.list': 'View PIA list',
  reports: 'Reports',
  'risk-register': 'Risk register',
  vendors: 'Vendor management',
  integrations: 'Integrations',
};

export const getFeatureLabel = (feature: string) => FEATURE_LABELS[feature] ?? feature;