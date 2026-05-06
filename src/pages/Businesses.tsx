import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { Link } from 'react-router-dom';
import { Search, Plus, MapPin, Globe, Phone } from 'lucide-react';

export default function Businesses() {
  const { token } = useAuthStore();
  const [businesses, setBusinesses] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/businesses', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setBusinesses(data))
      .catch(console.error);
  }, [token]);

  return (
    <div className="max-w-7xl mx-auto flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
            <h1 className="text-lg font-semibold text-slate-800">Businesses</h1>
        </div>
        <Link 
            to="/businesses/new" 
            className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
            <Plus className="w-4 h-4 mr-2" />
            Add Business
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex-1">
        <ul className="divide-y divide-slate-100">
            {businesses.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-sm">
                    No businesses found. Add your first location!
                </div>
            ) : businesses.map((business) => (
                <li key={business.id}>
                    <Link to={`/businesses/${business.id}`} className="block hover:bg-slate-50 p-6 transition-colors">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <h3 className="text-sm font-bold text-slate-800 mb-2">{business.name}</h3>
                                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                                    {business.address && (
                                        <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400"/> {business.address}</div>
                                    )}
                                    {business.website && (
                                        <div className="flex items-center gap-1.5"><Globe className="w-4 h-4 text-slate-400"/> {business.website}</div>
                                    )}
                                    {business.phone && (
                                        <div className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-slate-400"/> {business.phone}</div>
                                    )}
                                </div>
                            </div>
                            <div className="ml-4">
                                <span className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-[10px] font-bold text-slate-600 tracking-wide uppercase">
                                    {business.category}
                                </span>
                            </div>
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
