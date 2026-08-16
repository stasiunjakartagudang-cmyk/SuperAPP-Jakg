import React from 'react';
import { Radio, CalendarDays } from 'lucide-react';

interface HeaderProps {
  pageTitle: string;
}

export const Header: React.FC<HeaderProps> = ({ pageTitle }) => {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className="text-xl font-bold text-[#00205B]">{pageTitle}</h1>
        <p className="text-xs text-slate-500 flex items-center mt-1">
          <CalendarDays className="w-3.5 h-3.5 mr-1 text-[#F26522]" />
          Sistem Informasi & Operasional Stasiun Besar B Jakartagudang (JAKG)
        </p>
      </div>

      <div className="flex items-center space-x-3">
        <div className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-200">
          <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
          <span>Terkoneksi Google Sheets Live</span>
        </div>

        <div className="w-10 h-10 rounded-xl bg-[#00205B] text-white flex items-center justify-center font-bold text-sm shadow-md border border-white/20">
          JAKG
        </div>
      </div>
    </div>
  );
};

