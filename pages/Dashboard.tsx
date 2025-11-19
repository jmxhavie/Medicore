import React from 'react';
import { useAuth } from '../App';
import { Role } from '../types';
import { MOCK_PATIENTS, MOCK_LABS } from '../services/mockData';
import { Users, ClipboardList, AlertTriangle, CheckCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
    <div className={`p-3 rounded-lg ${color} text-white`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const pendingLabs = MOCK_LABS.filter(l => l.status === 'Pending').length;
  const criticalLabs = MOCK_LABS.reduce((acc, curr) => acc + (curr.results?.some(r => r.flag === 'Critical') ? 1 : 0), 0);
  
  const chartData = [
    { name: 'Mon', patients: 12, labs: 5 },
    { name: 'Tue', patients: 19, labs: 10 },
    { name: 'Wed', patients: 15, labs: 8 },
    { name: 'Thu', patients: 22, labs: 15 },
    { name: 'Fri', patients: 18, labs: 12 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Welcome back, {user?.name}</h1>
        <p className="text-slate-500">Here is your hospital overview for today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Patients" 
          value={MOCK_PATIENTS.length} 
          icon={<Users size={24} />} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Pending Labs" 
          value={pendingLabs} 
          icon={<ClipboardList size={24} />} 
          color="bg-amber-500" 
        />
        <StatCard 
          title="Critical Results" 
          value={criticalLabs} 
          icon={<AlertTriangle size={24} />} 
          color="bg-red-500" 
        />
        <StatCard 
          title="Completed Visits" 
          value={24} 
          icon={<CheckCircle size={24} />} 
          color="bg-teal-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Weekly Activity</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="patients" fill="#0d9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="labs" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Tasks */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Pending Tasks</h3>
          <div className="space-y-3">
            {MOCK_LABS.filter(l => l.status === 'Pending').slice(0, 3).map(lab => (
              <div key={lab.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <div>
                    <p className="text-sm font-medium text-slate-700">Lab Request: {lab.tests.join(', ')}</p>
                    <p className="text-xs text-slate-400">Patient ID: {lab.patientId}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded">
                  Pending
                </span>
              </div>
            ))}
            {MOCK_LABS.length === 0 && <p className="text-slate-400 text-sm">No pending tasks.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};