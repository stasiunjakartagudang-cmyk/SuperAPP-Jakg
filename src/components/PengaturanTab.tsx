import React, { useState } from 'react';
import { Peraturan, Pegawai, OktShift } from '../types';
import { Settings, Sliders, FileUp, UserCog, Check, ChevronDown, ChevronUp, Link as LinkIcon, Upload, Shield, Award, FileSpreadsheet } from 'lucide-react';
import { GoogleSyncSection } from './GoogleSyncSection';

interface PengaturanTabProps {
  banner: { k3: string; motivasi: string };
  onUpdateBanner: React.Dispatch<React.SetStateAction<{ k3: string; motivasi: string }>>;
  peraturanList: Peraturan[];
  onAddPeraturan: (p: Peraturan) => void;
  pegawaiList: Pegawai[];
  onUpdatePegawai: (p: Pegawai) => void;
  oktList: OktShift[];
}

export const PengaturanTab: React.FC<PengaturanTabProps> = ({
  banner,
  onUpdateBanner,
  peraturanList,
  onAddPeraturan,
  pegawaiList,
  onUpdatePegawai,
  oktList
}) => {
  // Accordion open states
  const [openSection, setOpenSection] = useState<string | null>('banner');

  // Banner state
  const [k3Text, setK3Text] = useState(banner.k3);
  const [motivasiText, setMotivasiText] = useState(banner.motivasi);
  const [bannerSuccess, setBannerSuccess] = useState(false);

  // Peraturan upload state
  const [kategori, setKategori] = useState<'UU' | 'PM' | 'PD' | 'SOP' | 'IK' | 'PDPS'>('PM');
  const [judulDok, setJudulDok] = useState('');
  const [uploadSource, setUploadSource] = useState<'link' | 'komputer'>('link');
  const [linkInput, setLinkInput] = useState('');
  const [fileNameInput, setFileNameInput] = useState('');
  const [peraturanSuccess, setPeraturanSuccess] = useState(false);

  // SDM & CV state
  const [selectedNipp, setSelectedNipp] = useState(pegawaiList[0]?.nipp || '');
  const [fotoUrlInput, setFotoUrlInput] = useState(pegawaiList[0]?.fotoUrl || '');
  const [cvLink, setCvLink] = useState(pegawaiList[0]?.cvUrl || '');
  const [sdmSuccess, setSdmSuccess] = useState(false);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  const handleBannerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBanner({ k3: k3Text, motivasi: motivasiText });
    setBannerSuccess(true);
    setTimeout(() => setBannerSuccess(false), 3000);
  };

  const handlePeraturanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judulDok.trim()) return;
    const finalUrl = uploadSource === 'link' ? (linkInput || 'https://drive.google.com/drive/folders/16kiyh0JtSgIOXrqSIHPF_wmlQgisEDMI') : 'https://drive.google.com/drive/folders/16kiyh0JtSgIOXrqSIHPF_wmlQgisEDMI';
    const newDok: Peraturan = {
      id: String(Date.now()),
      kategori,
      judul: judulDok,
      tglUpload: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      ukuran: uploadSource === 'komputer' && fileNameInput ? '3.2 MB' : '4.5 MB',
      driveUrl: finalUrl
    };
    onAddPeraturan(newDok);
    setJudulDok('');
    setLinkInput('');
    setFileNameInput('');
    setPeraturanSuccess(true);
    setTimeout(() => setPeraturanSuccess(false), 3000);
  };

  const handleSdmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = pegawaiList.find(p => p.nipp === selectedNipp);
    if (found) {
      const updated: Pegawai = {
        ...found,
        fotoUrl: fotoUrlInput,
        cvUrl: cvLink
      };
      onUpdatePegawai(updated);
      setSdmSuccess(true);
      setTimeout(() => setSdmSuccess(false), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#00205B]">Panel Pengaturan & Admin Website</h2>
            <p className="text-xs text-slate-500">Klik menu di bawah untuk membuka form dan melakukan perubahan data Stasiun Jakartagudang</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 max-w-4xl mx-auto">
        {/* SECTION 1: BANNER K3 & MOTIVASI */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition">
          <button 
            onClick={() => toggleSection('banner')}
            className="w-full p-5 bg-slate-50/70 hover:bg-slate-100/70 flex items-center justify-between transition text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#00205B] flex items-center justify-center">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#00205B] text-sm md:text-base">1. Kelola Banner Keselamatan & Motivasi</h3>
                <p className="text-xs text-slate-500">Ubah teks banner K3 dan kalimat motivasi harian di dashboard</p>
              </div>
            </div>
            {openSection === 'banner' ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
          </button>

          {openSection === 'banner' && (
            <form onSubmit={handleBannerSubmit} className="p-6 space-y-4 border-t border-slate-100 animate-in fade-in">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Teks Banner Keselamatan (K3)</label>
                <textarea 
                  rows={2} 
                  value={k3Text} 
                  onChange={(e) => setK3Text(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Kalimat Motivasi Harian</label>
                <textarea 
                  rows={2} 
                  value={motivasiText} 
                  onChange={(e) => setMotivasiText(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                {bannerSuccess && (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center animate-pulse">
                    <Check className="w-3.5 h-3.5 mr-1" /> Berhasil disimpan!
                  </span>
                )}
                <button type="submit" className="px-4 py-2 bg-[#00205B] text-white text-xs font-semibold rounded-xl hover:bg-[#003085] transition shadow-sm ml-auto">
                  Simpan Perubahan Banner
                </button>
              </div>
            </form>
          )}
        </div>

        {/* SECTION 2: UPLOAD PERATURAN / DOKUMEN */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition">
          <button 
            onClick={() => toggleSection('peraturan')}
            className="w-full p-5 bg-slate-50/70 hover:bg-slate-100/70 flex items-center justify-between transition text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <FileUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#00205B] text-sm md:text-base">2. Tambah Dokumen Peraturan Dinas / PM / SOP</h3>
                <p className="text-xs text-slate-500">Unggah dokumen baru via Link Google Drive atau File Komputer</p>
              </div>
            </div>
            {openSection === 'peraturan' ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
          </button>

          {openSection === 'peraturan' && (
            <form onSubmit={handlePeraturanSubmit} className="p-6 space-y-4 border-t border-slate-100 animate-in fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Kategori Dokumen</label>
                  <select 
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value as any)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                  >
                    <option value="UU">Undang-Undang (UU)</option>
                    <option value="PM">Peraturan Menteri (PM)</option>
                    <option value="PD">Peraturan Dinas (PD)</option>
                    <option value="SOP">SOP Operasional</option>
                    <option value="IK">Instruksi Kerja (IK)</option>
                    <option value="PDPS">Buku Peraturan Stasiun (PDPS)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Judul Dokumen</label>
                  <input 
                    type="text" 
                    value={judulDok}
                    onChange={(e) => setJudulDok(e.target.value)}
                    placeholder="Contoh: PM No. 35 Tahun 2016 / SOP Bongkar Muat"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                    required
                  />
                </div>
              </div>

              {/* Upload source selector */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-semibold text-slate-700 block">Pilih Sumber Unggahan Dokumen</label>
                <div className="flex space-x-4">
                  <label className={`flex-1 flex items-center justify-center p-3 rounded-xl border cursor-pointer transition text-xs font-semibold ${
                    uploadSource === 'link' ? 'bg-blue-50 border-blue-300 text-[#00205B]' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}>
                    <input 
                      type="radio" 
                      name="uploadSource" 
                      checked={uploadSource === 'link'} 
                      onChange={() => setUploadSource('link')} 
                      className="mr-2"
                    />
                    <LinkIcon className="w-3.5 h-3.5 mr-1.5" /> Dari Link / URL (Google Drive / Web)
                  </label>
                  <label className={`flex-1 flex items-center justify-center p-3 rounded-xl border cursor-pointer transition text-xs font-semibold ${
                    uploadSource === 'komputer' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}>
                    <input 
                      type="radio" 
                      name="uploadSource" 
                      checked={uploadSource === 'komputer'} 
                      onChange={() => setUploadSource('komputer')} 
                      className="mr-2"
                    />
                    <Upload className="w-3.5 h-3.5 mr-1.5" /> Dari Komputer (File PDF/Doc)
                  </label>
                </div>
              </div>

              {uploadSource === 'link' ? (
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">URL / Link Dokumen (Google Drive)</label>
                  <input 
                    type="url" 
                    value={linkInput}
                    onChange={(e) => setLinkInput(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Pilih Berkas dari Komputer</label>
                  <input 
                    type="file" 
                    onChange={(e) => e.target.files && setFileNameInput(e.target.files[0]?.name || '')}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-800" 
                  />
                  {fileNameInput && <p className="text-[11px] text-emerald-600 mt-1">Berkas terpilih: {fileNameInput}</p>}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                {peraturanSuccess && (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center animate-pulse">
                    <Check className="w-3.5 h-3.5 mr-1" /> Peraturan berhasil ditambahkan!
                  </span>
                )}
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition shadow-sm ml-auto">
                  Simpan & Tambah Peraturan
                </button>
              </div>
            </form>
          )}
        </div>

        {/* SECTION 3: KELOLA SDM & CV */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition">
          <button 
            onClick={() => toggleSection('sdm')}
            className="w-full p-5 bg-slate-50/70 hover:bg-slate-100/70 flex items-center justify-between transition text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-red-50 text-red-700 flex items-center justify-center">
                <UserCog className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#00205B] text-sm md:text-base">3. Kelola Foto Profil & Link CV Pegawai</h3>
                <p className="text-xs text-slate-500">Perbarui foto profil dan link CV / Sertifikasi pegawai Stasiun Jakartagudang</p>
              </div>
            </div>
            {openSection === 'sdm' ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
          </button>

          {openSection === 'sdm' && (
            <form onSubmit={handleSdmSubmit} className="p-6 space-y-4 border-t border-slate-100 animate-in fade-in">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Pilih Pegawai (19 Orang JAKG)</label>
                <select 
                  value={selectedNipp}
                  onChange={(e) => {
                    const nipp = e.target.value;
                    setSelectedNipp(nipp);
                    const found = pegawaiList.find(p => p.nipp === nipp);
                    if (found) {
                      setCvLink(found.cvUrl || '');
                      setFotoUrlInput(found.fotoUrl || '');
                    }
                  }}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                >
                  {pegawaiList.map(p => (
                    <option key={p.nipp} value={p.nipp}>
                      {p.nama} - {p.jabatan} ({p.nipp})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">URL Foto Profil (Opsional)</label>
                <input 
                  type="url" 
                  value={fotoUrlInput}
                  onChange={(e) => setFotoUrlInput(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">URL / Link Google Drive CV & Sertifikat</label>
                <input 
                  type="url" 
                  value={cvLink}
                  onChange={(e) => setCvLink(e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                {sdmSuccess && (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center animate-pulse">
                    <Check className="w-3.5 h-3.5 mr-1" /> Data SDM diupdate!
                  </span>
                )}
                <button type="submit" className="px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-xl hover:bg-red-700 transition shadow-sm ml-auto">
                  Update Foto & CV
                </button>
              </div>
            </form>
          )}
        </div>

        {/* SECTION 4: GOOGLE SHEETS & DRIVE BACKUP & SYNC */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition">
          <button 
            onClick={() => toggleSection('sync')}
            className="w-full p-5 bg-slate-50/70 hover:bg-slate-100/70 flex items-center justify-between transition text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-[#00205B] text-sm md:text-base">4. Sinkronisasi & Backup ke Google Sheets & Drive</h3>
                <p className="text-xs text-slate-500">Backup otomatis seluruh data stasiun ke akun stasiunjakartagudang@gmail.com</p>
              </div>
            </div>
            {openSection === 'sync' ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
          </button>

          {openSection === 'sync' && (
            <div className="p-6 border-t border-slate-100 animate-in fade-in">
              <GoogleSyncSection 
                peraturanList={peraturanList}
                pegawaiList={pegawaiList}
                oktList={oktList}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

