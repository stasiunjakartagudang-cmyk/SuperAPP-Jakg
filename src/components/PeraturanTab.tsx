import React, { useState } from 'react';
import { Peraturan } from '../types';
import { BookOpen, Download, FileText } from 'lucide-react';

interface PeraturanTabProps {
  peraturanList: Peraturan[];
}

export const PeraturanTab: React.FC<PeraturanTabProps> = ({ peraturanList }) => {
  const [filter, setFilter] = useState<'ALL' | 'UU' | 'PM' | 'PD' | 'SOP' | 'IK' | 'PDPS'>('ALL');

  const filteredList = filter === 'ALL' 
    ? peraturanList 
    : peraturanList.filter(p => p.kategori === filter);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-[#00205B] text-base">Repositori Peraturan Dinas Stasiun</h3>
              <p className="text-xs text-slate-500">Pusat Dokumen Resmi, UU, PM, SOP & Instruksi Kerja Stasiun Jakartagudang (Google Drive)</p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5 bg-slate-200/60 p-1 rounded-xl">
            {(['ALL', 'UU', 'PM', 'PD', 'SOP', 'IK', 'PDPS'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  filter === cat 
                    ? 'bg-[#00205B] text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                {cat === 'ALL' ? 'Semua Dokumen' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-semibold tracking-wider border-b border-slate-100">
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Judul Peraturan / Dokumen</th>
                  <th className="py-3 px-4">Tanggal Upload</th>
                  <th className="py-3 px-4">Ukuran File</th>
                  <th className="py-3 px-4 text-center">Aksi Dokumen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded text-xs font-bold ${
                        item.kategori === 'UU' ? 'bg-rose-100 text-rose-800' :
                        item.kategori === 'PM' ? 'bg-purple-100 text-purple-800' :
                        item.kategori === 'PD' ? 'bg-blue-100 text-blue-800' :
                        item.kategori === 'SOP' ? 'bg-emerald-100 text-emerald-800' :
                        item.kategori === 'IK' ? 'bg-amber-100 text-amber-800' :
                        'bg-teal-100 text-teal-800'
                      }`}>
                        {item.kategori}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 mr-2 text-slate-400 shrink-0" />
                        <span>{item.judul}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs">{item.tglUpload}</td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs">{item.ukuran}</td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <a 
                          href={item.driveUrl || 'https://drive.google.com/drive/folders/16kiyh0JtSgIOXrqSIHPF_wmlQgisEDMI'} 
                          target="_blank" 
                          rel="noreferrer"
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium shadow-sm transition inline-flex items-center"
                        >
                          <BookOpen className="w-3.5 h-3.5 mr-1.5" /> Lihat Dokumen
                        </a>
                        <button 
                          onClick={() => alert(`Mengunduh dokumen resmi: ${item.judul}`)}
                          className="px-3 py-1.5 bg-[#00205B] hover:bg-[#003085] text-white rounded-lg text-xs font-medium shadow-sm transition inline-flex items-center"
                        >
                          <Download className="w-3.5 h-3.5 mr-1.5" /> Unduh
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
