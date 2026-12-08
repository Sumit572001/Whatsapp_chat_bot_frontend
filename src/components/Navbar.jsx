import React from 'react';
import { Building2 } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="h-16 border-b border-stone-200 bg-white/95 backdrop-blur-md px-6 flex items-center justify-between shrink-0 sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Nyati Group</h1>
          <p className="text-xs text-slate-500">WhatsApp Business Automation • Construction & Real Estate</p>
        </div>
      </div>
    </header>
  );
}
