import React, { useState } from 'react';
import { Peraturan } from '../types';
import { BookOpen, Download, FileText, Edit, Trash2, X, Check } from 'lucide-react';

interface PeraturanTabProps {
  peraturanList: Peraturan[];
  onUpdatePeraturan?: (updated: Peraturan) => void;
  onDeletePeraturan?: (id: string) => void;
}

export const PeraturanTab: React.FC<PeraturanTabProps> = ({ 
  peraturanList, 
  onUpdatePeraturan, 
  onDeletePeraturan 
}) => {
  const [filter, setFilter] = useState<'ALL' | 'UU' | 'PM' | 'PD' | 'SOP' | 'IK' | 'PDPS'>('ALL');
  const [editingItem, setEditingItem] = useState<Peraturan | null>(null);
  const [editJudul, setEditJudul] = useState('');
  const [editKategori, setEditKategori] = useState<'UU' | 'PM' | 'PD' | 'SOP' | 'IK' | 'PDPS'>('PM');
  const [editDriveUrl, setEditDriveUrl] = useState('');

  const filteredList = filter === 'ALL' 
    ? peraturanList 
    : peraturanList.filter(p => p.kategori === filter);

  const handleOpenEdit = (item: Peraturan) => {
    setEditingItem(item);
    setEditJudul(item.judul);
    setEditKategori(item.kategori);
    setEditDriveUrl(item.driveUrl || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !onUpdatePeraturan) return;
    const updated: Peraturan = {
      ...editingItem,
      judul: editJudul,
      kategori: editKategori,
      driveUrl: editDriveUrl || 'https://drive.google.com/drive/folders/16kiyh0JtSgIOXrqSIHPF_wmlQgisEDMI'
    };
    onUpdatePeraturan(updated);
    setEditingItem(null);
  };

  const handleDelete = (id: string, judul: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus peraturan: "${judul}"?`)) {
      if (onDeletePeraturan) {
        onDeletePeraturan(id);
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-[#00205B] text-base">Repositori Peraturan</h3>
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
                  <th className="py-3 px-4 text-center">Aksi Dokumen & Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 text-xs italic">
                      Belum ada dokumen peraturan yang diunggah. Silakan tambahkan melalui menu Pengaturan.
                    </td>
                  </tr>
                ) : (
                  filteredList.map((item) => (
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
                        <div className="flex items-center justify-center space-x-1.5 flex-wrap gap-y-1">
                          <a 
                            href={item.driveUrl || 'https://drive.google.com/drive/folders/16kiyh0JtSgIOXrqSIHPF_wmlQgisEDMI'} 
                            target="_blank" 
                            rel="noreferrer"
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium shadow-sm transition inline-flex items-center"
                          >
                            <BookOpen className="w-3.5 h-3.5 mr-1" /> Lihat
                          </a>
                          <button 
                            onClick={() => alert(`Mengunduh dokumen resmi: ${item.judul}`)}
                            className="px-2.5 py-1.5 bg-[#00205B] hover:bg-[#003085] text-white rounded-lg text-xs font-medium shadow-sm transition inline-flex items-center"
                          >
                            <Download className="w-3.5 h-3.5 mr-1" /> Unduh
                          </button>
                          <button 
                            onClick={() => handleOpenEdit(item)}
                            className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-medium shadow-sm transition inline-flex items-center"
                            title="Edit Peraturan"
                          >
                            <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(item.id, item.judul)}
                            className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-medium shadow-sm transition inline-flex items-center"
                            title="Hapus Peraturan"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-[#00205B] text-base">Edit Dokumen Peraturan</h3>
              <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Kategori</label>
                <select 
                  value={editKategori}
                  onChange={(e) => setEditKategori(e.target.value as any)}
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
                <label className="text-xs font-semibold text-slate-700 block mb-1">Judul Peraturan</label>
                <input 
                  type="text" 
                  value={editJudul}
                  onChange={(e) => setEditJudul(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">URL / Link Dokumen (Google Drive)</label>
                <input 
                  type="url" 
                  value={editDriveUrl}
                  onChange={(e) => setEditDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00205B]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-[#00205B] hover:bg-[#003085] text-white text-xs font-semibold rounded-xl transition flex items-center"
                >
                  <Check className="w-3.5 h-3.5 mr-1.5" /> Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
