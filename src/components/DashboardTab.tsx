import React, { useState, useEffect, useRef } from 'react';
import { JadwalKA, Pegawai, SertifikasiRecord } from '../types';
import { base44 } from '../lib/base44Client';
import { ShieldAlert, Quote, Train, MapPin, GitBranch, BookOpen, Clock, ArrowRight, Award, CheckCircle2, AlertTriangle, PieChart as PieChartIcon, Download } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface DashboardTabProps {
  banner: { k3: string; motivasi: string };
  jadwalList: JadwalKA[];
  pegawaiList: Pegawai[];
  onNavigate: (tab: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ banner, jadwalList, pegawaiList, onNavigate }) => {
  const ks = pegawaiList.find(p => p.jabatan === 'KS') || { nama: 'ERWIN ANDRIADI', nipp: '47083' };
  const wks = pegawaiList.find(p => p.jabatan === 'WKS') || { nama: 'RIZA FIRDAUSY', nipp: '64936' };
  const spvPerka = pegawaiList.find(p => p.jabatan === 'SPV ADM PERKA') || { nama: 'MUHAMAD LAHRUDIN', nipp: '49264' };
  const spvPelkom = pegawaiList.find(p => p.jabatan === 'SPV PELKOM') || { nama: 'AHMAD FARID AZIZ', nipp: '72045' };

  // Under SPV ADM PERKA counts & lists
  const ppkaList = pegawaiList.filter(p => p.jabatan === 'PPKA');
  const plrList = pegawaiList.filter(p => p.jabatan === 'PLR');
  const cplrList = pegawaiList.filter(p => p.jabatan === 'CPLR');
  const ppkwList = pegawaiList.filter(p => p.jabatan === 'PPKW');
  const k2List = pegawaiList.filter(p => p.jabatan === 'K2');
  const pelaksanaList = pegawaiList.filter(p => p.jabatan.includes('Pelaksana') || p.jabatan.includes('Staf') || (!['KS', 'WKS', 'SPV ADM PERKA', 'SPV PELKOM', 'PPKA', 'PLR', 'CPLR', 'PPKW', 'K2'].includes(p.jabatan)));

  const orgCardRef = useRef<HTMLDivElement>(null);

  const handleDownloadPdf = () => {
    window.print();
  };

  const renderMemberCard = (member: any, roleTitle: string, bgClass = 'bg-white') => {
    const initials = member.nama ? member.nama.split(' ').map((n: string) => n[0]).join('').substring(0, 2) : 'PG';
    return (
      <div className={`${bgClass} p-3 rounded-xl border border-slate-200 flex items-center space-x-3 text-left shadow-xs`}>
        <div className="w-10 h-10 rounded-full bg-[#00205B] text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-inner">
          {member.fotoUrl ? (
            <img src={member.fotoUrl} alt={member.nama} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="overflow-hidden">
          <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wide block">{roleTitle}</span>
          <h5 className="text-xs font-bold text-slate-800 truncate">{member.nama}</h5>
          <p className="text-[10px] text-slate-500 font-mono">NIPP: {member.nipp || '-'}</p>
        </div>
      </div>
    );
  };

  const renderUnitMembersList = (unitName: string, members: Pegawai[]) => {
    return (
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs space-y-2">
        <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
          <strong className="text-xs text-[#00205B] uppercase font-bold">{unitName}</strong>
          <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-semibold">{members.length} Personil</span>
        </div>
        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {members.length === 0 ? (
            <p className="text-[10px] text-slate-400 italic py-1">Tidak ada personil</p>
          ) : (
            members.map(m => {
              const initials = m.nama.split(' ').map(n => n[0]).join('').substring(0, 2);
              return (
                <div key={m.nipp} className="p-2 bg-slate-50 rounded-lg border border-slate-100 flex items-center space-x-2.5 text-left">
                  <div className="w-7 h-7 rounded-full bg-[#00205B] text-white flex items-center justify-center font-bold text-[10px] shrink-0 overflow-hidden shadow-inner">
                    {m.fotoUrl ? <img src={m.fotoUrl} alt={m.nama} className="w-full h-full object-cover" /> : initials}
                  </div>
                  <div className="overflow-hidden">
                    <h6 className="text-[11px] font-semibold text-slate-800 truncate">{m.nama}</h6>
                    <span className="text-[10px] text-slate-500 font-mono">NIPP: {m.nipp}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // Certification data state for dashboard widgets
  const [certRecords, setCertRecords] = useState<SertifikasiRecord[]>([]);
  const [isCertLoading, setIsCertLoading] = useState(false);

  useEffect(() => {
    const fetchCerts = async () => {
      setIsCertLoading(true);
      try {
        const res = await base44.entities.Sertifikasi.list();
        if (Array.isArray(res)) {
          setCertRecords(res as SertifikasiRecord[]);
        }
      } catch (err) {
        try {
          const fallback = await fetch('/entities/Sertifikasi');
          const data = await fallback.json();
          if (Array.isArray(data)) setCertRecords(data);
        } catch (e) {
          console.error('Failed to load certs for dashboard:', e);
        }
      } finally {
        setIsCertLoading(false);
      }
    };
    fetchCerts();
  }, []);

  const now = new Date();
  const sixMonthsLater = new Date();
  sixMonthsLater.setMonth(now.getMonth() + 6);

  const activeCerts = certRecords.filter(r => !r.deleted && new Date(r.tgl_berakhir) > now);
  const expiredCerts = certRecords.filter(r => !r.deleted && new Date(r.tgl_berakhir) <= now);
  const expiringSoonCerts = certRecords.filter(r => {
    if (r.deleted) return false;
    const expDate = new Date(r.tgl_berakhir);
    return expDate > now && expDate <= sixMonthsLater;
  });

  const activeCount = activeCerts.length;
  const expiredCount = expiredCerts.length;
  const expiringSoonCount = expiringSoonCerts.length;
  const totalCertCount = certRecords.filter(r => !r.deleted).length;

  const activePercentage = totalCertCount > 0 ? Math.round((activeCount / totalCertCount) * 100) : 0;
  const expiredPercentage = totalCertCount > 0 ? Math.round((expiredCount / totalCertCount) * 100) : 0;
  const expiringSoonPercentage = totalCertCount > 0 ? Math.round((expiringSoonCount / totalCertCount) * 100) : 0;

  // Pie chart data for active vs expired
  const activeVsExpiredData = [
    { name: 'Aktif Berlakunya', value: activeCount, color: '#10b981' },
    { name: 'Masa Berlaku Habis', value: expiredCount, color: '#ef4444' },
  ];

  // Certification Type Distribution
  const typeMap: Record<string, number> = {};
  certRecords.filter(r => !r.deleted).forEach(r => {
    const t = r.jenis_sertifikasi || 'Sertifikasi Lainnya';
    typeMap[t] = (typeMap[t] || 0) + 1;
  });

  const typeDistributionData = Object.keys(typeMap).map(key => ({
    name: key.length > 25 ? key.substring(0, 22) + '...' : key,
    fullName: key,
    count: typeMap[key],
    percentage: totalCertCount > 0 ? Math.round((typeMap[key] / totalCertCount) * 100) : 0
  }));

  const COLORS = ['#00205B', '#10b981', '#f97316', '#3b82f6', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Banner Keselamatan & Motivasi */}
      <div className="bg-gradient-to-r from-[#00205B] to-[#003085] text-white rounded-2xl p-7 shadow-sm border border-blue-900/25 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-6 -translate-y-6 w-48 h-48 bg-orange-500/20 rounded-full blur-2xl pointer-events-none"></div>
        <div className="flex justify-between items-start mb-3">
          <span className="inline-flex items-center px-3 py-1 bg-[#F26522] text-white rounded-full text-xs font-bold tracking-wide uppercase shadow-sm">
            <ShieldAlert className="w-3.5 h-3.5 mr-1.5" /> Banner Keselamatan & Motivasi K3
          </span>
          <button 
            onClick={() => onNavigate('pengaturan')}
            className="text-xs text-blue-100 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition"
          >
            Edit via Pengaturan
          </button>
        </div>
        <h2 className="text-lg sm:text-xl font-bold mb-2 tracking-tight text-white">
          "{banner.k3}"
        </h2>
        <p className="text-xs sm:text-sm text-blue-100 flex items-start max-w-4xl">
          <Quote className="w-4 h-4 mr-2 text-[#F26522] shrink-0 mt-0.5" />
          {banner.motivasi}
        </p>
      </div>

      {/* CERTIFICATION DASHBOARD WIDGETS SECTION */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#00205B] text-lg">Pantauan Sertifikasi DJKA Stasiun Jakartagudang</h3>
              <p className="text-xs text-slate-500">Statistik real-time masa berlaku, akan berakhir 6 bulan ke depan, dan sebaran jenis sertifikat</p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('pantauan-sertifikasi')}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center shadow-sm transition"
          >
            Kelola Data Sertifikasi <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </button>
        </div>

        {/* Top Analytics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Sertifikat Aktif</p>
              <h4 className="text-2xl font-bold text-emerald-600 mt-1">{activeCount} Dokumen</h4>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                {activePercentage}% dari Total
              </span>
            </div>
            <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Akan Berakhir (6 Bulan)</p>
              <h4 className="text-2xl font-bold text-amber-600 mt-1">{expiringSoonCount} Dokumen</h4>
              <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                {expiringSoonPercentage}% Perlu Perpanjangan
              </span>
            </div>
            <div className="p-3 bg-amber-100 text-amber-700 rounded-2xl">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Masa Berlaku Habis (Expired)</p>
              <h4 className="text-2xl font-bold text-red-600 mt-1">{expiredCount} Dokumen</h4>
              <span className="text-[11px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                {expiredPercentage}% Segera Diurus
              </span>
            </div>
            <div className="p-3 bg-red-100 text-red-700 rounded-2xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Employee Lists for Expiring Soon (-6 Months) & Expired */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Expiring Soon (-6 Months) List */}
          <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200 flex flex-col">
            <h4 className="text-sm font-bold text-[#00205B] mb-3 flex items-center justify-between">
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-2 text-amber-600" /> Pegawai Sertifikasi Akan Berakhir (-6 Bulan)
              </span>
              <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">{expiringSoonCerts.length} Pegawai</span>
            </h4>
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {expiringSoonCerts.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-6 text-center">Tidak ada sertifikasi yang akan berakhir dalam 6 bulan ke depan.</p>
              ) : (
                expiringSoonCerts.map((r) => (
                  <div key={r.id || r.nip} className="p-3 bg-white rounded-xl border border-amber-200/60 shadow-xs flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-[#00205B]">{r.nama_pegawai}</div>
                      <div className="text-[11px] text-slate-500">NIP: {r.nip} • <span className="font-medium text-slate-700">{r.jenis_sertifikasi}</span></div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-amber-700 font-bold bg-amber-50 px-2 py-1 rounded border border-amber-200 block">
                        Exp: {r.tgl_berakhir}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Expired List */}
          <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200 flex flex-col">
            <h4 className="text-sm font-bold text-[#00205B] mb-3 flex items-center justify-between">
              <span className="flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2 text-red-600" /> Pegawai Sertifikasi Masa Berlaku Habis (Expired)
              </span>
              <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full font-bold">{expiredCerts.length} Pegawai</span>
            </h4>
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {expiredCerts.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-6 text-center">Tidak ada sertifikasi yang expired. Semua aktif!</p>
              ) : (
                expiredCerts.map((r) => (
                  <div key={r.id || r.nip} className="p-3 bg-white rounded-xl border border-red-200/60 shadow-xs flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-[#00205B]">{r.nama_pegawai}</div>
                      <div className="text-[11px] text-slate-500">NIP: {r.nip} • <span className="font-medium text-slate-700">{r.jenis_sertifikasi}</span></div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-red-700 font-bold bg-red-50 px-2 py-1 rounded border border-red-200 block">
                        Exp: {r.tgl_berakhir}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Jadwal Keberangkatan & Kedatangan KA */}
        <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#00205B] flex items-center justify-center">
                <Train className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-[#00205B] text-base">Jadwal Keberangkatan & Kedatangan KA</h3>
            </div>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-full">
              Live Update
            </span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-semibold tracking-wider border-b border-slate-100">
                  <th className="py-3 px-4">No KA</th>
                  <th className="py-3 px-4">Nama KA</th>
                  <th className="py-3 px-4">Relasi</th>
                  <th className="py-3 px-4">Jam Berangkat</th>
                  <th className="py-3 px-4">Jam Datang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {jadwalList.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 font-bold text-[#00205B]">{j.noKa}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-semibold">{j.namaKa}</td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs">{j.relasi}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-semibold text-xs">
                      <span className="inline-flex items-center text-blue-700 font-medium">
                        <Clock className="w-3.5 h-3.5 mr-1 text-blue-600" />
                        {j.jamBerangkat || '-'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-semibold text-xs">
                      <span className="inline-flex items-center text-emerald-700 font-medium">
                        <Clock className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                        {j.jamDatang || '-'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Peta Jalur KA Pulau Jawa */}
        <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-[#00205B] text-base">Peta Jalur KA Pulau Jawa</h3>
            </div>
            <span className="text-xs text-slate-500">Lintas Utama Daop 1</span>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-center bg-slate-50/30">
            <div className="relative w-full aspect-[16/9] flex items-center justify-center">
              <svg viewBox="0 0 600 220" className="w-full h-full rounded-xl bg-slate-900 border border-slate-800 shadow-inner">
                {/* Java Map Outline Mock */}
                <path d="M 30,110 Q 150,80 300,100 T 570,120 L 550,160 Q 350,170 180,150 Z" fill="#1e293b" stroke="#334155" strokeWidth="2"/>
                
                {/* Railway Lines */}
                <path d="M 60,115 Q 190,95 320,105 T 520,125" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6,3"/>
                <path d="M 60,115 Q 130,125 210,135" fill="none" stroke="#f97316" strokeWidth="3"/>
                <path d="M 520,125 Q 320,130 60,115" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="3,3"/>

                {/* Nodes */}
                <circle cx="60" cy="115" r="7" fill="#f97316" />
                <text x="40" y="98" fill="#ffffff" fontSize="10" fontWeight="bold">JAKG (Jakarta)</text>
                
                <circle cx="210" cy="135" r="5" fill="#38bdf8" />
                <text x="185" y="152" fill="#cbd5e1" fontSize="9">Bandung</text>

                <circle cx="320" cy="105" r="5" fill="#38bdf8" />
                <text x="295" y="93" fill="#cbd5e1" fontSize="9">Semarang</text>

                <circle cx="520" cy="125" r="6" fill="#10b981" />
                <text x="495" y="142" fill="#ffffff" fontSize="10" fontWeight="bold">Surabaya</text>
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 text-[11px] text-slate-600 text-center font-medium">
              <div className="flex items-center justify-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shrink-0"></span>
                <span>Lintas Utara</span>
              </div>
              <div className="flex items-center justify-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0"></span>
                <span>Lintas Selatan</span>
              </div>
              <div className="flex items-center justify-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                <span>Kedatangan</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STRUKTUR ORGANISASI & PERATURAN UTAMA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50/50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <GitBranch className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-[#00205B] text-base">Struktur Organisasi Stasiun (KSB, WKSB, SPV & Unit Kerja)</h3>
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={handleDownloadPdf}
                className="px-3.5 py-1.5 bg-[#00205B] hover:bg-[#003085] text-white rounded-xl text-xs font-semibold flex items-center shadow-sm transition"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" /> Download PDF Struktur
              </button>
            </div>
          </div>

          <div ref={orgCardRef} className="p-6 bg-white text-center space-y-6">
            <div className="text-center pb-3 border-b border-slate-100 mb-2">
              <h4 className="font-extrabold text-[#00205B] text-sm uppercase tracking-wider">STRUKTUR ORGANISASI STASIUN BESAR B JAKARTAGUDANG</h4>
              <p className="text-[11px] text-slate-500">PT Kereta Api Indonesia (Persero) • Daop 1 Jakarta</p>
            </div>

            {/* KSB (Kepala Stasiun Besar) Node */}
            <div className="flex justify-center">
              <div className="w-full max-w-sm">
                {renderMemberCard(ks, 'KSB (Kepala Stasiun Besar)', 'bg-blue-50/80 border-blue-200 shadow-sm')}
              </div>
            </div>

            <div className="flex justify-center">
              <div className="w-0.5 h-5 bg-slate-300"></div>
            </div>

            {/* WKSB (Wakil Kepala Stasiun Besar) Node */}
            <div className="flex justify-center">
              <div className="w-full max-w-sm">
                {renderMemberCard(wks, 'WKSB (Wakil Kepala Stasiun Besar)', 'bg-slate-50 border-slate-200')}
              </div>
            </div>

            <div className="flex justify-center">
              <div className="w-0.5 h-5 bg-slate-300"></div>
            </div>

            {/* Divided into 2: SPV ADM PERKA and SPV PELKOM */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {/* SPV PELKOM Branch */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center space-y-3 shadow-xs">
                {renderMemberCard(spvPelkom, 'Supervisor Pelayanan & Komersil (SPV PELKOM)', 'bg-white')}
                <div className="pt-2 border-t border-slate-200">
                  {renderUnitMembersList('Unit K2 (Keamanan & Ketertiban)', k2List)}
                </div>
              </div>

              {/* SPV ADM PERKA Branch */}
              <div className="bg-blue-50/40 p-4 rounded-xl border border-blue-200 text-center space-y-3 shadow-xs">
                {renderMemberCard(spvPerka, 'Supervisor Administrasi & Perka (SPV ADM PERKA)', 'bg-white')}
                <div className="pt-2 border-t border-blue-200/60 space-y-3">
                  <span className="text-[11px] font-extrabold text-[#00205B] block uppercase tracking-wide">Membawahi 5 Unit Kerja:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderUnitMembersList('Unit PPKA', ppkaList)}
                    {renderUnitMembersList('Unit PLR', plrList)}
                    {renderUnitMembersList('Unit CPLR', cplrList)}
                    {renderUnitMembersList('Unit PPKW', ppkwList)}
                  </div>
                  <div className="pt-1">
                    {renderUnitMembersList('Unit Pelaksana & Staf', pelaksanaList)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-[#00205B] text-base">Peraturan Utama</h3>
            </div>
            <button 
              onClick={() => onNavigate('peraturan')}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
            >
              Semua
            </button>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded mb-1 inline-block">PD</span>
                  <h4 className="text-xs font-semibold text-slate-800">PD 3 Operasi Kereta Api</h4>
                </div>
                <span className="text-[11px] text-slate-500">4.2 MB</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded mb-1 inline-block">SOP</span>
                  <h4 className="text-xs font-semibold text-slate-800">SOP Sinyal SIL-2</h4>
                </div>
                <span className="text-[11px] text-slate-500">1.8 MB</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-red-100 text-red-800 rounded mb-1 inline-block">PDPS</span>
                  <h4 className="text-xs font-semibold text-slate-800">BPS Stasiun Jakartagudang</h4>
                </div>
                <span className="text-[11px] text-slate-500">12.5 MB</span>
              </div>
            </div>

            <button 
              onClick={() => onNavigate('peraturan')}
              className="mt-4 w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition text-center"
            >
              Buka Repositori Peraturan Dinas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
