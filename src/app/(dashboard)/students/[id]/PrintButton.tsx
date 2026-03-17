'use client';

import { FileText } from 'lucide-react';

export default function PrintButton() {
  return (
    <button 
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition flex items-center gap-2 print:hidden"
      onClick={() => window.print()}
    >
      <FileText size={18} /> Cetak / PDF
    </button>
  );
}
