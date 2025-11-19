import { Role } from './types';

export const ROLE_COLORS: Record<Role, string> = {
  [Role.SUPER_ADMIN]: 'bg-purple-100 text-purple-800',
  [Role.HOSPITAL_ADMIN]: 'bg-blue-100 text-blue-800',
  [Role.DOCTOR]: 'bg-teal-100 text-teal-800',
  [Role.NURSE]: 'bg-pink-100 text-pink-800',
  [Role.LAB_TECH]: 'bg-amber-100 text-amber-800',
  [Role.PHARMACIST]: 'bg-green-100 text-green-800',
};

export const MOCK_HOSPITAL_ID = 'hosp_001';

export const VITALS_THRESHOLDS = {
  systolic: { high: 140, low: 90 },
  diastolic: { high: 90, low: 60 },
  temp: { high: 38.0, low: 36.0 },
  spO2: { low: 95 },
};
