import React from 'react';
import { Landmark, Info, TrafficCone, Warehouse } from 'lucide-react';

export const RumahTab: React.FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Sejarah Singkat */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-7">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#00205B] flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#00205B]">Sejarah Singkat Stasiun Besar B Jakartagudang</h2>
            <p className="text-xs text-slate-500">Pusat Logistik & Pergudangan Kereta Api Daop 1 Jakarta</p>
          </div>
        </div>

        <div className="text-sm text-slate-700 space-y-3 leading-relaxed">
          <p>
            Stasiun Jakartagudang (JAKG) merupakan stasiun kereta api barang terbesar dan paling strategis di Kawasan Daerah Operasi 1 Jakarta. Berdiri sejak era kolonial <strong className="text-[#00205B] font-semibold">Staatsspoorwegen (SS)</strong>, stasiun ini dirancang khusus sebagai hub logistik utama yang menghubungkan jalur bongkar muat peti kemas (container), gudang logistik, dan pelabuhan Tanjung Priok dengan seluruh koridor logistik Pulau Jawa.
          </p>
          <p>
            Sebagai Stasiun Besar Kelas B, Stasiun Jakartagudang mengelola aktivitas operasional yang sangat padat meliputi penerimaan rangkaian kereta barang, penimbangan muatan, kegiatan langsir di emplasemen, serta koordinasi keselamatan perjalanan kereta api secara terpusat.
          </p>
        </div>
      </div>

      {/* BPS Data Specifications */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
            <Info className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-[#00205B] text-base">Kelengkapan Data Stasiun (Sesuai Buku Peraturan Stasiun - BPS)</h3>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Box 1 */}
          <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200">
            <div className="flex items-center space-x-2 mb-3 text-[#00205B]">
              <Info className="w-4 h-4" />
              <h4 className="font-bold text-sm text-slate-800">Data Identitas Stasiun</h4>
            </div>
            <hr className="mb-4 border-slate-200" />
            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex justify-between">
                <span className="text-slate-500">Nama Stasiun:</span>
                <span className="font-semibold text-slate-800">Jakartagudang</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Singkatan / Kode:</span>
                <span className="font-semibold text-slate-800">JAKG / 0401</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Kelas Stasiun:</span>
                <span className="font-semibold text-slate-800">Stasiun Besar Kelas B</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Ketinggian (Elevasi):</span>
                <span className="font-semibold text-slate-800">+4 mdpl</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Daerah Operasi:</span>
                <span className="font-semibold text-slate-800">Daop 1 Jakarta</span>
              </li>
            </ul>
          </div>

          {/* Box 2 */}
          <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200">
            <div className="flex items-center space-x-2 mb-3 text-[#00205B]">
              <TrafficCone className="w-4 h-4" />
              <h4 className="font-bold text-sm text-slate-800">Persinyalan & Lintas</h4>
            </div>
            <hr className="mb-4 border-slate-200" />
            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex justify-between">
                <span className="text-slate-500">Sistem Persinyalan:</span>
                <span className="font-semibold text-slate-800">Elektrik SIL-2 / CTC</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Tipe Wesel:</span>
                <span className="font-semibold text-slate-800">Wesel Listrik Motorik</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Blok Perjalanan:</span>
                <span className="font-semibold text-slate-800">Blok Otomatis / Mutlak</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Cakupan Lintas:</span>
                <span className="font-semibold text-slate-800">Kampung Bandan - Pasoso</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Status Jalur:</span>
                <span className="font-semibold text-slate-800">Jalur Ganda (Double Track)</span>
              </li>
            </ul>
          </div>

          {/* Box 3 */}
          <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200">
            <div className="flex items-center space-x-2 mb-3 text-[#00205B]">
              <Warehouse className="w-4 h-4" />
              <h4 className="font-bold text-sm text-slate-800">Fasilitas Pergudangan</h4>
            </div>
            <hr className="mb-4 border-slate-200" />
            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex justify-between">
                <span className="text-slate-500">Jalur Spoor:</span>
                <span className="font-semibold text-slate-800">10 Jalur Utama & 6 Muat</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Fasilitas Crane:</span>
                <span className="font-semibold text-slate-800">Gantry & Reach Stacker</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Gudang LCR:</span>
                <span className="font-semibold text-slate-800">4 Hanggar Logistik</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Kapasitas Muat:</span>
                <span className="font-semibold text-slate-800">120 GD / Hari</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-500">Area Timbang:</span>
                <span className="font-semibold text-slate-800">Jembatan Timbang Digital</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
