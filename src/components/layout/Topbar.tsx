import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { LogOut, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Topbar() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-end px-8 z-10">
      <div className="flex items-center gap-4">
        <button className="text-slate-500 hover:text-slate-700">
          <Bell className="w-5 h-5" />
        </button>
        <button 
          onClick={handleLogout}
          className="flex items-center text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors tracking-wide uppercase"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </button>
      </div>
    </header>
  );
}
