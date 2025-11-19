
import React, { useState, createContext, useContext, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { User, Role } from './types';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { PatientList } from './pages/PatientList';
import { PatientDetail } from './pages/PatientDetail';
import { LabQueue } from './pages/LabQueue';
import { AdminPanel } from './pages/AdminPanel';
import { Messages } from './pages/Messages';
import { supabase } from './lib/supabase';
import { getCurrentProfile } from './services/dbService';

// --- Auth Context ---
interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>(null!);

export const useAuth = () => useContext(AuthContext);

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const profile = await getCurrentProfile();
        if (profile) setUser(profile);
      }
      setLoading(false);
    };

    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const profile = await getCurrentProfile();
        if (profile) setUser(profile);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Standardizing the login function to just update local state if needed, 
  // but actual login happens in LoginPage via supabase.auth.signIn
  const login = (userData: User) => {
    setUser(userData);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// --- Protected Route Wrapper ---
const ProtectedRoute: React.FC<{ children: React.ReactElement; allowedRoles?: Role[] }> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// --- Main App Component ---
export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/" element={<Layout />}>
            <Route index element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            
            <Route path="patients" element={
              <ProtectedRoute allowedRoles={[Role.DOCTOR, Role.NURSE, Role.HOSPITAL_ADMIN]}>
                <PatientList />
              </ProtectedRoute>
            } />

            <Route path="patients/:id" element={
              <ProtectedRoute allowedRoles={[Role.DOCTOR, Role.NURSE, Role.HOSPITAL_ADMIN, Role.LAB_TECH]}>
                <PatientDetail />
              </ProtectedRoute>
            } />

            <Route path="lab-queue" element={
              <ProtectedRoute allowedRoles={[Role.LAB_TECH, Role.DOCTOR, Role.HOSPITAL_ADMIN]}>
                <LabQueue />
              </ProtectedRoute>
            } />

            <Route path="messages" element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            } />

            <Route path="admin" element={
              <ProtectedRoute allowedRoles={[Role.SUPER_ADMIN, Role.HOSPITAL_ADMIN]}>
                <AdminPanel />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
