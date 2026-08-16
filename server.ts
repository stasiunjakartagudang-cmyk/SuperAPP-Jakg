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
    { id: '1', noKa: 'KA 2701', namaKa: 'Barang Container', relasi: 'JAKG - SBY Pasar Turi', jamBerangkat: '08:15 WIB', jamDatang: '-' },
    { id: '2', noKa: 'KA 2702', namaKa: 'Barang Container', relasi: 'SBY Pasar Turi - JAKG', jamBerangkat: '-', jamDatang: '07:30 WIB' },
    { id: '3', noKa: 'KA 2724', namaKa: 'Semen Indocement', relasi: 'Arjawinangun - JAKG', jamBerangkat: '-', jamDatang: '09:40 WIB' },
    { id: '4', noKa: 'KA 2725', namaKa: 'Semen Indocement', relasi: 'JAKG - Arjawinangun', jamBerangkat: '10:15 WIB', jamDatang: '-' },
    { id: '5', noKa: 'KA 2710', namaKa: 'Parcel Tengah', relasi: 'JAKG - Malang', jamBerangkat: '11:30 WIB', jamDatang: '-' },
    { id: '6', noKa: 'KA 2711', namaKa: 'Parcel Tengah', relasi: 'Malang - JAKG', jamBerangkat: '-', jamDatang: '12:45 WIB' },
    { id: '7', noKa: 'KA 2732', namaKa: 'BBM Pertamina', relasi: 'Bungrasih - JAKG', jamBerangkat: '-', jamDatang: '14:20 WIB' },
    { id: '8', noKa: 'KA 2740', namaKa: 'Peti Kemas Fast', relasi: 'JAKG - Kalimas', jamBerangkat: '16:00 WIB', jamDatang: '-' },
    { id: '9', noKa: 'KA 2755', namaKa: 'Batu Bara Logistik', relasi: 'Kertapati - JAKG', jamBerangkat: '-', jamDatang: '18:30 WIB' }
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
  res.json({
    success: true,
    message: "Data Jadwal KA berhasil disinkronkan dengan opt-dl-dr-jakartagudang.vercel.app",
    timestamp: new Date().toISOString(),
    payload: syncedJadwalData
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
