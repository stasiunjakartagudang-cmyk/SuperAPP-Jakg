import React, { useState } from 'react';
import { Pegawai } from '../types';
import { jadwalDataRaw, getDaysArray, assignSchedule, isRedDate } from '../utils/scheduleUtils';
import { Users, Search, FileText, ExternalLink, GitBranch, Download, User, Calendar as CalendarIcon, FileSpreadsheet } from 'lucide-react';

interface SdmTabProps {
  pegawaiList: Pegawai[];
  onSelectPegawai: (p: Pegawai) => void;
}

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni", 
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

export const SdmTab: React.FC<SdmTabProps> = ({ pegawaiList, onSelectPegawai }) => {
  const [subTab, setSubTab] = useState<'pegawai' | 'struktur' | 'jadwal'>('pegawai');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<number>(7); // August (0-indexed)
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  const [customOverrides, setCustomOverrides] = useState<Record<string, string>>({});
  const [customOffsets, setCustomOffsets] = useState<Record<string, number>>({
    "70204-2026-7": 1, // Adi (Siang ke 2)
    "71160-2026-7": 7, // Arsha (Libur ke 2)
    "49531-2026-7": 5, // Ryan (Malam ke 2)
    "70703-2026-7": 3, // Fransius (Pagi ke 2)
    "76302-2026-7": 5, // Purnama (Malam ke 2)
    "48234-2026-7": 5, // Andi (Malam ke 2)
    "70216-2026-7": 4, // Marwan (Siang ke 2)
    "46824-2026-7": 4, // Ismail (Siang ke 2)
    "70206-2026-7": 3, // Ikhsan (Pagi ke 2)
    "78160-2026-7": 3, // Abdul Aziz (Pagi ke 2)
    "52318-2026-7": 3, // Sunan (Pagi ke 2)
    "52119-2026-7": 7, // Kusno (Libur ke 2)
    "71974-2026-7": 7, // Adee (Libur ke 2)
  });
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    row: any | null;
    day: number;
    mode: 'edit_day' | 'edit_pattern' | 'choose';
  }>({ isOpen: false, row: null, day: 1, mode: 'edit_day' });
  const [editValue, setEditValue] = useState('');
  const [patternOffsetValue, setPatternOffsetValue] = useState(0);
  const [diklatStart, setDiklatStart] = useState<number>(1);
  const [diklatEnd, setDiklatEnd] = useState<number>(1);

  const daysArray = getDaysArray(selectedYear, selectedMonth);

  const filteredPegawai = pegawaiList.filter(p => 
    p.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.nipp.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.jabatan.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownloadPdf = () => {
    const orgElement = document.getElementById('org-chart-container');
    if (!orgElement) {
      window.print();
      return;
    }

    const printWindow = window.open('', '_blank', 'width=900,height=800');
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Struktur Organisasi - Stasiun Besar B Jakartagudang</title>
          <style>
            body { font-family: ui-sans-serif, system-ui, sans-serif; padding: 20px; color: #1e293b; background: #ffffff; }
            .text-center { text-align: center; }
            .font-extrabold { font-weight: 800; }
            .font-bold { font-weight: 700; }
            .font-semibold { font-weight: 600; }
            .uppercase { text-transform: uppercase; }
            .tracking-wider { letter-spacing: 0.05em; }
            .text-\\[\\#00205B\\] { color: #00205B; }
            .text-slate-900 { color: #0f172a; }
            .text-slate-700 { color: #334155; }
            .text-slate-500 { color: #64748b; }
            .text-blue-900 { color: #1e3a8a; }
            .text-emerald-900 { color: #064e3b; }
            .text-amber-900 { color: #78350f; }
            .bg-blue-100 { background-color: #dbeafe; }
            .bg-slate-200 { background-color: #e2e8f0; }
            .bg-emerald-100 { background-color: #d1fae5; }
            .bg-amber-100 { background-color: #fef3c7; }
            .bg-slate-50 { background-color: #f8fafc; }
            .border-2 { border-width: 2px; }
            .border { border-width: 1px; }
            .border-slate-700 { border-color: #334155; }
            .border-slate-300 { border-color: #cbd5e1; }
            .border-slate-200 { border-color: #e2e8f0; }
            .rounded-xl { border-radius: 0.75rem; }
            .rounded-lg { border-radius: 0.5rem; }
            .p-4 { padding: 1rem; }
            .p-3 { padding: 0.75rem; }
            .p-2 { padding: 0.5rem; }
            .space-y-8 > * + * { margin-top: 2rem; }
            .space-y-4 > * + * { margin-top: 1rem; }
            .space-y-3 > * + * { margin-top: 0.75rem; }
            .space-y-2 > * + * { margin-top: 0.5rem; }
            .flex { display: flex; }
            .flex-col { flex-direction: column; }
            .items-center { align-items: center; }
            .justify-between { justify-content: space-between; }
            .space-x-4 > * + * { margin-left: 1rem; }
            .space-x-2\\.5 > * + * { margin-left: 0.625rem; }
            .grid { display: grid; }
            .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
            @media (min-width: 768px) {
              .md\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            }
            .gap-8 { gap: 2rem; }
            .max-w-md { max-width: 28rem; }
            .max-w-2xl { max-width: 42rem; }
            .max-w-5xl { max-width: 64rem; }
            .mx-auto { margin-left: auto; margin-right: auto; }
            .w-full { width: 100%; }
            .w-12 { width: 3rem; height: 3rem; }
            .h-12 { height: 3rem; }
            .w-8 { width: 2rem; height: 2rem; }
            .h-8 { height: 2rem; }
            .w-0\\.5 { width: 2px; }
            .h-6 { height: 1.5rem; }
            .h-4 { height: 1rem; }
            .font-mono { font-family: ui-monospace, monospace; }
            .text-xs { font-size: 0.75rem; line-height: 1rem; }
            .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
            .text-\\[11px\\] { font-size: 11px; }
            .text-\\[10px\\] { font-size: 10px; }
            .border-b { border-bottom-width: 1px; }
            .pb-3 { padding-bottom: 0.75rem; }
            img { width: 100%; height: 100%; object-fit: cover; border-radius: 0.5rem; }
          </style>
        </head>
        <body>
          ${orgElement.innerHTML}
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const fullJadwalList = jadwalDataRaw.map(item => {
    const rowDays: Record<string, string> = {};
    daysArray.forEach(d => {
      rowDays[`Day_${d}`] = assignSchedule(item.nipp, item.jabatan, selectedYear, selectedMonth, d, customOverrides, customOffsets);
    });
    return { ...item, ...rowDays };
  });

  const handleCellClick = (row: any, d: number) => {
    const isPpkaPlrCplr = ["PPKA", "PLR", "CPLR"].includes(row.jabatan);
    const currentShift = (row as any)[`Day_${d}`];
    
    setDiklatStart(d);
    setDiklatEnd(d);

    if (d === 1 && isPpkaPlrCplr) {
      setModalState({
        isOpen: true,
        row,
        day: d,
        mode: 'choose'
      });
    } else {
      setModalState({
        isOpen: true,
        row,
        day: d,
        mode: 'edit_day'
      });
      setEditValue(currentShift);
    }
  };

  const handleSaveDayEdit = () => {
    if (!modalState.row) return;
    if (editValue === 'Diklat') {
      const start = Math.min(diklatStart, diklatEnd);
      const end = Math.max(diklatStart, diklatEnd);
      setCustomOverrides(prev => {
        const next = { ...prev };
        for (let d = start; d <= end; d++) {
          const key = `${modalState.row.nipp}-${selectedYear}-${selectedMonth}-${d}`;
          next[key] = 'Diklat';
        }
        return next;
      });
    } else {
      const key = `${modalState.row.nipp}-${selectedYear}-${selectedMonth}-${modalState.day}`;
      setCustomOverrides(prev => ({ ...prev, [key]: editValue }));
    }
    setModalState({ isOpen: false, row: null, day: 1, mode: 'edit_day' });
  };

  const handleSavePatternEdit = () => {
    if (!modalState.row) return;
    const key = `${modalState.row.nipp}-${selectedYear}-${selectedMonth}`;
    setCustomOffsets(prev => ({ ...prev, [key]: patternOffsetValue }));
    setModalState({ isOpen: false, row: null, day: 1, mode: 'edit_day' });
  };


  const handleDownloadExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    const headers = ["No", "NIPP", "Nama", "Jabatan", ...daysArray.map(d => `${MONTH_NAMES[selectedMonth]} ${d}, ${selectedYear}`)];
    csvContent += headers.join(",") + "\r\n";

    fullJadwalList.forEach(row => {
      const dayValues = daysArray.map(d => (row as any)[`Day_${d}`]);
      const rowData = [row.no, row.nipp, `"${row.nama}"`, `"${row.jabatan}"`, ...dayValues];
      csvContent += rowData.join(",") + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `JADWAL_DINASAN_STASIUN_JAKARTAGUDANG_${MONTH_NAMES[selectedMonth].toUpperCase()}_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getPhotoForPersonnel = (nipp: string) => {
    const found = pegawaiList.find(p => p.nipp === nipp);
    if (found && found.fotoUrl) return found.fotoUrl;
    return null;
  };

  // Graphviz Org Chart Staff Data
  const perkaStaff: Record<string, { nama: string; nipp: string }[]> = {
    'PPKA': [
      { nama: "ADI NUGROHO H.", nipp: "70204" }, { nama: "ARSHA TIANTO", nipp: "71160" }, 
      { nama: "DEDI APRIANA", nipp: "52549" }, { nama: "FRANSIUS H. T.", nipp: "70703" }
    ],
    'PLR': [
      { nama: "M. ICHSAN B.", nipp: "70705" }, { nama: "ANDI KURNIAWAN", nipp: "48234" },
      { nama: "MARWAN SUSILO", nipp: "70216" }, { nama: "ISMAIL", nipp: "46824" },
      { nama: "ADEE PURNAMA J.", nipp: "71974" }, { nama: "IKHSAN K.", nipp: "70206" },
      { nama: "KUSNO", nipp: "52119" }, { nama: "SUNAN ARI R.", nipp: "52318" },
      { nama: "PURNAMA W.", nipp: "76302" }
    ],
    'PELAKSANA': [{ nama: "AGUS EKO M.", nipp: "42719" }],
    'PPKW': [],
    'CPLR': [{ nama: "MOHAMAD ABDUL A.", nipp: "78160" }]
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Sub Menu Navigation inside Data SDM */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
          <button
            onClick={() => setSubTab('pegawai')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition whitespace-nowrap ${
              subTab === 'pegawai' 
                ? 'bg-[#00205B] text-white shadow-sm' 
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Data Pegawai ({pegawaiList.length})</span>
          </button>
          <button
            onClick={() => setSubTab('struktur')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition whitespace-nowrap ${
              subTab === 'struktur' 
                ? 'bg-[#00205B] text-white shadow-sm' 
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>Struktur Organisasi</span>
          </button>
          <button
            onClick={() => setSubTab('jadwal')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition whitespace-nowrap ${
              subTab === 'jadwal' 
                ? 'bg-[#00205B] text-white shadow-sm' 
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Jadwal Dinas (Agustus 2026)</span>
          </button>
        </div>

        {subTab === 'pegawai' && (
          <a 
            href="https://docs.google.com/spreadsheets/d/10m0WaZLX2qVfNg2kmgRwnNpu3Vq1G6sMiA2swzoKi9s/edit?gid=1452640832#gid=1452640832" 
            target="_blank" 
            rel="noreferrer"
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center shadow-sm transition whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Spreadsheet Source
          </a>
        )}

        {subTab === 'struktur' && (
          <button 
            onClick={handleDownloadPdf}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center shadow-sm transition whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" /> Download / Print Bagan PDF
          </button>
        )}

        {subTab === 'jadwal' && (
          <button 
            onClick={handleDownloadExcel}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center shadow-sm transition whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" /> Download Excel Jadwal Dinas
          </button>
        )}
      </div>

      {/* TAB 1: DATA PEGAWAI */}
      {subTab === 'pegawai' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#00205B] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#00205B] text-base">Daftar Pegawai Stasiun Besar B Jakartagudang</h3>
                <p className="text-xs text-slate-500">Foto profil tersinkronisasi otomatis dengan menu Pengaturan</p>
              </div>
            </div>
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
      )}

      {/* TAB 2: STRUKTUR ORGANISASI (GRAPHVIZ HIERARCHY) */}
      {subTab === 'struktur' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50/50 print:hidden">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <GitBranch className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#00205B] text-base">Bagan Struktur Organisasi Stasiun Besar B Jakartagudang</h3>
                <p className="text-xs text-slate-500">Foto profil otomatis mengikuti data terbaru dari menu Pengaturan</p>
              </div>
            </div>
            <button 
              onClick={handleDownloadPdf}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center shadow-sm transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" /> Download / Print Bagan PDF
            </button>
          </div>

          <div id="org-chart-container" className="p-6 bg-white text-center space-y-8 overflow-x-auto">
            <div className="max-w-2xl mx-auto pb-3 border-b border-slate-200">
              <h4 className="font-extrabold text-[#00205B] text-sm uppercase tracking-wider">STRUKTUR ORGANISASI STASIUN BESAR B JAKARTAGUDANG</h4>
              <p className="text-[11px] text-slate-500">PT Kereta Api Indonesia (Persero) • Daop 1 Jakarta</p>
            </div>

            {/* --- TINGKAT PIMPINAN --- */}
            <div className="flex flex-col items-center space-y-3">
              {/* KUPT Node */}
              <div className="w-full max-w-md bg-blue-100 border-2 border-slate-700 p-4 rounded-xl shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-lg bg-white border border-blue-300 flex items-center justify-center overflow-hidden shrink-0">
                  {getPhotoForPersonnel("47083") ? (
                    <img src={getPhotoForPersonnel("47083")!} alt="KUPT" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-6 h-6 text-blue-500" />
                  )}
                </div>
                <div className="text-left flex-1">
                  <span className="text-[10px] text-blue-900 uppercase tracking-wide block font-bold">KUPT STASIUN BESAR B JAKARTAGUDANG</span>
                  <h5 className="text-xs md:text-sm font-extrabold text-slate-900">ERWIN ANDRIADI</h5>
                  <p className="text-[11px] text-slate-700 font-mono">NIPP: 47083</p>
                </div>
              </div>

              <div className="w-0.5 h-6 bg-slate-600"></div>

              {/* WAKIL Node */}
              <div className="w-full max-w-md bg-slate-200 border-2 border-slate-700 p-4 rounded-xl shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-lg bg-white border border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
                  {getPhotoForPersonnel("64936") ? (
                    <img src={getPhotoForPersonnel("64936")!} alt="WAKIL" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-6 h-6 text-slate-500" />
                  )}
                </div>
                <div className="text-left flex-1">
                  <span className="text-[10px] text-slate-700 uppercase tracking-wide block font-bold">WAKIL KUPT STASIUN BESAR B JAKARTAGUDANG</span>
                  <h5 className="text-xs md:text-sm font-extrabold text-slate-900">RIZA FIRDAUSY</h5>
                  <p className="text-[11px] text-slate-700 font-mono">NIPP: 64936</p>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="w-0.5 h-6 bg-slate-600"></div>
            </div>

            {/* --- TINGKAT SUPERVISOR --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto items-start">
              
              {/* SPV PERKA & ADMINISTRASI */}
              <div className="flex flex-col items-center space-y-3">
                <div className="w-full bg-emerald-100 border-2 border-slate-700 p-4 rounded-xl shadow-sm flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-lg bg-white border border-emerald-300 flex items-center justify-center overflow-hidden shrink-0">
                    {getPhotoForPersonnel("49264") ? (
                      <img src={getPhotoForPersonnel("49264")!} alt="SPV Perka" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-emerald-600" />
                    )}
                  </div>
                  <div className="text-left flex-1">
                    <span className="text-[10px] text-emerald-900 uppercase tracking-wide block font-bold">SUPERVISOR PERKA & ADMINISTRASI</span>
                    <h5 className="text-xs md:text-sm font-extrabold text-slate-900">MUHAMAD LAHRUDIN</h5>
                    <p className="text-[11px] text-slate-700 font-mono">NIPP: 49264</p>
                  </div>
                </div>

                <div className="w-0.5 h-4 bg-slate-600"></div>

                {/* Perka Sub-categories & Staff */}
                <div className="w-full space-y-4">
                  {(['PPKA', 'PLR', 'PELAKSANA', 'PPKW', 'CPLR'] as const).map((cat) => (
                    <div key={cat} className="bg-white border border-slate-300 rounded-xl p-3 shadow-xs space-y-2 text-left">
                      <div className="bg-slate-200 text-slate-700 font-bold text-xs px-3 py-1 rounded-lg text-center uppercase tracking-wider">
                        [{cat}]
                      </div>
                      <div className="space-y-1.5 pl-1">
                        {perkaStaff[cat].length === 0 ? (
                          <div className="text-[11px] text-slate-400 italic text-center py-1">- Nihil -</div>
                        ) : (
                          perkaStaff[cat].map((staff, idx) => {
                            const staffPhoto = getPhotoForPersonnel(staff.nipp);
                            return (
                              <div key={idx} className="bg-slate-50 border border-slate-200 p-2 rounded-lg flex justify-between items-center text-xs">
                                <div className="flex items-center space-x-2.5">
                                  <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                                    {staffPhoto ? (
                                      <img src={staffPhoto} alt={staff.nama} className="w-full h-full object-cover" />
                                    ) : (
                                      <User className="w-4 h-4 text-slate-400" />
                                    )}
                                  </div>
                                  <div>
                                    <span className="font-semibold text-slate-800 block">{staff.nama}</span>
                                    {staff.nipp && <span className="font-mono text-[10px] text-slate-500">NIPP: {staff.nipp}</span>}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SPV PELAYANAN & KOMERSIL */}
              <div className="flex flex-col items-center space-y-3">
                <div className="w-full bg-amber-100 border-2 border-slate-700 p-4 rounded-xl shadow-sm flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-lg bg-white border border-amber-300 flex items-center justify-center overflow-hidden shrink-0">
                    {getPhotoForPersonnel("72045") ? (
                      <img src={getPhotoForPersonnel("72045")!} alt="SPV Pelkom" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-amber-600" />
                    )}
                  </div>
                  <div className="text-left flex-1">
                    <span className="text-[10px] text-amber-900 uppercase tracking-wide block font-bold">SUPERVISOR PELAYANAN & KOMERSIL</span>
                    <h5 className="text-xs md:text-sm font-extrabold text-slate-900">AHMAD FARID AZIZ</h5>
                    <p className="text-[11px] text-slate-700 font-mono">NIPP: 72045</p>
                  </div>
                </div>

                <div className="w-0.5 h-4 bg-slate-600"></div>

                {/* Pelkom Sub-categories & Staff */}
                <div className="w-full space-y-4">
                  {(['K2', 'PKD'] as const).map((cat) => (
                    <div key={cat} className="bg-white border border-slate-300 rounded-xl p-3 shadow-xs space-y-2 text-left">
                      <div className="bg-slate-200 text-slate-700 font-bold text-xs px-3 py-1 rounded-lg text-center uppercase tracking-wider">
                        [{cat}]
                      </div>
                      <div className="space-y-1.5 pl-1">
                        <div className="text-[11px] text-slate-400 italic text-center py-1">- Nihil -</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* TAB 3: JADWAL DINAS */}
      {subTab === 'jadwal' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-slate-50/50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#00205B] flex items-center justify-center">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#00205B] text-base">Jadwal Dinasan Stasiun Besar Jakartagudang - {MONTH_NAMES[selectedMonth]} {selectedYear}</h3>
                <p className="text-xs text-slate-500">Daftar shift dinas seluruh personil dengan aturan libur khusus KS/WKS & SPV berkelanjutan</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Month & Year Selectors */}
              <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                <span className="text-xs font-bold text-slate-700">Bulan:</span>
                <select 
                  value={selectedMonth} 
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="bg-slate-50 text-xs font-bold text-[#00205B] px-2 py-1 rounded-lg border border-slate-300 focus:outline-none"
                >
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={idx} value={idx}>{m}</option>
                  ))}
                </select>

                <span className="text-xs font-bold text-slate-700 ml-2">Tahun:</span>
                <select 
                  value={selectedYear} 
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="bg-slate-50 text-xs font-bold text-[#00205B] px-2 py-1 rounded-lg border border-slate-300 focus:outline-none"
                >
                  {[2025, 2026, 2027, 2028, 2029, 2030].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              <button 
                onClick={handleDownloadExcel}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center shadow-sm transition cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" /> Download Excel
              </button>
            </div>
          </div>

          <div className="p-5 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                  <th className="py-2.5 px-3 sticky left-0 bg-slate-100 z-10">No</th>
                  <th className="py-2.5 px-3 sticky left-10 bg-slate-100 z-10">NIPP</th>
                  <th className="py-2.5 px-3 sticky left-24 bg-slate-100 z-10 min-w-[160px]">Nama Pegawai</th>
                  <th className="py-2.5 px-3">Jabatan</th>
                  {daysArray.map(d => {
                    const isRed = isRedDate(selectedYear, selectedMonth, d);
                    return (
                      <th key={d} className={`py-2.5 px-2 text-center min-w-[36px] ${isRed ? 'text-red-600 bg-red-100 font-bold' : ''}`}>
                        {d}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fullJadwalList.map((row) => (
                  <tr key={row.nipp} className="hover:bg-slate-50 transition">
                    <td className="py-2 px-3 font-semibold text-slate-600 sticky left-0 bg-white">{row.no}</td>
                    <td className="py-2 px-3 font-mono text-[#00205B] font-bold sticky left-10 bg-white">{row.nipp}</td>
                    <td className="py-2 px-3 font-bold text-slate-800 sticky left-24 bg-white whitespace-nowrap">{row.nama}</td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-semibold rounded border border-slate-200 whitespace-nowrap">
                        {row.jabatan}
                      </span>
                    </td>
                    {daysArray.map(d => {
                      const shift = (row as any)[`Day_${d}`];
                      let badgeColor = "bg-slate-100 text-slate-700";
                      if (shift === "1") badgeColor = "bg-blue-100 text-blue-800 font-bold";
                      else if (["5", "8"].includes(shift)) badgeColor = "bg-emerald-100 text-emerald-800 font-bold";
                      else if (["6", "9"].includes(shift)) badgeColor = "bg-amber-100 text-amber-800 font-bold";
                      else if (["7", "10"].includes(shift)) badgeColor = "bg-purple-100 text-purple-800 font-bold";
                      else if (shift === "L") badgeColor = "bg-rose-50 text-rose-600 font-semibold";
                      else if (shift === "Cuti") badgeColor = "bg-teal-100 text-teal-800 font-semibold text-[9px]";
                      else if (shift === "Dinas Luar") badgeColor = "bg-indigo-100 text-indigo-800 font-semibold text-[9px]";
                      else if (shift === "Sakit") badgeColor = "bg-rose-100 text-rose-800 font-semibold text-[9px]";
                      else if (shift === "Izin") badgeColor = "bg-sky-100 text-sky-800 font-semibold text-[9px]";
                      else if (shift === "Izin Penting") badgeColor = "bg-orange-100 text-orange-800 font-semibold text-[9px]";
                      else if (shift === "Diklat") badgeColor = "bg-amber-100 text-amber-900 font-semibold text-[9px]";

                      return (
                        <td 
                          key={d} 
                          className="py-2 px-1 text-center cursor-pointer hover:bg-blue-50 transition"
                          onClick={() => handleCellClick(row, d)}
                          title="Klik untuk ubah dinasan"
                        >
                          <span className={`inline-block w-7 h-7 leading-7 rounded text-[11px] ${badgeColor}`}>
                            {shift}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {modalState.isOpen && modalState.row && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-bold text-[#00205B] text-base">
                  {modalState.mode === 'choose' && `Menu Tanggal 1: ${modalState.row.nama}`}
                  {modalState.mode === 'edit_pattern' && `Ubah Pola Bulan ${MONTH_NAMES[selectedMonth]} (${modalState.row.nama})`}
                  {modalState.mode === 'edit_day' && `Ubah Dinasan (${modalState.row.nama} - Tgl ${modalState.day} ${MONTH_NAMES[selectedMonth]})`}
                </h4>
                <p className="text-xs text-slate-500 font-mono">NIPP: {modalState.row.nipp} | {modalState.row.jabatan}</p>
              </div>
              <button 
                onClick={() => setModalState({ isOpen: false, row: null, day: 1, mode: 'edit_day' })}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                &times;
              </button>
            </div>

            {modalState.mode === 'choose' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-600">Pilih jenis pengeditan untuk tanggal 1:</p>
                <button
                  onClick={() => setModalState(prev => ({ ...prev, mode: 'edit_pattern' }))}
                  className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 text-[#00205B] font-semibold rounded-xl text-xs transition flex items-center justify-between"
                >
                  <span>🔄 Merubah Pola dalam Bulan (Geser Rotasi Siklus)</span>
                  <span className="text-xs">&rarr;</span>
                </button>
                <button
                  onClick={() => {
                    const currentShift = (modalState.row as any)[`Day_${modalState.day}`];
                    setEditValue(currentShift);
                    setModalState(prev => ({ ...prev, mode: 'edit_day' }));
                  }}
                  className="w-full text-left px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition flex items-center justify-between"
                >
                  <span>✏️ Ubah Dinasan Tanggal 1 Saja (Shift / Cuti / Sakit / Izin)</span>
                  <span className="text-xs">&rarr;</span>
                </button>
              </div>
            )}

            {modalState.mode === 'edit_pattern' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600">Geser atau sesuaikan offset siklus pola dinasan untuk personil ini pada bulan {MONTH_NAMES[selectedMonth]} {selectedYear}:</p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Offset Pola (Pergeseran Hari Siklus):</label>
                  <input 
                    type="number" 
                    value={patternOffsetValue}
                    onChange={(e) => setPatternOffsetValue(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Masukkan angka offset (contoh: 0, 1, 2, dst)"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Menggeser titik awal urutan shift untuk bulan ini.</p>
                </div>
                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setModalState({ isOpen: false, row: null, day: 1, mode: 'edit_day' })}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSavePatternEdit}
                    className="px-4 py-2 bg-[#00205B] hover:bg-blue-900 text-white rounded-xl text-xs font-semibold shadow-sm"
                  >
                    Simpan Pola
                  </button>
                </div>
              </div>
            )}

            {modalState.mode === 'edit_day' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Pilih Dinasan / Status:</label>
                  <select
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-[#00205B] bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {modalState.row.jabatan === "PPKA" && (
                      <>
                        <option value="5">5 (Pagi PPKA)</option>
                        <option value="6">6 (Siang PPKA)</option>
                        <option value="7">7 (Malam PPKA)</option>
                      </>
                    )}
                    {(modalState.row.jabatan === "PLR" || modalState.row.jabatan === "CPLR") && (
                      <>
                        <option value="8">8 (Pagi PLR)</option>
                        <option value="9">9 (Siang PLR)</option>
                        <option value="10">10 (Malam PLR)</option>
                      </>
                    )}
                    {!["PPKA", "PLR", "CPLR"].includes(modalState.row.jabatan) && (
                      <>
                        <option value="1">1 (Pagi KS)</option>
                        <option value="2">2 (Pagi WKS)</option>
                        <option value="3">3 (Pagi SPV Adm Perka)</option>
                        <option value="4">4 (Pagi SPV Pelkom)</option>
                        <option value="5">5</option>
                        <option value="6">6</option>
                        <option value="7">7</option>
                        <option value="8">8</option>
                        <option value="9">9</option>
                        <option value="10">10</option>
                        <option value="11">11 (Pelaksana Adm)</option>
                      </>
                    )}
                    <option value="L">L (Libur)</option>
                    <option value="Cuti">Cuti</option>
                    <option value="Dinas Luar">Dinas Luar</option>
                    <option value="Sakit">Sakit</option>
                    <option value="Izin">Izin</option>
                    <option value="Izin Penting">Izin Penting</option>
                    <option value="Diklat">Diklat</option>
                  </select>
                </div>

                {editValue === 'Diklat' && (
                  <div className="grid grid-cols-2 gap-3 p-3 bg-blue-50/60 rounded-xl border border-blue-100">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Dari Tanggal:</label>
                      <select
                        value={diklatStart}
                        onChange={(e) => setDiklatStart(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold bg-white text-[#00205B]"
                      >
                        {daysArray.map(d => (
                          <option key={d} value={d}>Tgl {d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Sampai Tanggal:</label>
                      <select
                        value={diklatEnd}
                        onChange={(e) => setDiklatEnd(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold bg-white text-[#00205B]"
                      >
                        {daysArray.map(d => (
                          <option key={d} value={d}>Tgl {d}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setModalState({ isOpen: false, row: null, day: 1, mode: 'edit_day' })}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSaveDayEdit}
                    className="px-4 py-2 bg-[#00205B] hover:bg-blue-900 text-white rounded-xl text-xs font-semibold shadow-sm"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
