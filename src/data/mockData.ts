import { Pegawai, JadwalKA, Peraturan, OktShift } from '../types';

export const initialPegawaiData: Pegawai[] = [
  {"no": 1, "nipp": "47083", "nama": "ERWIN ANDRIADI", "jabatan": "KS", "tmt": "1/8/2026", "sertifikat": "BELUM", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "-", "exp_cakap": "-"},
  {"no": 2, "nipp": "64936", "nama": "RIZA FIRDAUSY", "jabatan": "WKS", "tmt": "1/7/2026", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "-", "exp_cakap": "-"},
  {"no": 3, "nipp": "49264", "nama": "MUHAMAD LAHRUDIN", "jabatan": "SPV ADM PERKA", "tmt": "10/01/2025", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "15/7/2029", "exp_cakap": "4/12/2027"},
  {"no": 4, "nipp": "72045", "nama": "AHMAD FARID AZIZ", "jabatan": "SPV PELKOM", "tmt": "1/5/2024", "sertifikat": "BELUM", "kecakapan": "BELUM", "diklat_l3": "BELUM", "exp_sert": "-", "exp_cakap": "-"},
  {"no": 5, "nipp": "70204", "nama": "ADI NUGROHO HARTONO", "jabatan": "PPKA", "tmt": "5/1/2024", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "12/6/2028", "exp_cakap": "31/1/2026"},
  {"no": 6, "nipp": "71160", "nama": "ARSHA TIANTO", "jabatan": "PPKA", "tmt": "8/9/2022", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "11/8/2027", "exp_cakap": "10/12/2026"},
  {"no": 7, "nipp": "52549", "nama": "DEDI APRIANA", "jabatan": "PPKA", "tmt": "15/1/2026", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "8/7/2028", "exp_cakap": "-"},
  {"no": 8, "nipp": "70703", "nama": "FRANSIUS HAMONANGAN TURNIP", "jabatan": "PPKA", "tmt": "1/12/2025", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "BELUM", "exp_sert": "11/08/2027", "exp_cakap": "4/12/2027"},
  {"no": 9, "nipp": "70705", "nama": "M. ICHSAN BUDIMAN", "jabatan": "PLR", "tmt": "10/8/2018", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "12/6/2028", "exp_cakap": "1/2/2026"},
  {"no": 10, "nipp": "48234", "nama": "ANDI KURNIAWAN", "jabatan": "PLR", "tmt": "10/11/2014", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "12/6/2028", "exp_cakap": "1/2/2026"},
  {"no": 11, "nipp": "70216", "nama": "MARWAN SUSILO", "jabatan": "PLR", "tmt": "1/8/2019", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "8/7/2028", "exp_cakap": "1/2/2026"},
  {"no": 12, "nipp": "46824", "nama": "ISMAIL", "jabatan": "PLR", "tmt": "10/11/2014", "sertifikat": "BELUM", "kecakapan": "SUDAH", "diklat_l3": "BELUM", "exp_sert": "-", "exp_cakap": "1/2/2026"},
  {"no": 13, "nipp": "71974", "nama": "ADEE PURNAMA JAYA", "jabatan": "PLR", "tmt": "11/7/2022", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "12/6/2028", "exp_cakap": "1/2/2026"},
  {"no": 14, "nipp": "70206", "nama": "IKHSAN KURNIAWAN", "jabatan": "PLR", "tmt": "11/7/2022", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "31/7/2028", "exp_cakap": "1/2/2026"},
  {"no": 15, "nipp": "52119", "nama": "KUSNO", "jabatan": "PLR", "tmt": "3/9/2015", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "12/6/2028", "exp_cakap": "1/2/2026"},
  {"no": 16, "nipp": "52318", "nama": "SUNAN ARI RUSKANDAR", "jabatan": "PLR", "tmt": "15/7/2025", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "15/6/2029", "exp_cakap": "3/10/2027"},
  {"no": 17, "nipp": "76302", "nama": "PURNAMA WARDANA", "jabatan": "PLR", "tmt": "1/9/2025", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "BELUM", "exp_sert": "5/3/2029", "exp_cakap": "3/10/2027"},
  {"no": 18, "nipp": "42719", "nama": "AGUS EKO MURTANTO", "jabatan": "Pelaksana ADM", "tmt": "16/11/2020", "sertifikat": "SUDAH", "kecakapan": "SUDAH", "diklat_l3": "SUDAH", "exp_sert": "5/2/2024", "exp_cakap": "-"},
  {"no": 19, "nipp": "78160", "nama": "MOHAMAD ABDUL AZIZ", "jabatan": "CPLR", "tmt": "01/04/2026", "sertifikat": "BELUM", "kecakapan": "SUDAH", "diklat_l3": "BELUM", "exp_sert": "-", "exp_cakap": "-"}
];

export const initialJadwalData: JadwalKA[] = [
  { id: '1', noKa: 'KA 2701', namaKa: 'Barang Container', relasi: 'JAKG - SBY Pasar Turi', jamBerangkat: '08:15 WIB', jamDatang: '-' },
  { id: '2', noKa: 'KA 2724', namaKa: 'Semen Indocement', relasi: 'Arjawinangun - JAKG', jamBerangkat: '-', jamDatang: '09:40 WIB' },
  { id: '3', noKa: 'KA 2710', namaKa: 'Parcel Tengah', relasi: 'JAKG - Malang', jamBerangkat: '11:30 WIB', jamDatang: '-' },
  { id: '4', noKa: 'KA 2732', namaKa: 'BBM Pertamina', relasi: 'Bungrasih - JAKG', jamBerangkat: '-', jamDatang: '14:20 WIB' },
  { id: '5', noKa: 'KA 2740', namaKa: 'Peti Kemas Fast', relasi: 'JAKG - Kalimas', jamBerangkat: '16:00 WIB', jamDatang: '-' },
  { id: '6', noKa: 'KA 2755', namaKa: 'Batu Bara Logistik', relasi: 'Kertapati - JAKG', jamBerangkat: '-', jamDatang: '18:30 WIB' }
];

export const initialPeraturanData: Peraturan[] = [];

export const initialOktData: OktShift[] = [
  { petugas: 'ERWIN ANDRIADI', jabatan: 'KS', statusDinas: 'Dinas Langsung (DL)', posKerja: 'Ruang Kepala Stasiun', keterangan: 'Memonitor Pembentukan Rangkaian KA 2701' },
  { petugas: 'ADI NUGROHO HARTONO', jabatan: 'PPKA', statusDinas: 'Dinas Rutin (DR)', posKerja: 'Ruang Pelayanan Rumah Sinyal', keterangan: 'Petugas Meja Pelayanan Sinyal SIL-2' },
  { petugas: 'M. ICHSAN BUDIMAN', jabatan: 'PLR', statusDinas: 'Dinas Rutin (DR)', posKerja: 'Emplasemen Jalur 4-6', keterangan: 'Pelaksanaan Langsir KA Semen' },
  { petugas: 'RIZA FIRDAUSY', jabatan: 'WKS', statusDinas: 'Dinas Luar (DL)', posKerja: 'Daop 1 Jakarta', keterangan: 'Rapat Evaluasi Grafik Perjalanan KA' }
];

export const defaultBanner = {
  k3: 'UTAMAKAN KESELAMATAN KESEHATAN KERJA (K3) & ZERO ACCIDENT',
  motivasi: 'Kedisiplinan Perjalanan Kereta Api Adalah Wujud Pelayanan Terbaik dan Tanggung Jawab Bersama Karyawan Stasiun Besar B Jakartagudang.'
};
