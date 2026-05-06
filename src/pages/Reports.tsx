import React from 'react';

export default function Reports() {
  return (
    <div className="max-w-7xl mx-auto flex flex-col items-center justify-center h-full p-8 text-center bg-white rounded-xl border border-slate-200">
      <h1 className="text-lg font-semibold text-slate-800 mb-2">Reports & Export</h1>
      <p className="text-sm text-slate-500">Select your criteria to export your listing statuses in CSV or PDF formats.</p>
      <div className="mt-8 flex justify-center space-x-4">
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
          Export as CSV
        </button>
        <button className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
          Export as PDF
        </button>
      </div>
    </div>
  );
}
