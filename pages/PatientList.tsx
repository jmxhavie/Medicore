
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPatients } from '../services/dbService';
import { Patient } from '../types';
import { Search, Plus, Filter, Loader } from 'lucide-react';

export const PatientList: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
        const data = await getPatients();
        setPatients(data);
    } catch (e) {
        console.error("Failed to load patients", e);
    } finally {
        setLoading(false);
    }
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.mrn && p.mrn.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return <div className="flex justify-center items-center h-64"><Loader className="animate-spin text-teal-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800">Patients</h1>
        <button className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors shadow-sm">
          <Plus size={18} />
          <span>Register Patient</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search by name or MRN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>
          <button className="flex items-center space-x-2 text-slate-600 px-3 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">
            <Filter size={18} />
            <span>Filters</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-medium">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">MRN</th>
                <th className="px-6 py-3">DOB / Gender</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Conditions</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.map(patient => (
                <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-800">{patient.name}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 text-sm">{patient.mrn}</td>
                  <td className="px-6 py-4 text-slate-600 text-sm">
                    {patient.dob} <span className="text-slate-400">/</span> {patient.gender}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium
                      ${patient.status === 'Admitted' ? 'bg-red-100 text-red-700' : 
                        patient.status === 'Discharged' ? 'bg-green-100 text-green-700' : 
                        'bg-blue-100 text-blue-700'}`}>
                      {patient.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {patient.chronicConditions && patient.chronicConditions.length > 0 ? patient.chronicConditions.join(', ') : '-'}
                  </td>
                  <td className="px-6 py-4">
                    <Link 
                      to={`/patients/${patient.id}`}
                      className="text-teal-600 hover:text-teal-800 text-sm font-medium"
                    >
                      View Record
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredPatients.length === 0 && (
             <div className="p-8 text-center text-slate-400">
                No patients found.
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
