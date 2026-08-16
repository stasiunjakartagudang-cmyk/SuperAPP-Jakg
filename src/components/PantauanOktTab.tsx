import React, { useState } from 'react';
import { ExternalLink, Printer, Globe } from 'lucide-react';

interface PantauanOktTabProps {
  oktList: any[];
  jadwalList: any[];
}

export const PantauanOktTab: React.FC<PantauanOktTabProps> = () => {
  const [iframeKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1.5 flex-wrap gap-2">
            <span className="inline-block px-3 py-1 bg-[#00205B] text-white text-[11px] font-bold rounded-lg shadow-sm">
              PORTAL OKT STASIUN BESAR JAKARTAGUDANG
            </span>
            <span className="text-xs text-emerald-700 font-semibold flex items-center bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-1.5"></span>
              Live Synced: <code className="ml-1 text-[11px] font-mono text-emerald-800">opt-dl-dr-jakartagudang-iota.vercel.app</code>
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#00205B]">Pantauan OKT</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Sinkronisasi otomatis real-time dengan portal pemantauan OKT Stasiun Jakarta Gudang.
          </p>
        </div>

        <div className="flex items-center space-x-2.5 flex-wrap gap-2">
          <a 
            href="https://opt-dl-dr-jakartagudang-iota.vercel.app/" 
            target="_blank" 
            rel="noreferrer"
            className="px-4 py-2 bg-[#00205B] hover:bg-[#003085] text-white text-xs font-semibold rounded-xl flex items-center shadow-sm transition"
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Buka Tab Baru
          </a>

          <button 
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center transition"
            title="Cetak Halaman"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" /> Cetak
          </button>
        </div>
      </div>

      {/* Embedded Web Iframe Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center z-10 space-y-2">
            <div className="w-8 h-8 border-4 border-[#00205B] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-semibold text-slate-600">Sinkronisasi otomatis portal opt-dl-dr-jakartagudang...</p>
          </div>
        )}
        
        <div className="w-full h-[750px] relative">
          <iframe 
            key={iframeKey}
            src="https://opt-dl-dr-jakartagudang-iota.vercel.app/"
            title="Pantauan OKT Stasiun Jakartagudang"
            className="w-full h-full border-0"
            onLoad={() => setIsLoading(false)}
            onError={() => setIsLoading(false)}
          />
        </div>

        <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <span className="flex items-center">
            <Globe className="w-3.5 h-3.5 mr-1 text-blue-600" /> Sumber Resmi: https://opt-dl-dr-jakartagudang-iota.vercel.app/
          </span>
          <span className="text-emerald-700 font-medium">
            Tersinkron Otomatis (Live)
          </span>
        </div>
      </div>
    </div>
  );
};
