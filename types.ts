export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  HOSPITAL_ADMIN = 'HOSPITAL_ADMIN',
  DOCTOR = 'DOCTOR',
  NURSE = 'NURSE',
  LAB_TECH = 'LAB_TECH',
  PHARMACIST = 'PHARMACIST'
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  tier: 'Tier 1' | 'Tier 2' | 'Clinic';
}

export interface Department {
  id: string;
  hospitalId: string;
  name: string; // e.g., "Cardiology", "Emergency"
  headUserId?: string;
}

export interface User {
  id: string;
  hospitalId: string;
  name: string;
  email: string;
  role: Role;
  departmentId?: string;
  avatarUrl?: string;
}

export interface Vitals {
  id: string;
  patientId: string;
  timestamp: string; // ISO string
  systolic: number;
  diastolic: number;
  heartRate: number;
  temperature: number; // Celsius
  spO2: number;
  respiratoryRate: number;
  recordedBy: string;
}

export interface Patient {
  id: string;
  hospitalId: string;
  name: string;
  dob: string; // ISO date
  gender: 'Male' | 'Female' | 'Other';
  mrn: string; // Medical Record Number
  allergies: string[];
  chronicConditions: string[];
  status: 'Admitted' | 'Outpatient' | 'Discharged';
}

export interface LabResult {
  testName: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag: 'Normal' | 'Abnormal' | 'Critical';
}

export interface LabRequest {
  id: string;
  patientId: string;
  hospitalId: string;
  requestingDoctorId: string;
  tests: string[];
  status: 'Pending' | 'In Progress' | 'Completed';
  timestamp: string;
  priority: 'Routine' | 'Urgent' | 'Stat';
  results?: LabResult[];
  notes?: string;
}

export interface Consultation {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  chiefComplaint: string;
  hpi: string; // History of Present Illness
  pmh?: string; // Past Medical History
  socialHistory?: string;
  familyHistory?: string;
  reviewOfSystems?: string;
  diagnosis?: string;
  differentialDiagnosis?: string[];
  plan?: string;
  aiInsights?: string;
}

export interface Medication {
  id: string;
  name: string;
  category: string; // e.g. "Antibiotic", "Analgesic"
  defaultDose?: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  medicationId?: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  startDate: string;
  prescribedBy: string;
  status: 'Active' | 'Completed' | 'Discontinued';
  notes?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string; // Could be user ID or Department ID
  content: string;
  timestamp: string;
  read: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'Alert' | 'Task' | 'Info' | 'Lab';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}