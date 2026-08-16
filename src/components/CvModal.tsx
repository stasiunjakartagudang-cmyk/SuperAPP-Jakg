import React, { useState } from 'react';
import { Pegawai } from '../types';
import { X, FileText, Award, Calendar, CheckCircle2, ShieldCheck } from 'lucide-react';

interface CvModalProps {
  pegawai: Pegawai | null;
  onClose: () => void;
  onUpdateCv: (nipp: string, newUrl: string) => void;
}

export const CvModal: React.FC<CvModalProps> = ({ pegawai, onClose, onUpdateCv }) => {
  if (!pegawai) return null;

  const [cvUrl, setCvUrl] = useState(pegawai.cvUrl || '');
  const [isEditing, setIsEditing] = useState(false);

  const initials = pegawai.nama.split(' ').map(n => n[0]).join('').substring(0, 2);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCv(pegawai.nipp, cvUrl);
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#00205B] to-[#003085] p-6 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-[#F26522] text-white flex items-center justify-center font-bold text-xl shadow-lg border-2 border-white/20 overflow-hidden">
              {pegawai.fotoUrl ? (
                <img src={pegawai.fotoUrl} alt={pegawai.nama} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 bg-[#F26522] text-white text-[11px] font-semibold rounded-full mb-1">
                {pegawai.jabatan}
              </span>
              <h3 className="text-xl font-bold">{pegawai.nama}</h3>
              <p className="text-blue-100 text-xs mt-0.5">NIPP: {pegawai.nipp} • Stasiun Besar B Jakartagudang</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm">
            <div>
              <span className="text-slate-500 text-xs block mb-0.5">TMT Jabatan di JAKG</span>
              <span className="font-semibold text-slate-800 flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                {pegawai.tmt}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-xs block mb-0.5">Diklat L3</span>
              <span className={`font-semibold flex items-center ${pegawai.diklat_l3 === 'SUDAH' ? 'text-emerald-700' : 'text-amber-700'}`}>
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                {pegawai.diklat_l3 || 'BELUM'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-xs block mb-0.5">Sertifikasi DJKA</span>
              <span className="font-semibold text-slate-800 flex items-center">
                <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                {pegawai.sertifikat} {pegawai.exp_sert !== '-' && `(Exp: ${pegawai.exp_sert})`}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-xs block mb-0.5">Tanda Kecakapan</span>
              <span className="font-semibold text-slate-800 flex items-center">
                <Award className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                {pegawai.kecakapan} {pegawai.exp_cakap !== '-' && `(Exp: ${pegawai.exp_cakap})`}
              </span>
            </div>
          </div>

          {/* CV Section */}
          <div className="border border-slate-200 rounded-xl p-4 bg-white">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-slate-700 text-sm flex items-center">
                <FileText className="w-4 h-4 mr-2 text-[#00205B]" />
                Curriculum Vitae (CV) & Sertifikat
              </span>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium underline"
                >
                  Edit Link CV
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-600 block mb-1">Google Drive / File URL</label>
                  <input 
                    type="url" 
                    value={cvUrl}
                    onChange={(e) => setCvUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <button 
                    type="button" 
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit" 
                    className="px-3 py-1.5 text-xs text-white bg-[#00205B] rounded-lg hover:bg-[#003085] font-semibold"
                  >
                    Simpan Link
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-xs text-slate-600 truncate max-w-[260px]">
                  {cvUrl ? cvUrl : 'Belum ada link CV yang diunggah.'}
                </span>
                {cvUrl ? (
                  <a 
                    href={cvUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-[#00205B] text-white text-xs font-medium rounded-lg hover:bg-[#003085] transition"
                  >
                    Buka CV
                  </a>
                ) : (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-300 transition"
                  >
                    Tambah Link
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium text-xs rounded-xl transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
