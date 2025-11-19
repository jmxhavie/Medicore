import { User, Role, Patient, LabRequest, Vitals, Consultation, Medication, Prescription, Message, Notification } from '../types';

export const MOCK_USERS: User[] = [
  { id: 'u1', hospitalId: 'hosp_001', name: 'Dr. Sarah House', email: 'sarah@medicore.com', role: Role.DOCTOR, departmentId: 'dept_med' },
  { id: 'u2', hospitalId: 'hosp_001', name: 'Nurse John Doe', email: 'john@medicore.com', role: Role.NURSE, departmentId: 'dept_med' },
  { id: 'u3', hospitalId: 'hosp_001', name: 'Tech Mike Smith', email: 'mike@medicore.com', role: Role.LAB_TECH, departmentId: 'dept_lab' },
  { id: 'u4', hospitalId: 'hosp_001', name: 'Admin Karen', email: 'admin@medicore.com', role: Role.HOSPITAL_ADMIN },
];

export const MOCK_PATIENTS: Patient[] = [
  { id: 'p1', hospitalId: 'hosp_001', name: 'James Wilson', dob: '1980-05-15', gender: 'Male', mrn: 'MRN-2024-001', allergies: ['Penicillin'], chronicConditions: ['Hypertension'], status: 'Outpatient' },
  { id: 'p2', hospitalId: 'hosp_001', name: 'Lisa Cuddy', dob: '1975-11-20', gender: 'Female', mrn: 'MRN-2024-002', allergies: [], chronicConditions: ['Diabetes Type 2'], status: 'Admitted' },
  { id: 'p3', hospitalId: 'hosp_001', name: 'Robert Chase', dob: '1985-02-10', gender: 'Male', mrn: 'MRN-2024-003', allergies: ['Sulfa Drugs'], chronicConditions: [], status: 'Outpatient' },
];

export const MOCK_VITALS: Vitals[] = [
  { id: 'v1', patientId: 'p1', timestamp: '2024-05-20T08:30:00Z', systolic: 145, diastolic: 92, heartRate: 88, temperature: 37.1, spO2: 98, respiratoryRate: 18, recordedBy: 'u2' },
  { id: 'v2', patientId: 'p1', timestamp: '2024-05-20T12:30:00Z', systolic: 138, diastolic: 88, heartRate: 82, temperature: 37.0, spO2: 99, respiratoryRate: 16, recordedBy: 'u2' },
];

export const MOCK_LABS: LabRequest[] = [
  { 
    id: 'l1', 
    patientId: 'p1', 
    hospitalId: 'hosp_001', 
    requestingDoctorId: 'u1', 
    tests: ['CBC', 'Basic Metabolic Panel'], 
    status: 'Completed', 
    priority: 'Routine', 
    timestamp: '2024-05-20T09:00:00Z',
    results: [
      { testName: 'WBC', value: '12.5', unit: 'K/uL', referenceRange: '4.5-11.0', flag: 'Abnormal' },
      { testName: 'Hemoglobin', value: '14.0', unit: 'g/dL', referenceRange: '13.5-17.5', flag: 'Normal' }
    ]
  },
  { 
    id: 'l2', 
    patientId: 'p2', 
    hospitalId: 'hosp_001', 
    requestingDoctorId: 'u1', 
    tests: ['HbA1c', 'Lipid Panel'], 
    status: 'Pending', 
    priority: 'Routine', 
    timestamp: '2024-05-21T10:00:00Z' 
  }
];

export const MOCK_CONSULTATIONS: Consultation[] = [
  {
    id: 'c1',
    patientId: 'p1',
    doctorId: 'u1',
    date: '2024-05-20T08:45:00Z',
    chiefComplaint: 'Fatigue and mild fever',
    hpi: 'Patient reports feeling tired for the last 3 days. Low grade fever noted at home.',
    diagnosis: 'Viral URI',
    plan: 'Rest, fluids, acetaminophen as needed.'
  }
];

export const MOCK_MEDICATIONS: Medication[] = [
  { id: 'm1', name: 'Amoxicillin', category: 'Penicillin Antibiotic', defaultDose: '500mg' },
  { id: 'm2', name: 'Lisinopril', category: 'ACE Inhibitor', defaultDose: '10mg' },
  { id: 'm3', name: 'Metformin', category: 'Antidiabetic', defaultDose: '500mg' },
  { id: 'm4', name: 'Ibuprofen', category: 'NSAID', defaultDose: '400mg' },
  { id: 'm5', name: 'Warfarin', category: 'Anticoagulant', defaultDose: '5mg' },
  { id: 'm6', name: 'Aspirin', category: 'Antiplatelet', defaultDose: '81mg' },
  { id: 'm7', name: 'Azithromycin', category: 'Macrolide Antibiotic', defaultDose: '250mg' },
];

export const MOCK_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'pr1',
    patientId: 'p1',
    medicationId: 'm2',
    medicationName: 'Lisinopril',
    dosage: '10mg',
    frequency: 'Once daily',
    duration: '30 days',
    startDate: '2024-05-01',
    prescribedBy: 'Dr. House',
    status: 'Active'
  },
  {
    id: 'pr2',
    patientId: 'p2',
    medicationId: 'm3',
    medicationName: 'Metformin',
    dosage: '1000mg',
    frequency: 'Twice daily',
    duration: '90 days',
    startDate: '2024-04-15',
    prescribedBy: 'Dr. House',
    status: 'Active'
  }
];

export const MOCK_MESSAGES: Message[] = [
  { id: 'msg1', senderId: 'u3', receiverId: 'u1', content: 'Dr. House, the stat labs for patient Cuddy are ready.', timestamp: '2024-05-21T10:30:00Z', read: false },
  { id: 'msg2', senderId: 'u2', receiverId: 'u1', content: 'Patient Wilson is asking for a refill on pain meds.', timestamp: '2024-05-21T09:15:00Z', read: true },
  { id: 'msg3', senderId: 'u1', receiverId: 'u3', content: 'Thanks Mike. Were there any critical values?', timestamp: '2024-05-21T10:35:00Z', read: false },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', userId: 'u1', type: 'Lab', title: 'Critical Lab Result', message: 'High WBC count for James Wilson.', timestamp: '2024-05-20T09:05:00Z', read: false },
  { id: 'n2', userId: 'u1', type: 'Task', title: 'Discharge Summary', message: 'Pending discharge summary for Room 302.', timestamp: '2024-05-21T08:00:00Z', read: true },
];