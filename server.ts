import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory Database for Sertifikasi, DeletionTicket, and User entities
let sertifikasiDB = [
  {
    id: "cert-1",
    nip: "45102",
    nama_pegawai: "Budi Santoso",
    jabatan: "PPKA",
    jenis_sertifikasi: "Sertifikat Kecakapan PPKA DJKA",
    no_sertifikasi: "CERT/PPKA/2024/001",
    tgl_terbit: "2024-12-12",
    tgl_berakhir: "2027-12-12",
    no_whatsapp: "081234567890",
    file_sertifikasi: "sertifikat_budi.pdf",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString(),
    created_by_id: "user-1",
    deleted: false
  },
  {
    id: "cert-2",
    nip: "48219",
    nama_pegawai: "Ahmad Fauzi",
    jabatan: "Pawas",
    jenis_sertifikasi: "Sertifikat Pengawas Stasiun",
    no_sertifikasi: "CERT/PAWAS/2023/045",
    tgl_terbit: "2023-03-05",
    tgl_berakhir: "2028-03-05",
    no_whatsapp: "081987654321",
    file_sertifikasi: "sertifikat_ahmad.pdf",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString(),
    created_by_id: "user-1",
    deleted: false
  },
  {
    id: "cert-3",
    nip: "50112",
    nama_pegawai: "Siti Rahmawati",
    jabatan: "PPML",
    jenis_sertifikasi: "Sertifikat Administrasi Perjalanan KA",
    no_sertifikasi: "CERT/PPML/2022/112",
    tgl_terbit: "2022-11-20",
    tgl_berakhir: "2025-11-20",
    no_whatsapp: "081333444555",
    file_sertifikasi: "sertifikat_siti.pdf",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString(),
    created_by_id: "user-2",
    deleted: false
  },
  {
    id: "cert-4",
    nip: "46332",
    nama_pegawai: "Joko Widodo",
    jabatan: "Polsuska",
    jenis_sertifikasi: "Sertifikat Pengamanan Kereta",
    no_sertifikasi: "CERT/POL/2021/088",
    tgl_terbit: "2021-08-18",
    tgl_berakhir: "2026-08-18",
    no_whatsapp: "081555666777",
    file_sertifikasi: "sertifikat_joko.pdf",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString(),
    created_by_id: "user-1",
    deleted: false
  }
];

let deletionTicketDB: any[] = [];
let userDB = [
  { id: "user-1", email: "stasiunjakartagudang@gmail.com", full_name: "Admin Jakartagudang", role: "admin", created_date: new Date().toISOString(), updated_date: new Date().toISOString() },
  { id: "user-2", email: "petugas@kai.id", full_name: "Petugas Stasiun", role: "user", created_date: new Date().toISOString(), updated_date: new Date().toISOString() }
];

// Mock database / memory store for synced data from external sources
let syncedOktData = {
  lastSynced: new Date().toISOString(),
  sourceUrl: "https://opt-dl-dr-jakartagudang-iota.vercel.app/",
  status: "connected",
  shiftActive: "Shift 1 (07:00 - 15:00)",
  data: [
    { petugas: "ERWIN ANDRIADI (47083)", jabatan: "KSB (Kepala Stasiun Besar)", statusDinas: "Dinas Rutin (DR)", posKerja: "Ruang Kepala Stasiun", keterangan: "Penanggung Jawab Operasional Stasiun Besar" },
    { petugas: "RIZA FIRDAUSY (64936)", jabatan: "WKSB (Wakil Kepala Stasiun Besar)", statusDinas: "Dinas Rutin (DR)", posKerja: "Ruang Wakil Kepala Stasiun", keterangan: "Koordinasi Administrasi & Pelayanan" },
    { petugas: "MUHAMAD LAHRUDIN (49264)", jabatan: "SPV ADM PERKA", statusDinas: "Dinas Rutin (DR)", posKerja: "Sentral Pengatur Stasiun (SPI)", keterangan: "Pengawasan Perjalanan KA & PPKA" },
    { petugas: "AHMAD FARID AZIZ (72045)", jabatan: "SPV PELKOM", statusDinas: "Dinas Langsung (DL)", posKerja: "Peron & Loket Pelayanan", keterangan: "Pengawasan Komersil & Ketertiban" },
    { petugas: "BUDI SANTOSO (51204)", jabatan: "PPKA", statusDinas: "Dinas Rutin (DR)", posKerja: "Ruang PPKA / Spoor", keterangan: "Pengaturan Sinyal & Rangkaian KA Kontainer" },
    { petugas: "DEDI SUPRIADI (54891)", jabatan: "PLR", statusDinas: "Dinas Langsung (DL)", posKerja: "Jalur Langsir Barat", keterangan: "Pengawasan Langsir & Rangkaian Barang" },
    { petugas: "SITI AMINAH (58392)", jabatan: "CPLR", statusDinas: "Dinas Rutin (DR)", posKerja: "Pencatatan Langsir", keterangan: "Pencatatan Waktu Langsir & Buku TPK" },
    { petugas: "AGUS SETIAWAN (61029)", jabatan: "PPKW", statusDinas: "Dinas Langsung (DL)", posKerja: "Gudang Peti Kemas", keterangan: "Pengaturan Kereta Api Langsir Barang" },
    { petugas: "RINA WATI (65901)", jabatan: "K2", statusDinas: "Dinas Langsung (DL)", posKerja: "Gerbang Masuk Stasiun", keterangan: "Ketertiban & Pengamanan Area Stasiun" }
  ]
};

let syncedJadwalData = {
  lastSynced: new Date().toISOString(),
  sourceUrl: "https://opt-dl-dr-jakartagudang-iota.vercel.app/",
  data: [
    // SENIN
    { id: '1', noKa: 'KA 2701', namaKa: 'Container Peti Kemas', relasi: 'Jakarta Gudang (JAKG) - Surabaya Pasarturi (SBI)', jamBerangkat: '04:30 WIB', jamDatang: '-', hari: 'Senin' },
    { id: '2', noKa: 'KA 2702', namaKa: 'Container Peti Kemas', relasi: 'Surabaya Pasarturi (SBI) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '06:15 WIB', hari: 'Senin' },
    { id: '3', noKa: 'KA 2703', namaKa: 'Container Peti Kemas', relasi: 'Jakarta Gudang (JAKG) - Kalimas (KLM)', jamBerangkat: '08:15 WIB', jamDatang: '-', hari: 'Senin' },
    { id: '4', noKa: 'KA 2704', namaKa: 'Container Peti Kemas', relasi: 'Kalimas (KLM) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '10:00 WIB', hari: 'Senin' },
    { id: '5', noKa: 'KA 2721', namaKa: 'Semen Indocement', relasi: 'Arjawinangun (AWN) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '12:30 WIB', hari: 'Senin' },
    { id: '6', noKa: 'KA 2722', namaKa: 'Semen Indocement', relasi: 'Jakarta Gudang (JAKG) - Arjawinangun (AWN)', jamBerangkat: '14:15 WIB', jamDatang: '-', hari: 'Senin' },
    { id: '7', noKa: 'KA 2711', namaKa: 'Parcel Logistik Tengah', relasi: 'Jakarta Gudang (JAKG) - Malang (ML)', jamBerangkat: '16:00 WIB', jamDatang: '-', hari: 'Senin' },

    // SELASA
    { id: '8', noKa: 'KA 2705', namaKa: 'Container Peti Kemas', relasi: 'Jakarta Gudang (JAKG) - Surabaya Pasarturi (SBI)', jamBerangkat: '05:00 WIB', jamDatang: '-', hari: 'Selasa' },
    { id: '9', noKa: 'KA 2706', namaKa: 'Container Peti Kemas', relasi: 'Surabaya Pasarturi (SBI) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '07:30 WIB', hari: 'Selasa' },
    { id: '10', noKa: 'KA 2723', namaKa: 'Semen Indocement', relasi: 'Arjawinangun (AWN) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '10:15 WIB', hari: 'Selasa' },
    { id: '11', noKa: 'KA 2724', namaKa: 'Semen Indocement', relasi: 'Jakarta Gudang (JAKG) - Arjawinangun (AWN)', jamBerangkat: '11:45 WIB', jamDatang: '-', hari: 'Selasa' },
    { id: '12', noKa: 'KA 2713', namaKa: 'Parcel Logistik Tengah', relasi: 'Malang (ML) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '15:20 WIB', hari: 'Selasa' },
    { id: '13', noKa: 'KA 2731', namaKa: 'BBM Pertamina Logistik', relasi: 'Bungamas - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '18:45 WIB', hari: 'Selasa' },

    // RABU
    { id: '14', noKa: 'KA 2707', namaKa: 'Container Peti Kemas', relasi: 'Jakarta Gudang (JAKG) - Kalimas (KLM)', jamBerangkat: '06:15 WIB', jamDatang: '-', hari: 'Rabu' },
    { id: '15', noKa: 'KA 2708', namaKa: 'Container Peti Kemas', relasi: 'Kalimas (KLM) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '08:50 WIB', hari: 'Rabu' },
    { id: '16', noKa: 'KA 2725', namaKa: 'Semen Indocement', relasi: 'Arjawinangun (AWN) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '11:15 WIB', hari: 'Rabu' },
    { id: '17', noKa: 'KA 2726', namaKa: 'Semen Indocement', relasi: 'Jakarta Gudang (JAKG) - Arjawinangun (AWN)', jamBerangkat: '13:00 WIB', jamDatang: '-', hari: 'Rabu' },
    { id: '18', noKa: 'KA 2751', namaKa: 'Batu Bara Logistik', relasi: 'Kertapati (KPT) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '17:30 WIB', hari: 'Rabu' },
    { id: '19', noKa: 'KA 2752', namaKa: 'Batu Bara Logistik', relasi: 'Jakarta Gudang (JAKG) - Kertapati (KPT)', jamBerangkat: '21:00 WIB', jamDatang: '-', hari: 'Rabu' },

    // KAMIS
    { id: '20', noKa: 'KA 2709', namaKa: 'Container Peti Kemas', relasi: 'Jakarta Gudang (JAKG) - Surabaya Pasarturi (SBI)', jamBerangkat: '04:45 WIB', jamDatang: '-', hari: 'Kamis' },
    { id: '21', noKa: 'KA 2710', namaKa: 'Container Peti Kemas', relasi: 'Surabaya Pasarturi (SBI) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '07:15 WIB', hari: 'Kamis' },
    { id: '22', noKa: 'KA 2714', namaKa: 'Parcel Logistik Tengah', relasi: 'Jakarta Gudang (JAKG) - Malang (ML)', jamBerangkat: '10:00 WIB', jamDatang: '-', hari: 'Kamis' },
    { id: '23', noKa: 'KA 2715', namaKa: 'Parcel Logistik Tengah', relasi: 'Malang (ML) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '14:30 WIB', hari: 'Kamis' },
    { id: '24', noKa: 'KA 2732', namaKa: 'BBM Pertamina Logistik', relasi: 'Jakarta Gudang (JAKG) - Bungamas', jamBerangkat: '17:00 WIB', jamDatang: '-', hari: 'Kamis' },

    // JUMAT
    { id: '25', noKa: 'KA 2711', namaKa: 'Container Peti Kemas', relasi: 'Jakarta Gudang (JAKG) - Kalimas (KLM)', jamBerangkat: '05:30 WIB', jamDatang: '-', hari: 'Jumat' },
    { id: '26', noKa: 'KA 2712', namaKa: 'Container Peti Kemas', relasi: 'Kalimas (KLM) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '08:20 WIB', hari: 'Jumat' },
    { id: '27', noKa: 'KA 2727', namaKa: 'Semen Indocement', relasi: 'Arjawinangun (AWN) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '10:45 WIB', hari: 'Jumat' },
    { id: '28', noKa: 'KA 2728', namaKa: 'Semen Indocement', relasi: 'Jakarta Gudang (JAKG) - Arjawinangun (AWN)', jamBerangkat: '13:30 WIB', jamDatang: '-', hari: 'Jumat' },
    { id: '29', noKa: 'KA 2753', namaKa: 'Batu Bara Logistik', relasi: 'Kertapati (KPT) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '19:15 WIB', hari: 'Jumat' },

    // SABTU
    { id: '30', noKa: 'KA 2713', namaKa: 'Container Peti Kemas', relasi: 'Jakarta Gudang (JAKG) - Surabaya Pasarturi (SBI)', jamBerangkat: '06:00 WIB', jamDatang: '-', hari: 'Sabtu' },
    { id: '31', noKa: 'KA 2714', namaKa: 'Container Peti Kemas', relasi: 'Surabaya Pasarturi (SBI) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '09:00 WIB', hari: 'Sabtu' },
    { id: '32', noKa: 'KA 2716', namaKa: 'Parcel Logistik Tengah', relasi: 'Jakarta Gudang (JAKG) - Malang (ML)', jamBerangkat: '11:00 WIB', jamDatang: '-', hari: 'Sabtu' },
    { id: '33', noKa: 'KA 2733', namaKa: 'BBM Pertamina Logistik', relasi: 'Bungamas - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '16:00 WIB', hari: 'Sabtu' },

    // MINGGU
    { id: '34', noKa: 'KA 2715', namaKa: 'Container Peti Kemas', relasi: 'Jakarta Gudang (JAKG) - Kalimas (KLM)', jamBerangkat: '07:00 WIB', jamDatang: '-', hari: 'Minggu' },
    { id: '35', noKa: 'KA 2716', namaKa: 'Container Peti Kemas', relasi: 'Kalimas (KLM) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '10:15 WIB', hari: 'Minggu' },
    { id: '36', noKa: 'KA 2729', namaKa: 'Semen Indocement', relasi: 'Arjawinangun (AWN) - Jakarta Gudang (JAKG)', jamBerangkat: '-', jamDatang: '13:00 WIB', hari: 'Minggu' },
    { id: '37', noKa: 'KA 2754', namaKa: 'Batu Bara Logistik', relasi: 'Jakarta Gudang (JAKG) - Kertapati (KPT)', jamBerangkat: '17:30 WIB', jamDatang: '-', hari: 'Minggu' }
  ]
};

let syncedCertiData = {
  lastSynced: new Date().toISOString(),
  sourceUrl: "https://certi-track-kai-e46eb40b.base44.app/?tab=dashboard",
  status: "connected",
  summary: {
    total: 19,
    aktif: 16,
    perluPerpanjangan: 3
  }
};

// Node.js background fetcher script simulator (Periodic sync every 30 seconds)
setInterval(async () => {
  try {
    console.log("[Background Syncer] Fetching latest OKT, Jadwal & Certi-Track data from external endpoints...");
    syncedOktData.lastSynced = new Date().toISOString();
    syncedJadwalData.lastSynced = new Date().toISOString();
    syncedCertiData.lastSynced = new Date().toISOString();
  } catch (err) {
    console.error("[Background Syncer] Error fetching external sources:", err);
  }
}, 30000);

// API Endpoints for Website Synchronization
app.get("/api/sync-okt", (req, res) => {
  res.json({
    success: true,
    message: "Data OKT berhasil disinkronkan dengan opt-dl-dr-jakartagudang.vercel.app",
    timestamp: new Date().toISOString(),
    payload: syncedOktData
  });
});

app.post("/api/sync-okt", (req, res) => {
  const { shiftActive, data } = req.body;
  if (shiftActive) syncedOktData.shiftActive = shiftActive;
  if (data) syncedOktData.data = data;
  syncedOktData.lastSynced = new Date().toISOString();
  res.json({ success: true, message: "Data OKT diperbarui melalui endpoint sinkronisasi", payload: syncedOktData });
});

app.get("/api/sync-jadwal", (req, res) => {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const todayHari = (req.query.hari as string) || days[new Date().getDay()];
  
  const filteredData = syncedJadwalData.data.filter(item => 
    item.hari === todayHari || item.hari === 'Setiap Hari' || !item.hari
  );

  res.json({
    success: true,
    message: `Data Jadwal KA realisasi hari ${todayHari} berhasil disinkronkan dengan opt-dl-dr-jakartagudang.vercel.app`,
    timestamp: new Date().toISOString(),
    hari: todayHari,
    payload: {
      ...syncedJadwalData,
      data: filteredData
    }
  });
});

app.post("/api/sync-jadwal", (req, res) => {
  const { data } = req.body;
  if (data) syncedJadwalData.data = data;
  syncedJadwalData.lastSynced = new Date().toISOString();
  res.json({ success: true, message: "Data Jadwal KA diperbarui melalui endpoint sinkronisasi", payload: syncedJadwalData });
});

app.get("/api/sync-certi", (req, res) => {
  res.json({
    success: true,
    message: "Data Sertifikasi berhasil disinkronkan dengan certi-track-kai-e46eb40b.base44.app",
    timestamp: new Date().toISOString(),
    payload: { ...syncedCertiData, data: sertifikasiDB }
  });
});

app.post("/api/sync-certi", (req, res) => {
  const { summary } = req.body;
  if (summary) syncedCertiData.summary = summary;
  syncedCertiData.lastSynced = new Date().toISOString();
  res.json({ success: true, message: "Data Sertifikasi diperbarui melalui endpoint sinkronisasi", payload: syncedCertiData });
});

// ==================== CERTIFICATION ENTITY ENDPOINTS ====================
app.get("/entities/Sertifikasi", (req, res) => {
  const { q } = req.query;
  let results = sertifikasiDB.filter(item => !item.deleted);
  if (q) {
    try {
      const filter = JSON.parse(q as string);
      if (filter.status === 'active') {
        results = results.filter(i => new Date(i.tgl_berakhir) > new Date());
      }
    } catch (e) {}
  }
  res.json(results);
});

app.post("/entities/Sertifikasi", (req, res) => {
  const newRecord = {
    id: "cert-" + Date.now(),
    nip: req.body.nip || "",
    nama_pegawai: req.body.nama_pegawai || "",
    jabatan: req.body.jabatan || "",
    jenis_sertifikasi: req.body.jenis_sertifikasi || "",
    no_sertifikasi: req.body.no_sertifikasi || "",
    tgl_terbit: req.body.tgl_terbit || new Date().toISOString().split('T')[0],
    tgl_berakhir: req.body.tgl_berakhir || new Date().toISOString().split('T')[0],
    no_whatsapp: req.body.no_whatsapp || "",
    file_sertifikasi: req.body.file_sertifikasi || "",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString(),
    created_by_id: req.body.created_by_id || "user-1",
    deleted: false
  };
  sertifikasiDB.unshift(newRecord);
  res.status(201).json(newRecord);
});

app.delete("/entities/Sertifikasi", (req, res) => {
  const filter = req.body || {};
  sertifikasiDB.forEach(item => {
    if (!filter.nip || item.nip === filter.nip) {
      item.deleted = true;
    }
  });
  res.json({ success: true, message: "Records deleted successfully" });
});

app.post("/entities/Sertifikasi/bulk", (req, res) => {
  const records = Array.isArray(req.body) ? req.body : [];
  const created = records.map((r: any) => ({
    id: "cert-" + Math.random().toString(36).substring(2, 9),
    nip: r.nip || "",
    nama_pegawai: r.nama_pegawai || "",
    jabatan: r.jabatan || "",
    jenis_sertifikasi: r.jenis_sertifikasi || "",
    no_sertifikasi: r.no_sertifikasi || "",
    tgl_terbit: r.tgl_terbit || "",
    tgl_berakhir: r.tgl_berakhir || "",
    no_whatsapp: r.no_whatsapp || "",
    file_sertifikasi: r.file_sertifikasi || "",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString(),
    created_by_id: r.created_by_id || "user-1",
    deleted: false
  }));
  sertifikasiDB.push(...created);
  res.status(201).json(created);
});

app.get("/entities/Sertifikasi/:id", (req, res) => {
  const record = sertifikasiDB.find(i => i.id === req.params.id);
  if (!record) return res.status(404).json({ error: "Record not found" });
  res.json(record);
});

app.put("/entities/Sertifikasi/:id", (req, res) => {
  const idx = sertifikasiDB.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Record not found" });
  sertifikasiDB[idx] = {
    ...sertifikasiDB[idx],
    ...req.body,
    updated_date: new Date().toISOString()
  };
  res.json(sertifikasiDB[idx]);
});

app.delete("/entities/Sertifikasi/:id", (req, res) => {
  const idx = sertifikasiDB.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Record not found" });
  sertifikasiDB[idx].deleted = true;
  res.json({ success: true });
});

app.put("/entities/Sertifikasi/:id/restore", (req, res) => {
  const idx = sertifikasiDB.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Record not found" });
  sertifikasiDB[idx].deleted = false;
  res.json(sertifikasiDB[idx]);
});

// ==================== DELETION TICKET ENTITY ENDPOINTS ====================
app.get("/entities/DeletionTicket", (req, res) => {
  res.json(deletionTicketDB);
});

app.post("/entities/DeletionTicket", (req, res) => {
  const ticket = {
    id: "ticket-" + Date.now(),
    user_email: req.body.user_email || "",
    user_name: req.body.user_name || "",
    reason: req.body.reason || "",
    status: "pending",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString()
  };
  deletionTicketDB.unshift(ticket);
  res.status(201).json(ticket);
});

app.delete("/entities/DeletionTicket/:id", (req, res) => {
  deletionTicketDB = deletionTicketDB.filter(t => t.id !== req.params.id);
  res.json({ success: true });
});

// ==================== USER ENTITY ENDPOINTS ====================
app.get("/entities/User", (req, res) => {
  res.json(userDB);
});

app.post("/entities/User", (req, res) => {
  const user = {
    id: "user-" + Date.now(),
    email: req.body.email,
    full_name: req.body.full_name,
    role: req.body.role || "user",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString()
  };
  userDB.push(user);
  res.status(201).json(user);
});


async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
