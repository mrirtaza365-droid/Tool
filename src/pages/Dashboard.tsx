import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { Building2, ListTodo, Activity, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { token, user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch('/api/dashboard/stats', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(console.error);
  }, [token]);

  if (!stats) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto flex flex-col h-full">
      <div className="mb-8">
        <h1 className="text-lg font-semibold text-slate-800">Welcome back, {user?.email}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Businesses', value: stats.totalBusinesses },
          { label: 'Total Listings Tracked', value: stats.totalListings },
          { label: 'Live Listings', value: stats.liveListings, valueColor: 'text-indigo-600' },
          ...(user?.role !== 'owner' ? [{ label: 'Manual Tasks', value: stats.pendingTasks, valueColor: 'text-orange-600', badge: 'Needs Action' }] : []),
        ].map((stat, i) => {
            return (
                <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between hidden-first">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">{stat.label}</span>
                    <div className="flex items-end justify-between">
                        <span className={`text-3xl font-bold ${stat.valueColor || 'text-slate-900'}`}>{stat.value}</span>
                        {stat.badge && (
                          <span className="text-[10px] text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded">{stat.badge}</span>
                        )}
                    </div>
                </div>
            )
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 flex flex-col p-6">
        <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link to="/businesses/new" className="flex flex-col items-center justify-center p-6 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                <Building2 className="w-8 h-8 text-indigo-600 mb-2" />
                <span className="text-sm font-semibold text-slate-800">Add New Business</span>
                <span className="text-xs text-center text-slate-500 mt-1">Submit a new business & distribute to multiple platforms.</span>
            </Link>
            
            {(user?.role === 'admin' || user?.role === 'staff') && (
                <Link to="/tasks" className="flex flex-col items-center justify-center p-6 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                    <ListTodo className="w-8 h-8 text-orange-500 mb-2" />
                    <span className="text-sm font-semibold text-slate-800">Review Task Queue</span>
                    <span className="text-xs text-center text-slate-500 mt-1">{stats.pendingTasks} pending tasks requiring human validation.</span>
                </Link>
            )}
        </div>
      </div>
    </div>
  );
}
