import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { CheckCircle2, Clock, AlertCircle, ExternalLink } from 'lucide-react';

export default function BusinessDetail({ isNew = false }: { isNew?: boolean }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '', address: '', phone: '', email: '', website: '', category: '', description: ''
  });
  
  const [business, setBusiness] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);

  useEffect(() => {
    if (!isNew && id) {
      fetch(`/api/businesses/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        setBusiness(data.business);
        setListings(data.listings || []);
        setFormData(data.business);
        setLoading(false);
      })
      .catch(console.error);
    }
  }, [id, isNew, token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNew) return; // For MVP, we only create
    
    setSaving(true);
    try {
      const res = await fetch('/api/businesses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (res.ok) {
        navigate(`/businesses/${data.businessId}`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'live': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'pending': return <Clock className="w-5 h-5 text-amber-500" />;
      case 'failed': return <AlertCircle className="w-5 h-5 text-red-500" />;
      default: return null;
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Form */}
      <div className="lg:col-span-2">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">
            {isNew ? 'Submit New Business' : 'Business Details'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Business Name</label>
                <input 
                  type="text" required readOnly={!isNew}
                  value={formData.name || ''}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Full Address</label>
                <input 
                  type="text" readOnly={!isNew}
                  value={formData.address || ''}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Phone</label>
                <input 
                  type="text" readOnly={!isNew}
                  value={formData.phone || ''}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Website</label>
                <input 
                  type="url" readOnly={!isNew}
                  value={formData.website || ''}
                  onChange={e => setFormData({...formData, website: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                <input 
                  type="text" readOnly={!isNew}
                  value={formData.category || ''}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Description</label>
                <textarea 
                  rows={4} readOnly={!isNew}
                  value={formData.description || ''}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {isNew && (
              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button
                  type="submit" disabled={saving}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg text-sm font-semibold transition-colors"
                >
                  {saving ? 'Distributing to Platforms...' : 'Submit Business & Distribute'}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Right Column: Platform Status (Only if not new) */}
      {!isNew && (
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">Distribution Engine</h3>
            </div>
            
            <table className="w-full text-left border-collapse">
              <tbody className="text-sm">
                {listings.map(listing => (
                    <tr key={listing.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-800 capitalize">{listing.platform}</span>
                           <span className={`text-[11px] font-bold ${listing.type === 'api' ? 'text-blue-600' : 'text-orange-600'}`}>
                             {listing.type === 'api' ? 'API' : 'Manual'}
                           </span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                            {listing.status === 'live' ? (
                                <span className="text-[11px] px-2 py-0.5 bg-green-100 text-green-700 rounded">Live</span>
                            ) : listing.status === 'failed' ? (
                                <span className="text-[11px] px-2 py-0.5 bg-red-100 text-red-700 rounded">Failed</span>
                            ) : (
                                <span className="text-[11px] px-2 py-0.5 bg-orange-100 text-orange-700 rounded">Pending Action</span>
                            )}
                        </div>
                        {listing.status === 'live' && listing.type === 'manual' && listing.task_id && (
                           <div className="text-[10px] text-slate-500 mt-1">Task completed by staff</div>
                        )}
                      </td>
                    </tr>
                ))}
                {listings.length === 0 && (
                    <tr><td className="px-6 py-4 text-slate-500 text-xs">No distribution records found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
