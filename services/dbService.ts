
import { supabase } from '../lib/supabase';
import { Patient, Vitals, LabRequest, Prescription, Message, User, Role } from '../types';

// --- Auth & User ---

export const getCurrentProfile = async (): Promise<User | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  
  if (!profile) return null;

  return {
    id: profile.id,
    hospitalId: profile.hospital_id,
    name: profile.name,
    email: profile.email,
    role: profile.role as Role,
    departmentId: profile.department_id
  };
};

export const getAllStaff = async (): Promise<User[]> => {
    const { data } = await supabase.from('profiles').select('*');
    return (data || []).map(p => ({
        id: p.id,
        hospitalId: p.hospital_id,
        name: p.name,
        email: p.email,
        role: p.role as Role,
        departmentId: p.department_id
    }));
};

// --- Patients ---

export const getPatients = async (): Promise<Patient[]> => {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;

  return data.map((p: any) => ({
    id: p.id,
    hospitalId: p.hospital_id,
    name: p.name,
    dob: p.dob,
    gender: p.gender,
    mrn: p.mrn,
    allergies: p.allergies || [],
    chronicConditions: p.chronic_conditions || [],
    status: p.status
  }));
};

export const getPatientById = async (id: string): Promise<Patient | null> => {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) return null;
  
  return {
    id: data.id,
    hospitalId: data.hospital_id,
    name: data.name,
    dob: data.dob,
    gender: data.gender,
    mrn: data.mrn,
    allergies: data.allergies || [],
    chronicConditions: data.chronic_conditions || [],
    status: data.status
  };
};

// --- Vitals ---

export const getVitals = async (patientId: string): Promise<Vitals[]> => {
  const { data } = await supabase
    .from('vitals')
    .select('*')
    .eq('patient_id', patientId)
    .order('timestamp', { ascending: true });
  
  return (data || []).map((v: any) => ({
    id: v.id,
    patientId: v.patient_id,
    timestamp: v.timestamp,
    systolic: v.systolic,
    diastolic: v.diastolic,
    heartRate: v.heart_rate,
    temperature: v.temperature,
    spO2: v.spo2,
    respiratoryRate: v.respiratory_rate,
    recordedBy: v.recorded_by
  }));
};

// --- Labs ---

export const getLabs = async (patientId?: string): Promise<LabRequest[]> => {
  let query = supabase.from('lab_requests').select('*').order('created_at', { ascending: false });
  
  if (patientId) {
    query = query.eq('patient_id', patientId);
  }

  const { data } = await query;

  return (data || []).map((l: any) => ({
    id: l.id,
    patientId: l.patient_id,
    hospitalId: 'hosp_001', // Simplified
    requestingDoctorId: l.requesting_doctor_id,
    tests: l.tests || [],
    status: l.status,
    timestamp: l.created_at,
    priority: l.priority,
    results: l.results
  }));
};

// --- Prescriptions ---

export const getPrescriptions = async (patientId: string): Promise<Prescription[]> => {
  const { data } = await supabase
    .from('prescriptions')
    .select('*, profiles(name)')
    .eq('patient_id', patientId);
  
  return (data || []).map((p: any) => ({
    id: p.id,
    patientId: p.patient_id,
    medicationName: p.medication_name,
    dosage: p.dosage,
    frequency: p.frequency,
    duration: p.duration,
    startDate: p.start_date,
    prescribedBy: p.profiles?.name || 'Unknown',
    status: p.status
  }));
};

export const createPrescription = async (rx: Partial<Prescription>, userId: string) => {
    return await supabase.from('prescriptions').insert({
        patient_id: rx.patientId,
        medication_name: rx.medicationName,
        dosage: rx.dosage,
        frequency: rx.frequency,
        duration: rx.duration,
        start_date: rx.startDate,
        prescribed_by: userId,
        status: 'Active'
    });
};

// --- Messages ---

export const getMessages = async (userId: string): Promise<Message[]> => {
    const { data } = await supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order('created_at', { ascending: true });

    return (data || []).map((m: any) => ({
        id: m.id,
        senderId: m.sender_id,
        receiverId: m.receiver_id,
        content: m.content,
        timestamp: m.created_at,
        read: m.is_read
    }));
};

export const sendMessage = async (senderId: string, receiverId: string, content: string) => {
    return await supabase.from('messages').insert({
        sender_id: senderId,
        receiver_id: receiverId,
        content
    });
};
