import React from 'react';
import { LayoutDashboard, Home, Users, Eye, ShieldCheck, BookOpen, Settings, Train } from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'rumah', label: 'Rumah (Profil & BPS)', icon: Home },
    { id: 'sdm', label: 'Data SDM & Pegawai', icon: Users },
    { id: 'pantauan-okt', label: 'Pantauan OKT (DR/DL)', icon: Eye },
    { id: 'pantauan-sertifikasi', label: 'Pantauan Sertifikasi', icon: ShieldCheck },
    { id: 'peraturan', label: 'Peraturan Dinas', icon: BookOpen },
    { id: 'pengaturan', label: 'Pengaturan (Admin)', icon: Settings },
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-[#00205B] to-[#001233] min-h-screen text-white fixed top-0 left-0 z-40 shadow-xl flex flex-col">
      {/* Brand Header */}
      <div className="p-5 bg-black/20 border-b border-[#F26522]/40 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-[#F26522] rounded-xl mb-2 shadow-md">
          <Train className="w-7 h-7 text-white" />
        </div>
        <h2 className="font-bold text-base tracking-wide text-white">STASIUN BESAR B</h2>
        <span className="text-[#F26522] font-semibold text-xs tracking-wider uppercase">JAKARTAGUDANG (JAKG)</span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 space-y-1 px-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center px-4 py-3 text-xs font-medium rounded-xl transition-all text-left ${
                isActive
                  ? 'bg-white/15 text-white border-l-4 border-[#F26522] shadow-sm'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white border-l-4 border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 mr-3 ${isActive ? 'text-[#F26522]' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 bg-black/30 text-xs text-slate-400 border-t border-blue-900/50 text-center">
        <p className="font-medium text-slate-200">Daop 1 Jakarta</p>
        <p className="mt-0.5 text-[10px] text-slate-400">KAI Operational System v3.2</p>
      </div>
    </div>
  );
};

