import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Building2, LayoutDashboard, ListTodo, FileText, Settings, Key } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { cn } from '../../lib/utils';

export function Sidebar() {
  const location = useLocation();
  const { user } = useAuthStore();

  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['owner', 'admin', 'staff'] },
    { name: 'Businesses', path: '/businesses', icon: Building2, roles: ['owner', 'admin', 'staff'] },
    { name: 'Manual Tasks', path: '/tasks', icon: ListTodo, roles: ['admin', 'staff'] },
    { name: 'Reports', path: '/reports', icon: FileText, roles: ['owner', 'admin'] },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-slate-100">
        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center mr-3">
          <Key className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-lg tracking-tight text-slate-900">HybridLists</span>
      </div>

      <div className="flex flex-col flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {links.filter(link => link.roles.includes(user?.role || 'owner')).map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path));
            
            return (
              <Link
                key={link.name}
                to={link.path}
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors gap-3",
                  isActive 
                    ? "bg-slate-100 text-indigo-700" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon className={cn("flex-shrink-0 h-5 w-5")} />
                <span className="truncate">{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="p-4 border-t border-slate-100 mt-auto">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-50">
            <div className="h-9 w-9 rounded-full bg-slate-300 flex items-center justify-center text-white font-bold uppercase">
                {user?.email?.charAt(0)}
            </div>
            <div className="overflow-hidden">
                <p className="text-xs font-bold truncate text-slate-800 uppercase tracking-wide">{user?.role}</p>
                <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
            </div>
        </div>
      </div>
    </div>
  );
}
