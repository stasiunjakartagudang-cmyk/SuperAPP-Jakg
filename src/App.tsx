import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DashboardTab } from './components/DashboardTab';
import { RumahTab } from './components/RumahTab';
import { SdmTab } from './components/SdmTab';
import { PantauanOktTab } from './components/PantauanOktTab';
import { PantauanSertifikasiTab } from './components/PantauanSertifikasiTab';
import { PeraturanTab } from './components/PeraturanTab';
import { PengaturanTab } from './components/PengaturanTab';
import { CvModal } from './components/CvModal';

import { 
  initialPegawaiData, 
  initialJadwalData, 
  initialPeraturanData, 
  initialOktData, 
  defaultBanner 
} from './data/mockData';
import { Pegawai, JadwalKA, Peraturan } from './types';
import { LayoutDashboard, Home, Users, Eye, ShieldCheck, BookOpen, Settings, Train } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [pegawaiList, setPegawaiList] = useState<Pegawai[]>(initialPegawaiData);
  const [jadwalList, setJadwalList] = useState<JadwalKA[]>(initialJadwalData);
  const [peraturanList, setPeraturanList] = useState<Peraturan[]>(initialPeraturanData);
  const [oktList] = useState(initialOktData);
  const [banner, setBanner] = useState(defaultBanner);

  const [selectedPegawai, setSelectedPegawai] = useState<Pegawai | null>(null);

  useEffect(() => {
    fetch('/api/sync-jadwal')
      .then(res => res.json())
      .then(data => {
        if (data && data.payload && data.payload.data) {
          setJadwalList(data.payload.data);
        }
      })
      .catch(err => console.error("Failed to fetch synced jadwal:", err));
  }, []);

  const titles: Record<string, string> = {
    dashboard: 'Dashboard Utama',
    rumah: 'Profil Stasiun & Data BPS',
    sdm: 'Integrasi Data SDM & Karyawan',
    'pantauan-okt': 'Pantauan OKT',
    'pantauan-sertifikasi': 'Pantauan Sertifikasi DJKA',
    peraturan: 'Repositori Peraturan Dinas Stasiun',
    pengaturan: 'Panel Pengaturan Admin Website'
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'rumah', label: 'Profil & BPS', icon: Home },
    { id: 'sdm', label: 'Data SDM', icon: Users },
    { id: 'pantauan-okt', label: 'Pantauan OKT', icon: Eye },
    { id: 'pantauan-sertifikasi', label: 'Sertifikasi', icon: ShieldCheck },
    { id: 'peraturan', label: 'Peraturan', icon: BookOpen },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  const handleUpdatePegawai = (updated: Pegawai) => {
    setPegawaiList(prev => prev.map(p => p.nipp === updated.nipp ? updated : p));
    if (selectedPegawai && selectedPegawai.nipp === updated.nipp) {
      setSelectedPegawai(updated);
    }
  };

  const handleAddJadwal = (newJadwal: JadwalKA) => {
    setJadwalList(prev => [newJadwal, ...prev]);
  };

  const handleAddPeraturan = (newPeraturan: Peraturan) => {
    setPeraturanList(prev => [newPeraturan, ...prev]);
  };

  const handleUpdatePeraturan = (updated: Peraturan) => {
    setPeraturanList(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const handleDeletePeraturan = (id: string) => {
    setPeraturanList(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col">
      {/* Top Navigation & Brand Header */}
      <header className="bg-gradient-to-r from-[#00205B] to-[#001233] text-white shadow-md sticky top-0 z-40 border-b border-[#F26522]/30">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#F26522] rounded-xl flex items-center justify-center shadow-md">
              <Train className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-wide">STASIUN BESAR JAKARTAGUDANG</h1>
              <span className="text-[11px] text-[#F26522] font-semibold tracking-wider uppercase">DAOP 1 JAKARTA (JAKG)</span>
            </div>
          </div>

          {/* Top Sub Menu Navigation Tabs */}
          <nav className="flex items-center space-x-1 overflow-x-auto max-w-full pb-1 md:pb-0">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`flex items-center px-3 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F26522] text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
        <Header pageTitle={titles[currentTab] || 'Dashboard Utama'} />

        {/* Tab Views */}
        {currentTab === 'dashboard' && (
          <DashboardTab 
            banner={banner} 
            jadwalList={jadwalList} 
            pegawaiList={pegawaiList} 
            peraturanList={peraturanList}
            onNavigate={setCurrentTab} 
          />
        )}

        {currentTab === 'rumah' && <RumahTab />}

        {currentTab === 'sdm' && (
          <SdmTab 
            pegawaiList={pegawaiList} 
            onSelectPegawai={(p) => setSelectedPegawai(p)} 
          />
        )}

        {currentTab === 'pantauan-okt' && (
          <PantauanOktTab 
            oktList={oktList} 
            jadwalList={jadwalList}
          />
        )}

        {currentTab === 'pantauan-sertifikasi' && (
          <PantauanSertifikasiTab 
            pegawaiList={pegawaiList} 
          />
        )}

        {currentTab === 'peraturan' && (
          <PeraturanTab 
            peraturanList={peraturanList} 
            onUpdatePeraturan={handleUpdatePeraturan}
            onDeletePeraturan={handleDeletePeraturan}
          />
        )}

        {currentTab === 'pengaturan' && (
          <PengaturanTab 
            banner={banner}
            onUpdateBanner={setBanner}
            pegawaiList={pegawaiList}
            onUpdatePegawai={handleUpdatePegawai}
            peraturanList={peraturanList}
            onAddPeraturan={handleAddPeraturan}
            oktList={oktList}
          />
        )}
      </main>

      {/* CV Modal */}
      {selectedPegawai && (
        <CvModal 
          pegawai={selectedPegawai} 
          onClose={() => setSelectedPegawai(null)} 
          onUpdate={handleUpdatePegawai} 
        />
      )}
    </div>
  );
}
