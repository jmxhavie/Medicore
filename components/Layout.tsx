import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { Role } from '../types';
import { MOCK_NOTIFICATIONS } from '../services/mockData';
import { 
  Activity, 
  Users, 
  FlaskConical, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Menu,
  Stethoscope,
  MessageSquare,
  Bell,
  X
} from 'lucide-react';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const unreadCount = MOCK_NOTIFICATIONS.filter(n => !n.read && n.userId === user?.id).length;
  const myNotifications = MOCK_NOTIFICATIONS.filter(n => n.userId === user?.id);

  const isActive = (path: string) => location.pathname === path;

  const navItemClass = (path: string) => `
    flex items-center px-4 py-3 mb-1 rounded-lg transition-colors
    ${isActive(path) 
      ? 'bg-teal-600 text-white shadow-md' 
      : 'text-slate-600 hover:bg-slate-100'}
  `;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-20`}
      >
        <div className="h-16 flex items-center justify-center border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-teal-600 rounded-md flex items-center justify-center text-white font-bold">
              M
            </div>
            {sidebarOpen && <span className="text-xl font-bold text-slate-800">MediCore</span>}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <Link to="/" className={navItemClass('/')}>
            <LayoutDashboard size={20} />
            {sidebarOpen && <span className="ml-3 font-medium">Dashboard</span>}
          </Link>

          {(user?.role === Role.DOCTOR || user?.role === Role.NURSE || user?.role === Role.HOSPITAL_ADMIN) && (
            <Link to="/patients" className={navItemClass('/patients')}>
              <Users size={20} />
              {sidebarOpen && <span className="ml-3 font-medium">Patients</span>}
            </Link>
          )}

          {(user?.role === Role.LAB_TECH || user?.role === Role.DOCTOR || user?.role === Role.HOSPITAL_ADMIN) && (
            <Link to="/lab-queue" className={navItemClass('/lab-queue')}>
              <FlaskConical size={20} />
              {sidebarOpen && <span className="ml-3 font-medium">Lab Queue</span>}
            </Link>
          )}

          <Link to="/messages" className={navItemClass('/messages')}>
            <MessageSquare size={20} />
            {sidebarOpen && <span className="ml-3 font-medium">Messages</span>}
          </Link>

          {(user?.role === Role.SUPER_ADMIN || user?.role === Role.HOSPITAL_ADMIN) && (
            <Link to="/admin" className={navItemClass('/admin')}>
              <Settings size={20} />
              {sidebarOpen && <span className="ml-3 font-medium">Admin</span>}
            </Link>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="ml-3 font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10 relative">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-500 hover:text-slate-700">
            <Menu size={24} />
          </button>

          <div className="flex items-center space-x-6">
            {/* Notifications */}
            <div className="relative">
                <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="text-slate-500 hover:text-teal-600 relative transition-colors"
                >
                    <Bell size={24} />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white">
                            {unreadCount}
                        </span>
                    )}
                </button>
                
                {/* Notifications Dropdown */}
                {showNotifications && (
                    <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50">
                        <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-700 text-sm">Notifications</h3>
                            <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {myNotifications.length > 0 ? (
                                myNotifications.map(n => (
                                    <div key={n.id} className={`p-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer ${!n.read ? 'bg-blue-50/50' : ''}`}>
                                        <div className="flex justify-between items-start mb-1">
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                                                n.type === 'Lab' ? 'bg-red-100 text-red-700' : 
                                                n.type === 'Task' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                                            }`}>
                                                {n.type}
                                            </span>
                                            <span className="text-[10px] text-slate-400">{new Date(n.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                        <p className="text-sm font-medium text-slate-800">{n.title}</p>
                                        <p className="text-xs text-slate-500 line-clamp-2">{n.message}</p>
                                    </div>
                                ))
                            ) : (
                                <div className="p-6 text-center text-slate-400 text-sm">No notifications</div>
                            )}
                        </div>
                        <div className="p-2 text-center border-t border-slate-100 bg-slate-50">
                            <button className="text-xs text-teal-600 font-medium hover:underline">Mark all as read</button>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.role.replace('_', ' ')}</p>
              </div>
              <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold">
                {user?.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};