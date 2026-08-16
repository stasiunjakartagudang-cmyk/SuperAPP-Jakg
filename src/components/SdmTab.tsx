import React, { useState } from 'react';
import { Pegawai } from '../types';
import { Users, Search, FileText, ExternalLink } from 'lucide-react';

interface SdmTabProps {
  pegawaiList: Pegawai[];
  onSelectPegawai: (p: Pegawai) => void;
}

export const SdmTab: React.FC<SdmTabProps> = ({ pegawaiList, onSelectPegawai }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPegawai = pegawaiList.filter(p => 
    p.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.nipp.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.jabatan.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#00205B] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-[#00205B] text-base">Data Pegawai Stasiun Besar B Jakartagudang</h3>
              <p className="text-xs text-slate-500">Total {pegawaiList.length} Pegawai Aktif Terdaftar</p>
            </div>
          </div>

          <a 
            href="https://docs.google.com/spreadsheets/d/10m0WaZLX2qVfNg2kmgRwnNpu3Vq1G6sMiA2swzoKi9s/edit?gid=1452640832#gid=1452640832" 
            target="_blank" 
            rel="noreferrer"
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center shadow-sm transition"
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Buka Spreadsheet Source
          </a>
        </div>

        <div className="p-5">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mb-5">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Nama / NIPP / Jabatan..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#00205B]"
              />
            </div>
            <span className="text-xs text-slate-500">
              Menampilkan {filteredPegawai.length} dari {pegawaiList.length} pegawai
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-semibold tracking-wider border-b border-slate-100">
                  <th className="py-3 px-4">Foto</th>
                  <th className="py-3 px-4">NIPP</th>
                  <th className="py-3 px-4">Nama Pegawai</th>
                  <th className="py-3 px-4">Jabatan</th>
                  <th className="py-3 px-4">TMT Jabatan</th>
                  <th className="py-3 px-4 text-center">Aksi CV & Profil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredPegawai.map((p) => {
                  const initials = p.nama.split(' ').map(n => n[0]).join('').substring(0, 2);
                  return (
                    <tr key={p.nipp} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="w-10 h-10 rounded-full bg-[#00205B] text-white flex items-center justify-center font-bold text-xs shadow-sm overflow-hidden">
                          {p.fotoUrl ? (
                            <img src={p.fotoUrl} alt={p.nama} className="w-full h-full object-cover" />
                          ) : (
                            initials
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#00205B]">{p.nipp}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">{p.nama}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-md border border-slate-200">
                          {p.jabatan}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 text-xs">{p.tmt}</td>
                      <td className="py-3.5 px-4 text-center">
                        <button 
                          onClick={() => onSelectPegawai(p)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-semibold transition inline-flex items-center"
                        >
                          <FileText className="w-3.5 h-3.5 mr-1.5" /> View / CV
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
