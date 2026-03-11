export type VendorStatus = "aktif" | "tidak_aktif" | "blacklist";

export type Vendor = {
  id: string;
  name: string;
  contact: string;
  email: string;
  address: string;
  /** Bank account number */
  bankAccount: string;
  /** Bank name */
  bankName: string;
  /** Account holder name */
  bankAccountName: string;
  category: string;
  status: VendorStatus;
  npwp?: string;
  notes?: string;
  createdAt: string;
};

export const VENDOR_STATUS_LABELS: Record<VendorStatus, string> = {
  aktif: "Aktif",
  tidak_aktif: "Tidak Aktif",
  blacklist: "Blacklist",
};

export const VENDOR_CATEGORIES = [
  "Peralatan Kantor",
  "Elektronik & IT",
  "Perlengkapan Dakwah",
  "Furniture",
  "Jasa Konstruksi",
  "Buku & Literatur",
  "Peralatan Olahraga",
  "Seragam & Konveksi",
  "Catering & Konsumsi",
  "Lainnya",
];

export const mockVendors: Vendor[] = [
  {
    id: "V001",
    name: "CV. Maju Jaya Elektronik",
    contact: "+62 812-3456-7890",
    email: "sales@majujaya.co.id",
    address: "Jl. Raya Industri No. 45, Bandung",
    bankAccount: "1234567890",
    bankName: "BCA",
    bankAccountName: "CV Maju Jaya Elektronik",
    category: "Elektronik & IT",
    status: "aktif",
    npwp: "12.345.678.9-012.000",
    notes: "Vendor laptop, printer, proyektor. Respon cepat.",
    createdAt: "2025-01-10T08:00:00Z",
  },
  {
    id: "V002",
    name: "PT. Suara Prima Audio",
    contact: "+62 821-9876-5432",
    email: "info@suaraprima.com",
    address: "Jl. Gajah Mada No. 120, Jakarta Pusat",
    bankAccount: "9876543210",
    bankName: "Mandiri",
    bankAccountName: "PT Suara Prima Audio",
    category: "Perlengkapan Dakwah",
    status: "aktif",
    npwp: "98.765.432.1-098.000",
    notes: "Spesialis sound system TOA dan peralatan audio profesional.",
    createdAt: "2025-01-15T10:00:00Z",
  },
  {
    id: "V003",
    name: "UD. Berkah Furniture",
    contact: "+62 813-1122-3344",
    email: "order@berkahfurniture.id",
    address: "Jl. Sudirman No. 88, Surabaya",
    bankAccount: "1122334455",
    bankName: "BNI",
    bankAccountName: "UD Berkah Furniture",
    category: "Furniture",
    status: "aktif",
    npwp: "11.223.344.5-112.000",
    notes: "Kursi, meja, dan furniture kantor. Pengiriman dalam kota gratis.",
    createdAt: "2025-02-05T09:00:00Z",
  },
  {
    id: "V004",
    name: "CV. Bina Pustaka",
    contact: "+62 815-5566-7788",
    email: "bina.pustaka@gmail.com",
    address: "Jl. Diponegoro No. 30, Yogyakarta",
    bankAccount: "5566778899",
    bankName: "BSI",
    bankAccountName: "CV Bina Pustaka",
    category: "Buku & Literatur",
    status: "aktif",
    notes: "Distributor buku pelajaran dan referensi Islam.",
    createdAt: "2025-03-01T08:30:00Z",
  },
  {
    id: "V005",
    name: "PT. Karya Bangun Sejahtera",
    contact: "+62 817-2233-4455",
    email: "kbs.konstruksi@mail.com",
    address: "Jl. Ahmad Yani No. 55, Bekasi",
    bankAccount: "2233445566",
    bankName: "BRI",
    bankAccountName: "PT Karya Bangun Sejahtera",
    category: "Jasa Konstruksi",
    status: "tidak_aktif",
    npwp: "22.334.455.6-223.000",
    notes: "Kontraktor renovasi dan konstruksi ringan. Saat ini sedang tidak beroperasi.",
    createdAt: "2024-08-20T11:00:00Z",
  },
  {
    id: "V006",
    name: "CV. Sumber Olahraga",
    contact: "+62 819-8877-6655",
    email: "order@sumberolahraga.com",
    address: "Jl. Veteran No. 12, Malang",
    bankAccount: "8877665544",
    bankName: "BCA",
    bankAccountName: "CV Sumber Olahraga",
    category: "Peralatan Olahraga",
    status: "aktif",
    notes: "Supplier bola, matras, net, dan peralatan olahraga umum.",
    createdAt: "2025-04-10T09:15:00Z",
  },
  {
    id: "V007",
    name: "PT. Global Konveksi Nusantara",
    contact: "+62 822-1234-0000",
    email: "globalkonveksi@mail.id",
    address: "Jl. Tekstil No. 8, Bandung",
    bankAccount: "1234000099",
    bankName: "Mandiri",
    bankAccountName: "PT Global Konveksi Nusantara",
    category: "Seragam & Konveksi",
    status: "blacklist",
    notes: "Blacklist: pengiriman tidak sesuai pesanan, kualitas di bawah standar.",
    createdAt: "2024-06-01T08:00:00Z",
  },
];
