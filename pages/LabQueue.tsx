import React, { useState } from 'react';
import { MOCK_LABS, MOCK_PATIENTS } from '../services/mockData';
import { FlaskConical, Check, AlertTriangle } from 'lucide-react';
import { LabRequest, LabResult } from '../types';

export const LabQueue: React.FC = () => {
  const [selectedLab, setSelectedLab] = useState<LabRequest | null>(null);
  // Simple mock input state for result entry
  const [resultValue, setResultValue] = useState('');

  const pendingLabs = MOCK_LABS.filter(l => l.status === 'Pending' || l.status === 'In Progress');

  const getPatientName = (id: string) => MOCK_PATIENTS.find(p => p.id === id)?.name || 'Unknown';

  const handleComplete = () => {
    alert("In a real backend, this would submit the results and notify the doctor.");
    setSelectedLab(null);
    setResultValue('');
  };

  return (
    <div className="h-[calc(100vh-120px)] flex gap-6">
      {/* Queue List */}
      <div className="w-1/3 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="font-bold text-slate-800 flex items-center">
            <FlaskConical size={18} className="mr-2" /> Lab Requests Queue
          </h2>
        </div>
        <div className="overflow-y-auto flex-1 p-2 space-y-2">
          {pendingLabs.map(lab => (
             <div 
                key={lab.id}
                onClick={() => setSelectedLab(lab)}
                className={`p-4 rounded-lg cursor-pointer border transition-all
                  ${selectedLab?.id === lab.id ? 'bg-teal-50 border-teal-500 ring-1 ring-teal-500' : 'bg-white border-slate-200 hover:border-teal-300'}
                `}
             >
                <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-slate-800">{getPatientName(lab.patientId)}</h4>
                    <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">{lab.priority}</span>
                </div>
                <p className="text-sm text-slate-600">{lab.tests.join(', ')}</p>
                <p className="text-xs text-slate-400 mt-2">{new Date(lab.timestamp).toLocaleString()}</p>
             </div>
          ))}
          {pendingLabs.length === 0 && <div className="p-4 text-center text-slate-400">Queue is empty.</div>}
        </div>
      </div>

      {/* Detail / Entry Area */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
        {selectedLab ? (
            <>
                <div className="mb-6 pb-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Enter Results</h2>
                    <p className="text-slate-500">Patient: <span className="font-semibold text-slate-700">{getPatientName(selectedLab.patientId)}</span></p>
                    <p className="text-slate-500">Tests Ordered: {selectedLab.tests.join(', ')}</p>
                </div>

                <div className="flex-1">
                    {/* Mock Form for one test */}
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Result Value ({selectedLab.tests[0]})</label>
                        <div className="flex gap-4">
                            <input 
                                type="text" 
                                value={resultValue}
                                onChange={(e) => setResultValue(e.target.value)}
                                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Enter numeric value..."
                            />
                            <select className="px-4 py-2 border border-slate-300 rounded-lg bg-white">
                                <option>Normal</option>
                                <option>High</option>
                                <option>Low</option>
                                <option>Critical</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                    <button 
                        onClick={handleComplete}
                        className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors"
                    >
                        <Check size={18} />
                        <span>Submit Verified Results</span>
                    </button>
                </div>
            </>
        ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <FlaskConical size={48} className="mb-4 opacity-20" />
                <p>Select a request from the queue to enter results.</p>
            </div>
        )}
      </div>
    </div>
  );
};