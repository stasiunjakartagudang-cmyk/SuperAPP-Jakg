import React, { useState, useEffect } from 'react';
import { SertifikasiRecord } from '../types';
import { base44 } from '../lib/base44Client';
import { ShieldCheck, CheckCircle2, AlertTriangle, Award, ExternalLink, Server, Search, FileText, Phone, Calendar, Clock, PieChart as PieChartIcon, Info } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export const PantauanSertifikasiTab: React.FC = () => {
  const [records, setRecords] = useState<SertifikasiRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'EXPIRED'>('ALL');
  const [apiSource, setApiSource] = useState<'base44-sdk' | 'local-fallback'>('base44-sdk');

  const fetchSertifikasi = async () => {
    try {
      const res = await base44.entities.Sertifikasi.list();
      if (Array.isArray(res)) {
        setRecords(res as SertifikasiRecord[]);
        setApiSource('base44-sdk');
      } else {
        throw new Error('Invalid response from Base44 SDK');
      }
    } catch (err) {
      console.warn('Base44 SDK list failed, falling back to local proxy endpoint:', err);
      try {
        const fallbackRes = await fetch('/entities/Sertifikasi');
        const data = await fallbackRes.json();
        if (Array.isArray(data)) {
          setRecords(data);
          setApiSource('local-fallback');
        }
      } catch (fallbackErr) {
        console.error('All fetch methods failed:', fallbackErr);
      }
    }
  };

  useEffect(() => {
    fetchSertifikasi();
    // Auto-sync interval every 30 seconds
    const interval = setInterval(fetchSertifikasi, 30000);
    return () => clearInterval(interval);
  }, []);

  const validRecords = records.filter(r => !r.deleted);
  const totalRecords = validRecords.length;
  
  const now = new Date();
  const sixMonthsLater = new Date();
  sixMonthsLater.setMonth(now.getMonth() + 6);

  const activeRecordsList = validRecords.filter(r => new Date(r.tgl_berakhir) > now);
  const expiredRecordsList = validRecords.filter(r => new Date(r.tgl_berakhir) <= now);
  const expiringSoonList = validRecords.filter(r => {
    const exp = new Date(r.tgl_berakhir);
    return exp > now && exp <= sixMonthsLater;
  });

  const activeCount = activeRecordsList.length;
  const expiredCount = expiredRecordsList.length;
  const expiringSoonCount = expiringSoonList.length;
  const safeActiveCount = activeCount - expiringSoonCount;

  const complianceRate = totalRecords > 0 ? Math.round((activeCount / totalRecords) * 100) : 100;

  // Chart 1: Active vs Expired Data
  const activeVsExpiredData = [
    { name: 'Aktif (> 6 Bln)', value: safeActiveCount > 0 ? safeActiveCount : activeCount, color: '#10b981' },
    { name: 'Akan Habis (≤ 6 Bln)', value: expiringSoonCount, color: '#f59e0b' },
    { name: 'Masa Berlaku Habis', value: expiredCount, color: '#ef4444' },
  ];

  // Chart 2: Expiring within 6 months breakdown
  const expiringSoonPieData = [
    { name: 'Segera Habis (6 Bulan)', value: expiringSoonCount, color: '#f59e0b' },
    { name: 'Masa Berlaku Aman', value: totalRecords - expiringSoonCount, color: '#3b82f6' },
  ];

  // Chart 3: Distribution by Certification Type
  const typeMap: Record<string, number> = {};
  validRecords.forEach(r => {
    const t = r.jenis_sertifikasi || 'Sertifikasi Lainnya';
    typeMap[t] = (typeMap[t] || 0) + 1;
  });

  const COLORS = ['#00205B', '#10b981', '#f97316', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6'];
  const typeDistributionData = Object.keys(typeMap).map((key, index) => ({
    name: key.length > 22 ? key.substring(0, 20) + '...' : key,
    fullName: key,
    value: typeMap[key],
    color: COLORS[index % COLORS.length]
  }));

  const filteredRecords = records.filter(r => {
    if (r.deleted) return false;
    const matchesSearch = r.nama_pegawai.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.nip.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.jabatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.jenis_sertifikasi.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.no_sertifikasi.toLowerCase().includes(searchQuery.toLowerCase());
    const isExpired = new Date(r.tgl_berakhir) < new Date();
    if (statusFilter === 'ACTIVE') return matchesSearch && !isExpired;
    if (statusFilter === 'EXPIRED') return matchesSearch && isExpired;
    return matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Info Banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1.5 flex-wrap gap-2">
            <span className="inline-block px-3 py-1 bg-emerald-600 text-white text-[11px] font-bold rounded-lg shadow-sm">
              CERTI-TRACK KAI (OTOMATIS TERSINGKRON)
            </span>
            <span className="text-xs text-emerald-700 font-semibold flex items-center bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-1.5"></span>
              Live Sync: <code className="ml-1 text-[11px] font-mono text-emerald-800">base44.app</code>
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[#00205B]">Dashboard Pemantauan Sertifikasi DJKA</h2>
          <p className="text-xs text-slate-500 mt-1">
            Data tersinkronisasi otomatis dari database pusat Certi-Track Stasiun Besar Jakartagudang.
          </p>
        </div>

        <div className="flex items-center space-x-3 flex-wrap gap-2">
          <a 
            href="https://certi-track-kai-e46eb40b.base44.app/?tab=dashboard" 
            target="_blank" 
            rel="noreferrer"
            className="px-4 py-2 bg-[#00205B] hover:bg-[#003085] text-white text-xs font-semibold rounded-xl flex items-center shadow-sm transition"
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Buka Web Certi-Track (Update & Tambah Data)
          </a>
        </div>
      </div>

      {/* Petunjuk / Guidance Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 space-y-1">
          <p className="font-bold">Informasi Pengelolaan & Pembaruan Data Sertifikasi:</p>
          <p>
            Menu ini bersifat <strong>hanya lihat (read-only)</strong> dengan sinkronisasi otomatis secara berkala. Untuk melakukan penambahan data baru, pengeditan, atau pembaruan masa berlaku sertifikasi pegawai, silakan akses portal resmi melalui tautan berikut: <a href="https://certi-track-kai-e46eb40b.base44.app/?tab=dashboard" target="_blank" rel="noreferrer" className="underline font-semibold text-[#00205B] hover:text-blue-700">https://certi-track-kai-e46eb40b.base44.app/?tab=dashboard</a>. Perubahan pada web tersebut akan otomatis tersinkron ke aplikasi ini.
          </p>
        </div>
      </div>

      {/* Compliance Banner */}
      <div className="bg-gradient-to-r from-[#00205B] to-[#003085] rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center px-2.5 py-1 bg-white/10 rounded-lg text-xs font-medium text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> Indeks Kelayakan Dokumen Sertifikasi Stasiun Jakartagudang
          </div>
          <h3 className="text-xl font-bold">Tingkat Kepatuhan: {complianceRate}%</h3>
          <p className="text-xs text-slate-200 max-w-xl">
            {activeCount} dari {totalRecords} sertifikasi pegawai berstatus aktif dan berlaku sesuai regulasi DJKA KAI.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 flex items-center space-x-4 min-w-[200px] justify-center">
          <div className="text-center">
            <span className="text-3xl font-extrabold text-emerald-400">{complianceRate}%</span>
            <p className="text-[11px] text-slate-300 mt-0.5">Skor Kepatuhan</p>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-semibold">Sertifikasi Aktif</p>
            <h4 className="text-2xl font-bold text-emerald-600 mt-1">{activeCount} Dokumen</h4>
            <span className="text-[11px] text-emerald-600 font-medium">Masa Berlaku Aman</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-2xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-semibold">Akan Berakhir (6 Bulan)</p>
            <h4 className="text-2xl font-bold text-amber-600 mt-1">{expiringSoonCount} Dokumen</h4>
            <span className="text-[11px] text-amber-600 font-medium">Perlu Perpanjangan Segera</span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-700 rounded-2xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-semibold">Masa Berlaku Habis</p>
            <h4 className="text-2xl font-bold text-red-600 mt-1">{expiredCount} Dokumen</h4>
            <span className="text-[11px] text-red-600 font-medium">Perlu Diperbaharui</span>
          </div>
          <div className="p-3 bg-red-50 text-red-700 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* PIE CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart 1: Active vs Expired */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center">
          <h4 className="text-xs font-bold text-[#00205B] mb-2 self-start flex items-center">
            <PieChartIcon className="w-4 h-4 mr-1.5 text-emerald-600" /> Rasio Aktif vs Expired
          </h4>
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeVsExpiredData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {activeVsExpiredData.map((entry, index) => (
                    <Cell key={`cell-a-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [`${val} Dokumen`, 'Jumlah']} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart 2: Expiring within 6 months */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center">
          <h4 className="text-xs font-bold text-[#00205B] mb-2 self-start flex items-center">
            <Clock className="w-4 h-4 mr-1.5 text-amber-600" /> Berakhir dlm 6 Bulan Ke Depan
          </h4>
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expiringSoonPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {expiringSoonPieData.map((entry, index) => (
                    <Cell key={`cell-b-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [`${val} Dokumen`, 'Jumlah']} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart 3: Distribution by Certification Type */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center">
          <h4 className="text-xs font-bold text-[#00205B] mb-2 self-start flex items-center">
            <Award className="w-4 h-4 mr-1.5 text-[#00205B]" /> Sebaran Jenis Sertifikasi
          </h4>
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {typeDistributionData.map((entry, index) => (
                    <Cell key={`cell-c-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any, name: any, item: any) => [`${val} Dokumen`, item.payload.fullName]} />
                <Legend wrapperStyle={{ fontSize: '10px', overflow: 'hidden', textOverflow: 'ellipsis' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table & Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#00205B] text-base">Tabel Pemantauan Sertifikasi DJKA</h3>
              <p className="text-xs text-slate-500">Tersinkronisasi otomatis dari server Certi-Track KAI</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari NIP, nama, jenis sertifikat..."
                className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Status Filter */}
            <div className="flex bg-slate-200/70 p-1 rounded-xl text-xs font-semibold">
              {(['ALL', 'ACTIVE', 'EXPIRED'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    statusFilter === filter 
                      ? 'bg-emerald-600 text-white shadow-sm' 
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {filter === 'ALL' ? 'Semua' : filter === 'ACTIVE' ? 'Aktif' : 'Expired'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-semibold tracking-wider border-b border-slate-100">
                  <th className="py-3 px-4">NIP / Nama Pegawai</th>
                  <th className="py-3 px-4">Jabatan</th>
                  <th className="py-3 px-4">Jenis & No. Sertifikasi</th>
                  <th className="py-3 px-4">Masa Berlaku</th>
                  <th className="py-3 px-4">Kontak WA</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                      Tidak ada record sertifikasi ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((r) => {
                    const isExpired = new Date(r.tgl_berakhir) < new Date();
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#00205B]">{r.nama_pegawai}</div>
                          <div className="text-xs text-slate-500 font-mono">NIP: {r.nip}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded">
                            {r.jabatan}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800 text-xs">{r.jenis_sertifikasi}</div>
                          <div className="text-[11px] font-mono text-slate-500">{r.no_sertifikasi}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          <div>Terbit: <span className="font-medium">{r.tgl_terbit}</span></div>
                          <div className={isExpired ? 'text-red-600 font-bold' : 'text-emerald-700 font-medium'}>
                            Exp: {r.tgl_berakhir}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {r.no_whatsapp ? (
                            <a 
                              href={`https://wa.me/${r.no_whatsapp.replace(/[^0-9]/g, '')}`} 
                              target="_blank" 
                              rel="noreferrer"
                              className="inline-flex items-center text-emerald-700 font-semibold hover:underline bg-emerald-50 px-2 py-1 rounded border border-emerald-200"
                            >
                              <Phone className="w-3.5 h-3.5 mr-1" /> {r.no_whatsapp}
                            </a>
                          ) : (
                            <span className="text-slate-400 italic">Tidak ada</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {!isExpired ? (
                            <span className="inline-flex items-center px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-xs font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Aktif
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-md text-xs font-bold">
                              <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Expired
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer info */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <span>Menampilkan {filteredRecords.length} dari {totalRecords} record Sertifikasi</span>
          <span className="text-emerald-700 font-semibold flex items-center mt-1 sm:mt-0">
            <Server className="w-4 h-4 mr-1 text-emerald-600" /> Tersinkron Otomatis (Live Source)
          </span>
        </div>
      </div>
    </div>
  );
};
