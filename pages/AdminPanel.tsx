import React from 'react';
import { MOCK_USERS } from '../services/mockData';
import { Settings, Building2, Users, UserPlus } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Hospital Administration</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-4">
             <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Building2 size={20} /></div>
             <h3 className="font-bold text-slate-700">Departments</h3>
          </div>
          <p className="text-3xl font-bold text-slate-800 mb-2">5</p>
          <button className="text-sm text-purple-600 font-medium hover:underline">Manage Departments</button>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-4">
             <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Users size={20} /></div>
             <h3 className="font-bold text-slate-700">Active Staff</h3>
          </div>
          <p className="text-3xl font-bold text-slate-800 mb-2">{MOCK_USERS.length}</p>
          <button className="text-sm text-blue-600 font-medium hover:underline">Manage Users</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
         <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">User Directory</h3>
            <button className="flex items-center space-x-2 text-sm bg-slate-900 text-white px-3 py-2 rounded-lg hover:bg-slate-800">
                <UserPlus size={16} />
                <span>Invite User</span>
            </button>
         </div>
         <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase font-medium">
                <tr>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Department</th>
                    <th className="px-6 py-3">Status</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {MOCK_USERS.map(u => (
                    <tr key={u.id}>
                        <td className="px-6 py-4 font-medium text-slate-800">{u.name}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{u.role}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{u.departmentId || '-'}</td>
                        <td className="px-6 py-4"><span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Active</span></td>
                    </tr>
                ))}
            </tbody>
         </table>
      </div>
    </div>
  );
};