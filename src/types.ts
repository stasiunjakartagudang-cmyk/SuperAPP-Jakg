export interface Pegawai {
  no: number;
  nipp: string;
  nama: string;
  jabatan: string;
  tmt: string;
  sertifikat: 'SUDAH' | 'BELUM';
  kecakapan: 'SUDAH' | 'BELUM';
  diklat_l3?: 'SUDAH' | 'BELUM';
  exp_sert: string;
  exp_cakap: string;
  fotoUrl?: string;
  cvUrl?: string;
}

export interface SertifikasiRecord {
  id: string;
  nip: string;
  nama_pegawai: string;
  jabatan: string;
  jenis_sertifikasi: string;
  no_sertifikasi: string;
  tgl_terbit: string;
  tgl_berakhir: string;
  no_whatsapp: string;
  file_sertifikasi: string;
  created_date: string;
  updated_date: string;
  created_by_id: string;
  deleted?: boolean;
}

export interface DeletionTicketRecord {
  id: string;
  user_email?: string;
  user_name?: string;
  reason: string;
  status?: string;
  created_date: string;
  updated_date: string;
  created_by_id?: string;
}

export interface UserRecord {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'user';
  created_date: string;
  updated_date: string;
  created_by_id?: string;
}

export interface JadwalKA {
  id: string;
  noKa: string;
  namaKa: string;
  relasi: string;
  jamBerangkat: string;
  jamDatang: string;
  tipe?: 'Berangkat' | 'Datang';
  jam?: string;
  jalur?: string;
  status?: string;
}

export interface Peraturan {
  id: string;
  kategori: 'PD' | 'PM' | 'SOP' | 'IK' | 'PDPS' | 'UU';
  judul: string;
  tglUpload: string;
  ukuran: string;
  driveUrl?: string;
}

export interface OktShift {
  petugas: string;
  jabatan: string;
  statusDinas: 'Dinas Langsung (DL)' | 'Dinas Rutin (DR)' | 'Dinas Luar (DL)';
  posKerja: string;
  keterangan: string;
}

