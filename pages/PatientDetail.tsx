
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getPatientById, getVitals, getLabs, getPrescriptions, createPrescription } from '../services/dbService';
import { Patient, Vitals, LabRequest, Prescription, Medication } from '../types';
import { MOCK_MEDICATIONS } from '../services/mockData'; // Kept for autocomplete list
import { Activity, TestTube, BrainCircuit, Plus, Pill, Printer, AlertTriangle, Check, X, ChevronDown, ChevronRight, FileText, Loader } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getDiagnosticSupport, suggestMedications, validatePrescription } from '../services/geminiService';
import { useAuth } from '../App';

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode; icon: React.ReactNode }> = ({ active, onClick, children, icon }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-2 px-4 py-3 border-b-2 font-medium transition-colors ${
      active ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500 hover:text-slate-700'
    }`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

const SectionAccordion: React.FC<{ title: string; isOpen: boolean; onToggle: () => void; children: React.ReactNode }> = ({ title, isOpen, onToggle, children }) => (
    <div className="border border-slate-200 rounded-lg mb-3 overflow-hidden">
        <button 
            onClick={onToggle}
            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
        >
            <span className="font-bold text-slate-700">{title}</span>
            {isOpen ? <ChevronDown size={18} className="text-slate-500" /> : <ChevronRight size={18} className="text-slate-500" />}
        </button>
        {isOpen && <div className="p-4 bg-white border-t border-slate-100">{children}</div>}
    </div>
);

export const PatientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'consultation' | 'labs' | 'prescriptions'>('overview');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [vitals, setVitals] = useState<Vitals[]>([]);
  const [labs, setLabs] = useState<LabRequest[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Consultation State (Structured History)
  const [clinicalNotes, setClinicalNotes] = useState({
      chiefComplaint: '',
      hpi: '',
      pmh: '',
      familyHistory: '',
      socialHistory: '',
      reviewOfSystems: ''
  });
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
      'cc': true,
      'hpi': true
  });

  const [diagnosis, setDiagnosis] = useState(''); 
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');

  // Prescription State
  const [showAddPrescription, setShowAddPrescription] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [newPrescription, setNewPrescription] = useState({
    medicationName: '',
    dosage: '',
    frequency: '',
    duration: '',
  });
  const [aiRxSuggestions, setAiRxSuggestions] = useState('');
  const [safetyCheck, setSafetyCheck] = useState<{ safe?: boolean; warning?: string } | null>(null);
  const [isValidatingRx, setIsValidatingRx] = useState(false);

  useEffect(() => {
    if (id) {
        loadData(id);
    }
  }, [id]);

  const loadData = async (patientId: string) => {
      try {
        const [pData, vData, lData, rData] = await Promise.all([
            getPatientById(patientId),
            getVitals(patientId),
            getLabs(patientId),
            getPrescriptions(patientId)
        ]);
        setPatient(pData);
        setVitals(vData);
        setLabs(lData);
        setPrescriptions(rData);
      } catch (e) {
          console.error("Error loading patient data", e);
      } finally {
          setLoading(false);
      }
  };

  const toggleSection = (section: string) => {
      setOpenSections(prev => ({...prev, [section]: !prev[section]}));
  };

  const handleAiSupport = async () => {
    if (!patient) return;
    setAiLoading(true);
    const age = new Date().getFullYear() - new Date(patient.dob).getFullYear();
    const latestVitals = vitals.length > 0 ? vitals[vitals.length - 1] : null;
    
    const structuredContext = `
        Chief Complaint: ${clinicalNotes.chiefComplaint}
        HPI: ${clinicalNotes.hpi}
        Past Medical History: ${clinicalNotes.pmh}
        Social History: ${clinicalNotes.socialHistory}
        Review of Systems: ${clinicalNotes.reviewOfSystems}
    `;

    const result = await getDiagnosticSupport(patient, structuredContext, latestVitals, age);
    setAiSuggestion(result);
    setAiLoading(false);
  };

  const handleSuggestMeds = async () => {
    if (!patient || !diagnosis) return;
    setAiRxSuggestions("Thinking...");
    const result = await suggestMedications(diagnosis, patient);
    setAiRxSuggestions(result);
  };

  const handleValidatePrescription = async () => {
    if (!patient || !newPrescription.medicationName) return;
    setIsValidatingRx(true);
    const result = await validatePrescription(newPrescription.medicationName, prescriptions, patient);
    setSafetyCheck(result);
    setIsValidatingRx(false);
  };

  const handleAddPrescription = async () => {
    if (newPrescription.medicationName && patient && user) {
        try {
            const rxData = {
                patientId: patient.id,
                medicationName: newPrescription.medicationName,
                dosage: newPrescription.dosage,
                frequency: newPrescription.frequency,
                duration: newPrescription.duration,
                startDate: new Date().toISOString().split('T')[0],
            };
            await createPrescription(rxData, user.id);
            
            // Refresh
            const updatedRx = await getPrescriptions(patient.id);
            setPrescriptions(updatedRx);

            setShowAddPrescription(false);
            setNewPrescription({ medicationName: '', dosage: '', frequency: '', duration: '' });
            setSafetyCheck(null);
        } catch (e) {
            alert("Failed to save prescription");
        }
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader className="animate-spin text-teal-600" /></div>;
  if (!patient) return <div className="text-center p-10">Patient not found.</div>;

  return (
    <div className="space-y-6">
      {/* Patient Header */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{patient.name}</h1>
          <div className="flex items-center space-x-4 mt-1 text-sm text-slate-500">
            <span>DOB: {patient.dob}</span>
            <span>•</span>
            <span>MRN: {patient.mrn}</span>
            <span>•</span>
            <span className="text-blue-600 font-medium">{patient.gender}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
            {patient.allergies.map(a => (
                <span key={a} className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-bold border border-red-100">
                    Allergy: {a}
                </span>
            ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 bg-white px-6 rounded-t-xl shadow-sm overflow-x-auto">
        <div className="flex space-x-4 min-w-max">
          <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<Activity size={18} />}>Overview</TabButton>
          <TabButton active={activeTab === 'consultation'} onClick={() => setActiveTab('consultation')} icon={<BrainCircuit size={18} />}>Clinical History</TabButton>
          <TabButton active={activeTab === 'labs'} onClick={() => setActiveTab('labs')} icon={<TestTube size={18} />}>Labs</TabButton>
          <TabButton active={activeTab === 'prescriptions'} onClick={() => setActiveTab('prescriptions')} icon={<Pill size={18} />}>Prescriptions</TabButton>
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white p-6 rounded-b-xl shadow-sm border-x border-b border-slate-100 min-h-[500px]">
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Vitals Trend (Blood Pressure)</h3>
              <div className="h-72 w-full">
                {vitals.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={vitals}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="timestamp" tickFormatter={(t) => new Date(t).toLocaleDateString()} stroke="#94a3b8" fontSize={12} />
                        <YAxis stroke="#94a3b8" fontSize={12} />
                        <Tooltip />
                        <Line type="monotone" dataKey="systolic" stroke="#ef4444" strokeWidth={2} name="Systolic" />
                        <Line type="monotone" dataKey="diastolic" stroke="#3b82f6" strokeWidth={2} name="Diastolic" />
                    </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center text-slate-400">No vitals recorded</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CONSULTATION / HISTORY TAB */}
        {activeTab === 'consultation' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="overflow-y-auto max-h-[80vh] pr-2">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-800">Structured History Taking</h3>
                    <button className="text-xs text-teal-600 hover:underline font-medium flex items-center">
                        <FileText size={14} className="mr-1" /> Load Template
                    </button>
                </div>

                <SectionAccordion title="1. Chief Complaint (CC)" isOpen={openSections['cc']} onToggle={() => toggleSection('cc')}>
                    <textarea 
                        className="w-full h-20 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none text-sm"
                        placeholder="What brings the patient in today?"
                        value={clinicalNotes.chiefComplaint}
                        onChange={(e) => setClinicalNotes({...clinicalNotes, chiefComplaint: e.target.value})}
                    />
                </SectionAccordion>

                <SectionAccordion title="2. History of Present Illness (HPI)" isOpen={openSections['hpi']} onToggle={() => toggleSection('hpi')}>
                    <textarea 
                        className="w-full h-32 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none text-sm"
                        placeholder="Chronological description..."
                        value={clinicalNotes.hpi}
                        onChange={(e) => setClinicalNotes({...clinicalNotes, hpi: e.target.value})}
                    />
                </SectionAccordion>

                <SectionAccordion title="3. Past Medical History (PMH)" isOpen={openSections['pmh']} onToggle={() => toggleSection('pmh')}>
                    <textarea 
                        className="w-full h-24 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none text-sm"
                        placeholder="Previous illnesses..."
                        value={clinicalNotes.pmh}
                        onChange={(e) => setClinicalNotes({...clinicalNotes, pmh: e.target.value})}
                    />
                    <div className="mt-2 flex gap-2">
                        {patient.chronicConditions.map(c => (
                            <span key={c} className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">{c}</span>
                        ))}
                    </div>
                </SectionAccordion>

                <SectionAccordion title="4. Family & Social History" isOpen={openSections['social']} onToggle={() => toggleSection('social')}>
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs font-medium text-slate-500 block mb-1">Family History</label>
                            <textarea 
                                className="w-full h-16 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none text-sm"
                                placeholder="Hereditary diseases..."
                                value={clinicalNotes.familyHistory}
                                onChange={(e) => setClinicalNotes({...clinicalNotes, familyHistory: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-slate-500 block mb-1">Social History</label>
                            <textarea 
                                className="w-full h-16 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none text-sm"
                                placeholder="Smoking, alcohol..."
                                value={clinicalNotes.socialHistory}
                                onChange={(e) => setClinicalNotes({...clinicalNotes, socialHistory: e.target.value})}
                            />
                        </div>
                    </div>
                </SectionAccordion>

                <SectionAccordion title="5. Review of Systems (ROS)" isOpen={openSections['ros']} onToggle={() => toggleSection('ros')}>
                    <textarea 
                        className="w-full h-24 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none text-sm"
                        placeholder="General, HEENT, Respiratory..."
                        value={clinicalNotes.reviewOfSystems}
                        onChange={(e) => setClinicalNotes({...clinicalNotes, reviewOfSystems: e.target.value})}
                    />
                </SectionAccordion>

                <div className="mt-6 pt-6 border-t border-slate-200">
                    <label className="block text-sm font-bold text-slate-700 mb-1">Working Diagnosis</label>
                    <input 
                        type="text" 
                        placeholder="e.g., Acute Bronchitis" 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 mb-4"
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                    />
                    <button
                        onClick={handleAiSupport}
                        disabled={aiLoading || !clinicalNotes.chiefComplaint}
                        className={`w-full py-3 rounded-lg font-bold text-white flex items-center justify-center space-x-2 transition-all
                        ${aiLoading || !clinicalNotes.chiefComplaint ? 'bg-slate-300 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md'}
                        `}
                    >
                        {aiLoading ? <span>Analyzing Clinical Data...</span> : <><BrainCircuit size={20} /><span>Generate Clinical Support</span></>}
                    </button>
                </div>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 h-full min-h-[600px] flex flex-col">
               <h3 className="text-sm font-bold text-slate-500 uppercase mb-3 flex items-center">
                  <BrainCircuit size={16} className="mr-2 text-purple-500" />
                  AI Clinical Decision Support
               </h3>
               {aiSuggestion ? (
                   <div className="prose prose-sm max-w-none text-slate-700 overflow-y-auto flex-1 custom-scrollbar pr-2">
                       {aiSuggestion.split('\n').map((line, i) => (
                           <p key={i} className={`mb-2 ${line.startsWith('#') ? 'font-bold text-slate-900' : ''} ${line.includes('Red Flag') ? 'text-red-600 font-bold' : ''}`}>
                               {line.replace(/^#+\s/, '')}
                           </p>
                       ))}
                   </div>
               ) : (
                   <div className="flex flex-col items-center justify-center h-full text-slate-400">
                       <BrainCircuit size={48} className="mb-4 opacity-20" />
                       <p className="text-center font-medium">Clinical Intelligence Standby</p>
                       <p className="text-center text-xs mt-2 max-w-xs">Fill out the history sections and click "Generate Clinical Support" to get differential diagnoses and red flag alerts.</p>
                   </div>
               )}
            </div>
          </div>
        )}

        {/* LABS TAB */}
        {activeTab === 'labs' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">Lab History</h3>
              <button className="text-sm bg-teal-50 text-teal-700 px-3 py-1.5 rounded-lg border border-teal-100 font-medium flex items-center hover:bg-teal-100">
                <Plus size={16} className="mr-1" /> Order New Lab
              </button>
            </div>
            <div className="space-y-4">
              {labs.map(lab => (
                <div key={lab.id} className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 px-4 py-3 flex justify-between items-center border-b border-slate-200">
                    <span className="font-semibold text-slate-800">{lab.tests.join(', ')}</span>
                    <span className={`text-xs px-2 py-1 rounded font-medium ${lab.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{lab.status}</span>
                  </div>
                  {lab.results && (
                    <div className="p-4">
                      <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-slate-500"><th>Test</th><th>Value</th><th>Range</th><th>Flag</th></tr>
                        </thead>
                        <tbody>
                            {lab.results.map((res, idx) => (
                                <tr key={idx} className="border-t border-slate-100">
                                    <td className="py-2 text-slate-700">{res.testName}</td>
                                    <td className="py-2 font-medium">{res.value} {res.unit}</td>
                                    <td className="py-2 text-slate-500">{res.referenceRange}</td>
                                    <td className="py-2">{res.flag !== 'Normal' && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold">{res.flag}</span>}</td>
                                </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
              {labs.length === 0 && <div className="text-slate-400 italic text-sm">No labs found.</div>}
            </div>
          </div>
        )}

        {/* PRESCRIPTIONS TAB */}
        {activeTab === 'prescriptions' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">Current Medications</h3>
              <div className="flex space-x-2">
                  <button 
                    onClick={() => setShowPrintPreview(true)}
                    className="text-sm bg-white text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 font-medium flex items-center hover:bg-slate-50"
                  >
                    <Printer size={16} className="mr-1" /> Print
                  </button>
                  <button 
                    onClick={() => setShowAddPrescription(true)}
                    className="text-sm bg-teal-600 text-white px-3 py-1.5 rounded-lg font-medium flex items-center hover:bg-teal-700 shadow-sm"
                  >
                    <Plus size={16} className="mr-1" /> New Prescription
                  </button>
              </div>
            </div>

            {/* Active Prescriptions List */}
            <div className="grid grid-cols-1 gap-4">
                {prescriptions.filter(p => p.status === 'Active').map(rx => (
                    <div key={rx.id} className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex justify-between items-center">
                        <div>
                            <h4 className="font-bold text-teal-700 text-lg">{rx.medicationName} <span className="text-slate-400 text-sm font-normal ml-2">{rx.dosage}</span></h4>
                            <p className="text-sm text-slate-600 mt-1">{rx.frequency} • {rx.duration}</p>
                            <p className="text-xs text-slate-400 mt-2">Prescribed by {rx.prescribedBy} on {rx.startDate}</p>
                        </div>
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">Active</span>
                    </div>
                ))}
                {prescriptions.filter(p => p.status === 'Active').length === 0 && (
                    <div className="text-center p-8 bg-slate-50 rounded-lg border border-dashed border-slate-300 text-slate-400">
                        No active prescriptions.
                    </div>
                )}
            </div>

            {/* Add Prescription Modal/Form */}
            {showAddPrescription && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-slate-800">Write New Prescription</h2>
                            <button onClick={() => setShowAddPrescription(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                        </div>
                        
                        <div className="p-6 space-y-6">
                            {/* AI Suggestions Section */}
                            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="text-indigo-800 font-bold text-sm flex items-center">
                                        <BrainCircuit size={16} className="mr-2" /> AI Medication Suggestions
                                    </h4>
                                    {!aiRxSuggestions && (
                                        <button 
                                            onClick={handleSuggestMeds}
                                            disabled={!diagnosis}
                                            className="text-xs bg-indigo-600 text-white px-2 py-1 rounded disabled:opacity-50"
                                        >
                                            Suggest for "{diagnosis || 'Diagnosis'}"
                                        </button>
                                    )}
                                </div>
                                {aiRxSuggestions && (
                                     <div className="text-sm text-indigo-700 whitespace-pre-line pl-6 border-l-2 border-indigo-200">
                                        {aiRxSuggestions}
                                     </div>
                                )}
                                {!diagnosis && !aiRxSuggestions && <p className="text-xs text-indigo-400 italic">Enter a diagnosis in Clinical History tab to get suggestions.</p>}
                            </div>

                            {/* Form */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Medication Name</label>
                                    <div className="relative">
                                        <input 
                                            type="text" 
                                            list="med-formulary"
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                            value={newPrescription.medicationName}
                                            onChange={(e) => setNewPrescription({...newPrescription, medicationName: e.target.value})}
                                            placeholder="Start typing..."
                                        />
                                        <datalist id="med-formulary">
                                            {MOCK_MEDICATIONS.map(m => <option key={m.id} value={m.name}>{m.category}</option>)}
                                        </datalist>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Dosage</label>
                                    <input 
                                        type="text" 
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                        placeholder="e.g., 500mg"
                                        value={newPrescription.dosage}
                                        onChange={(e) => setNewPrescription({...newPrescription, dosage: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Frequency</label>
                                    <select 
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                                        value={newPrescription.frequency}
                                        onChange={(e) => setNewPrescription({...newPrescription, frequency: e.target.value})}
                                    >
                                        <option value="">Select Frequency</option>
                                        <option value="Once daily">Once daily (QD)</option>
                                        <option value="Twice daily">Twice daily (BID)</option>
                                        <option value="Three times daily">Three times daily (TID)</option>
                                        <option value="Every 6 hours">Every 6 hours (Q6H)</option>
                                        <option value="As needed">As needed (PRN)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Duration</label>
                                    <input 
                                        type="text" 
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                        placeholder="e.g., 7 days"
                                        value={newPrescription.duration}
                                        onChange={(e) => setNewPrescription({...newPrescription, duration: e.target.value})}
                                    />
                                </div>
                            </div>

                            {/* Safety Check Section */}
                            <div className="pt-4 border-t border-slate-100">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-medium text-slate-700">Safety Checks</h4>
                                    <button 
                                        onClick={handleValidatePrescription}
                                        disabled={!newPrescription.medicationName || isValidatingRx}
                                        className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded transition-colors disabled:opacity-50"
                                    >
                                        {isValidatingRx ? 'Checking External DB...' : 'Run Interaction Check'}
                                    </button>
                                </div>
                                
                                {safetyCheck && (
                                    <div className={`p-3 rounded-lg border text-sm ${safetyCheck.safe ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                                        <div className="flex items-start gap-2">
                                            {safetyCheck.safe ? <Check size={18} className="mt-0.5 flex-shrink-0" /> : <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" />}
                                            <div>
                                                <p className="font-bold">{safetyCheck.safe ? 'No Interactions Detected' : 'Warning Detected'}</p>
                                                {safetyCheck.warning && <p className="mt-1 opacity-90 whitespace-pre-line">{safetyCheck.warning}</p>}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end space-x-3 rounded-b-xl">
                            <button onClick={() => setShowAddPrescription(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-medium transition-colors">Cancel</button>
                            <button 
                                onClick={handleAddPrescription}
                                disabled={!newPrescription.medicationName || !newPrescription.dosage}
                                className="px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium shadow-sm disabled:opacity-50 transition-colors"
                            >
                                Sign & Prescribe
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Print Preview Modal */}
            {showPrintPreview && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-lg h-[80vh] overflow-y-auto shadow-2xl relative">
                        <button 
                            onClick={() => setShowPrintPreview(false)} 
                            className="absolute top-2 right-2 bg-red-100 text-red-600 p-2 rounded-full hover:bg-red-200"
                        >
                            <X size={20} />
                        </button>

                        {/* Simulated Paper */}
                        <div className="p-8 font-serif text-slate-900">
                            <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
                                <h1 className="text-3xl font-bold tracking-wider">MediCore Hospital</h1>
                                <p className="text-sm text-slate-600 mt-1">123 Medical Center Blvd, Metropolis, NY</p>
                                <p className="text-sm text-slate-600">Phone: (555) 123-4567</p>
                            </div>

                            <div className="flex justify-between text-sm mb-6 border-b border-slate-200 pb-4">
                                <div>
                                    <p><span className="font-bold">Name:</span> {patient.name}</p>
                                    <p><span className="font-bold">DOB:</span> {patient.dob}</p>
                                </div>
                                <div className="text-right">
                                    <p><span className="font-bold">Date:</span> {new Date().toLocaleDateString()}</p>
                                    <p><span className="font-bold">MRN:</span> {patient.mrn}</p>
                                </div>
                            </div>

                            <div className="mb-8 min-h-[300px]">
                                <div className="text-4xl font-bold text-slate-800 mb-6 ml-2 font-mono">Rx</div>
                                <ul className="space-y-6">
                                    {prescriptions.filter(p => p.status === 'Active').map((rx, i) => (
                                        <li key={i} className="pl-4 border-l-4 border-slate-800">
                                            <p className="text-xl font-bold">{rx.medicationName} {rx.dosage}</p>
                                            <p className="text-lg italic">{rx.frequency}</p>
                                            <p className="text-sm text-slate-500 mt-1">Dispense: {rx.duration}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-12 pt-8 border-t-2 border-slate-800 flex justify-between items-end">
                                <div className="text-xs text-slate-400">
                                    <p>Electronically signed by</p>
                                    <p className="text-slate-900 font-bold text-lg font-signature">{user?.name || 'Physician'}</p>
                                    <p>License No: 123456789</p>
                                </div>
                                <div className="border-t border-slate-400 w-48 text-center pt-1">
                                    <p className="text-xs uppercase font-bold">Doctor's Signature</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
