export interface JadwalPegawaiRow {
  no: number;
  nipp: string;
  nama: string;
  jabatan: string;
}

export const jadwalDataRaw: JadwalPegawaiRow[] = [
  { no: 1, nipp: "49480", nama: "RUDI GUMILAR", jabatan: "KS" },
  { no: 2, nipp: "50116", nama: "DEDI SAIFUL YASIN", jabatan: "WKS" },
  { no: 3, nipp: "49513", nama: "MUHAMAD JAKARIA", jabatan: "SPV ADM PERKA" },
  { no: 4, nipp: "72045", nama: "AHMAD FARID AZIZ", jabatan: "SPV PELKOM" },
  { no: 5, nipp: "70204", nama: "ADI NUGROHO", jabatan: "PPKA" },
  { no: 6, nipp: "71160", nama: "ARSHA TIANTO", jabatan: "PPKA" },
  { no: 7, nipp: "49531", nama: "RYAN TAUFIQ T", jabatan: "PPKA" },
  { no: 8, nipp: "70703", nama: "FRANSIUS HAMONANGAN TURNIP", jabatan: "PPKA" },
  { no: 9, nipp: "70705", nama: "M. ICHSAN BUDIMAN", jabatan: "PLR" },
  { no: 10, nipp: "48234", nama: "ANDI KURNIAWAN", jabatan: "PLR" },
  { no: 11, nipp: "70216", nama: "MARWAN SUSILO", jabatan: "PLR" },
  { no: 12, nipp: "46824", nama: "ISMAIL", jabatan: "PLR" },
  { no: 13, nipp: "71974", nama: "ADEE PURNAMA JAYA", jabatan: "PLR" },
  { no: 14, nipp: "70206", nama: "IKHSAN KURNIAWAN", jabatan: "PLR" },
  { no: 15, nipp: "52119", nama: "KUSNO", jabatan: "PLR" },
  { no: 16, nipp: "52318", nama: "SUNAN ARI RUSKANDAR", jabatan: "PLR" },
  { no: 17, nipp: "76302", nama: "PURNAMA WARDANA", jabatan: "PLR" },
  { no: 18, nipp: "42719", nama: "AGUS EKO MURTANTO", jabatan: "PELAKSANA ADM" },
  { no: 19, nipp: "78160", nama: "MOHAMAD ABDUL A.", jabatan: "CPLR" },
];

// Reference epoch: August 1, 2026
const EPOCH_DATE = new Date(2026, 7, 1);

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

export const getDaysArray = (year: number, month: number): number[] => {
  const count = getDaysInMonth(year, month);
  return Array.from({ length: count }, (_, i) => i + 1);
};

export const daysArray = getDaysArray(2026, 7);

export const getAbsoluteDay = (year: number, month: number, day: number): number => {
  const target = new Date(year, month, day);
  const diffTime = target.getTime() - EPOCH_DATE.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
};

export const getDayOfWeekIndex = (year: number, month: number, day: number) => {
  const date = new Date(year, month, day);
  return date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
};

export const isRedDate = (year: number, month: number, day: number) => {
  const dow = getDayOfWeekIndex(year, month, day);
  return dow === 0 || (month === 7 && day === 17);
};

export const assignSchedule = (
  nipp: string, 
  jabatan: string, 
  yearOrDay: number, 
  month?: number, 
  day?: number,
  overrides?: Record<string, string>,
  offsets?: Record<string, number>
): string => {
  let year = 2026;
  let m = 7;
  let d = 1;

  if (month !== undefined && day !== undefined) {
    year = yearOrDay;
    m = month;
    d = day;
  } else {
    d = yearOrDay;
  }

  const overrideKey = `${nipp}-${year}-${m}-${d}`;
  if (overrides && overrides[overrideKey] !== undefined) {
    return overrides[overrideKey];
  }

  const absDay = getAbsoluteDay(year, m, d);
  const cycle14 = ((absDay % 14) + 14) % 14;
  const dateObj = new Date(year, m, d);
  const dow = dateObj.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

  const offsetKey = `${nipp}-${year}-${m}`;
  const patternOffset = (offsets && offsets[offsetKey] !== undefined) ? offsets[offsetKey] : 0;

  if (jabatan === "KS") {
    const pattern = ["L", "L", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1", "1"];
    return pattern[(cycle14 + patternOffset) % 14];
  }

  if (jabatan === "WKS") {
    const pattern = ["2", "2", "2", "2", "2", "2", "2", "L", "L", "2", "2", "2", "2", "2"];
    return pattern[(cycle14 + patternOffset) % 14];
  }

  if (jabatan === "SPV ADM PERKA") {
    const pattern = ["3", "3", "L", "L", "3", "3", "3", "3", "3", "3", "L", "3", "3", "3"];
    return pattern[(cycle14 + patternOffset) % 14];
  }

  if (jabatan === "SPV PELKOM") {
    const pattern = ["4", "L", "4", "4", "4", "4", "4", "4", "L", "L", "4", "4", "4", "4"];
    return pattern[(cycle14 + patternOffset) % 14];
  }

  if (jabatan === "PPKA") {
    const ppkaPattern = ["6", "6", "5", "5", "7", "7", "L", "L"];
    const cycle = (((absDay + patternOffset) % 8) + 8) % 8;
    return ppkaPattern[cycle];
  }

  if (jabatan === "PLR") {
    const plrPattern = ["8", "9", "10", "8", "9", "10", "L", "L"];
    const cycle = (((absDay + patternOffset) % 8) + 8) % 8;
    return plrPattern[cycle];
  }

  if (jabatan === "CPLR") {
    const cplrPattern = ["8", "9", "10", "8", "9", "10", "L", "L"];
    const cycle = (((absDay + 2 + patternOffset) % 8) + 8) % 8;
    return cplrPattern[cycle];
  }

  if (jabatan === "PELAKSANA ADM") {
    return dow === 0 || dow === 6 ? "L" : "11";
  }

  return "L";
};
