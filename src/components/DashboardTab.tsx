import React, { useState, useEffect } from 'react';
import { Pegawai, SertifikasiRecord, Peraturan } from '../types';
import { base44 } from '../lib/base44Client';
import { ShieldAlert, Quote, MapPin, BookOpen, Clock, ArrowRight, Award, CheckCircle2, AlertTriangle, ExternalLink, Calendar as CalendarIcon, UserCheck } from 'lucide-react';
import { jadwalDataRaw, assignSchedule, daysArray } from '../utils/scheduleUtils';

interface DashboardTabProps {
  banner: { k3: string; motivasi: string };
  pegawaiList: Pegawai[];
  peraturanList: Peraturan[];
  onNavigate: (tab: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ 
  banner, 
  pegawaiList, 
  peraturanList,
  onNavigate 
}) => {
  const [certRecords, setCertRecords] = useState<SertifikasiRecord[]>([]);
  const [isCertLoading, setIsCertLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number>(18); // Default August 18, 2026

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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

  // Filter and map personnel schedules for selectedDay
  const targetPersonnel = jadwalDataRaw.filter(p => ["PPKA", "PLR", "CPLR"].includes(p.jabatan));
  
  const pagiList: { name: string; nipp: string; jabatan: string; shiftCode: string }[] = [];
  const siangList: { name: string; nipp: string; jabatan: string; shiftCode: string }[] = [];
  const malamList: { name: string; nipp: string; jabatan: string; shiftCode: string }[] = [];

  targetPersonnel.forEach(p => {
    const code = assignSchedule(p.nipp, p.jabatan, selectedDay);
    if (code === "5" || code === "8") {
      pagiList.push({ name: p.nama, nipp: p.nipp, jabatan: p.jabatan, shiftCode: code });
    } else if (code === "6" || code === "9") {
      siangList.push({ name: p.nama, nipp: p.nipp, jabatan: p.jabatan, shiftCode: code });
    } else if (code === "7" || code === "10") {
      malamList.push({ name: p.nama, nipp: p.nipp, jabatan: p.jabatan, shiftCode: code });
    }
  });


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

      {/* LAPORAN PETUGAS PPKA, PLR, & CPLR (3 DINAS: PAGI, SIANG, MALAM) - SYNCHRONIZED */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#00205B] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#00205B] text-lg">Laporan Petugas PPKA, PLR, & CPLR (3 Shift Dinas)</h3>
              <p className="text-xs text-slate-500">Sinkronisasi real-time dengan menu Jadwal Dinas SDM (Bulan Agustus 2026)</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Clock & Date Badge */}
            <div className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center space-x-2">
              <CalendarIcon className="w-3.5 h-3.5 text-[#00205B]" />
              <span>{currentTime.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span className="text-[#F26522] font-mono font-bold">| {currentTime.toLocaleTimeString('id-ID')}</span>
            </div>

            {/* Date Selector for August 2026 Schedule Realization */}
            <div className="flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-xl border border-blue-200">
              <span className="text-xs font-bold text-[#00205B]">Tanggal:</span>
              <select 
                value={selectedDay} 
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                className="bg-white text-xs font-bold text-blue-900 px-2 py-1 rounded-lg border border-blue-300 focus:outline-none"
              >
                {daysArray.map(d => (
                  <option key={d} value={d}>Agustus {d}, 2026</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* DINAS PAGI */}
          <div className="bg-gradient-to-br from-blue-50/70 to-white p-5 rounded-2xl border border-blue-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-lg shadow-xs">
                  ☀️ Dinas Pagi
                </span>
                <span className="text-[11px] text-blue-800 font-mono font-semibold bg-blue-100 px-2 py-0.5 rounded">
                  PPKA: 06:00-14:00 | PLR/CPLR: 08:00-16:00
                </span>
              </div>
              <div className="space-y-2.5 mt-3 max-h-72 overflow-y-auto pr-1">
                {pagiList.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center">Tidak ada petugas Dinas Pagi pada tanggal ini.</p>
                ) : (
                  pagiList.map((item, idx) => (
                    <div key={idx} className="bg-white p-3 rounded-xl border border-blue-100 shadow-xs flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-[#00205B]">{item.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">NIPP: {item.nipp}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.jabatan === 'PPKA' ? 'bg-blue-100 text-blue-800' : 
                        item.jabatan === 'PLR' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                      }`}>
                        {item.jabatan}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-blue-100 flex items-center justify-between text-[11px] text-slate-600 font-medium">
              <span>Total Bertugas: {pagiList.length} Personil</span>
              <span className="text-blue-700 font-bold">Agustus {selectedDay}</span>
            </div>
          </div>

          {/* DINAS SIANG */}
          <div className="bg-gradient-to-br from-amber-50/70 to-white p-5 rounded-2xl border border-amber-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="px-3 py-1 bg-amber-600 text-white text-xs font-bold rounded-lg shadow-xs">
                  🌤️ Dinas Siang
                </span>
                <span className="text-[11px] text-amber-800 font-mono font-semibold bg-amber-100 px-2 py-0.5 rounded">
                  PPKA: 14:00-22:00 | PLR/CPLR: 16:00-00:00
                </span>
              </div>
              <div className="space-y-2.5 mt-3 max-h-72 overflow-y-auto pr-1">
                {siangList.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center">Tidak ada petugas Dinas Siang pada tanggal ini.</p>
                ) : (
                  siangList.map((item, idx) => (
                    <div key={idx} className="bg-white p-3 rounded-xl border border-amber-100 shadow-xs flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-[#00205B]">{item.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">NIPP: {item.nipp}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.jabatan === 'PPKA' ? 'bg-blue-100 text-blue-800' : 
                        item.jabatan === 'PLR' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                      }`}>
                        {item.jabatan}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-amber-100 flex items-center justify-between text-[11px] text-slate-600 font-medium">
              <span>Total Bertugas: {siangList.length} Personil</span>
              <span className="text-amber-700 font-bold">Agustus {selectedDay}</span>
            </div>
          </div>

          {/* DINAS MALAM */}
          <div className="bg-gradient-to-br from-purple-50/70 to-white p-5 rounded-2xl border border-purple-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="px-3 py-1 bg-purple-600 text-white text-xs font-bold rounded-lg shadow-xs">
                  🌙 Dinas Malam
                </span>
                <span className="text-[11px] text-purple-800 font-mono font-semibold bg-purple-100 px-2 py-0.5 rounded">
                  PPKA: 22:00-06:00 | PLR/CPLR: 00:00-08:00
                </span>
              </div>
              <div className="space-y-2.5 mt-3 max-h-72 overflow-y-auto pr-1">
                {malamList.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center">Tidak ada petugas Dinas Malam pada tanggal ini.</p>
                ) : (
                  malamList.map((item, idx) => (
                    <div key={idx} className="bg-white p-3 rounded-xl border border-purple-100 shadow-xs flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-[#00205B]">{item.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">NIPP: {item.nipp}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.jabatan === 'PPKA' ? 'bg-blue-100 text-blue-800' : 
                        item.jabatan === 'PLR' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                      }`}>
                        {item.jabatan}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between text-[11px] text-slate-600 font-medium">
              <span>Total Bertugas: {malamList.length} Personil</span>
              <span className="text-purple-700 font-bold">Agustus {selectedDay}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Peta Jalur KA Pulau Jawa */}
        <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-[#00205B] text-base">Peta Jalur KA Pulau Jawa</h3>
            </div>
            <span className="text-xs text-slate-500">Lintas Utama Daop 1 Jakarta</span>
          </div>

          <div className="p-6 flex flex-col justify-center bg-slate-50/30 flex-1">
            <div className="relative w-full max-w-3xl mx-auto aspect-[16/8] flex items-center justify-center">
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

            <div className="grid grid-cols-3 gap-2 mt-4 text-xs text-slate-600 text-center font-medium max-w-md mx-auto">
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

        {/* Peraturan Widget */}
        <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-[#00205B] text-base">Peraturan</h3>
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
              {peraturanList.slice(0, 4).map((p) => (
                <div key={p.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded mb-1 inline-block">{p.kategori}</span>
                    <h4 className="text-xs font-semibold text-slate-800">{p.judul}</h4>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-[11px] text-slate-500">{p.ukuran}</span>
                    <a 
                      href={p.driveUrl || 'https://drive.google.com/drive/folders/16kiyh0JtSgIOXrqSIHPF_wmlQgisEDMI'}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium rounded-lg inline-flex items-center shadow-xs transition"
                      title="Lihat Dokumen"
                    >
                      <ExternalLink className="w-3 h-3 mr-1" /> Lihat
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => onNavigate('peraturan')}
              className="mt-4 w-full py-2.5 bg-[#00205B] hover:bg-[#003085] text-white text-xs font-semibold rounded-xl transition text-center shadow-sm"
            >
              Buka Repositori Peraturan Lengkap
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
