import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { ExternalLink, CheckCircle2 } from 'lucide-react';

export default function Tasks() {
  const { token, user } = useAuthStore();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  if (user?.role === 'owner') {
    return <div className="p-8 text-red-500">Access Denied: Staff/Admin only.</div>;
  }

  const fetchTasks = () => {
    fetch('/api/tasks', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => { setTasks(data); setLoading(false); })
      .catch(console.error);
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  const handleComplete = async (taskId: string) => {
    const proofUrl = prompt("Enter proof URL (e.g. public link to listing):");
    if (!proofUrl) return;

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'completed', proof_url: proofUrl, assigned_to_user_id: user?.id })
      });
      fetchTasks(); // Refresh list
    } catch (error) {
      console.error(error);
      alert("Failed to complete task.");
    }
  };

  if (loading) return <div className="p-8">Loading manual tasks...</div>;

  return (
    <div className="max-w-7xl mx-auto flex flex-col h-full">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-800">Task Queue</h1>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
           <h3 className="font-bold text-slate-800">Assigned Manual Tasks</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 text-[11px] text-slate-500 font-bold uppercase">
            <tr>
              <th className="px-6 py-3">Business</th>
              <th className="px-6 py-3">Target Platform</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {tasks.map(task => (
              <tr key={task.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-medium text-slate-800">{task.business_name}</div>
                  <div className="text-[10px] text-slate-500 mt-1">ID: {task.business_id.substring(0,8)}...</div>
                </td>
                <td className="px-6 py-4">
                  <span className="capitalize text-[11px] font-bold text-slate-600 px-2 py-1 bg-slate-100 rounded">{task.platform}</span>
                </td>
                <td className="px-6 py-4">
                  {task.status === 'completed' ? (
                    <span className="text-[11px] px-2 py-0.5 bg-green-100 text-green-700 rounded">
                      Completed
                    </span>
                  ) : (
                    <span className="text-[11px] px-2 py-0.5 bg-orange-100 text-orange-700 rounded">
                      Pending Action
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  {task.status !== 'completed' ? (
                    <button 
                      onClick={() => handleComplete(task.id)}
                      className="text-indigo-600 font-bold text-xs hover:text-indigo-800"
                    >
                      Complete Task
                    </button>
                  ) : (
                    <a href={task.proof_url} target="_blank" rel="noopener noreferrer" className="text-slate-500 font-bold text-xs hover:text-slate-700 flex items-center justify-end gap-1">
                      View Proof <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
                <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-xs text-slate-500">
                        No pending manual tasks! All caught up.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
