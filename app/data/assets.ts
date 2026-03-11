export type AssetStatus = "aktif" | "dalam_perbaikan" | "dihapuskan";
export type AssetCondition = "baik" | "rusak ringan" | "rusak berat";

export type Asset = {
  id: string;
  /** Asset code e.g. AST-2024-001 */
  assetCode: string;
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  /** Purchase value (original cost) */
  purchaseValue: number;
  location: string;
  /** Name of the person/unit the asset is assigned to */
  assignedTo: string;
  status: AssetStatus;
  majelis: string;
  acquisitionDate: string;
  proposalId?: string;
  condition: AssetCondition;
};

export const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  aktif: "Aktif",
  dalam_perbaikan: "Dalam Perbaikan",
  dihapuskan: "Dihapuskan",
};

export const mockAssets: Asset[] = [
  {
    id: "A001",
    assetCode: "AST-2026-001",
    name: "Sound System TOA",
    category: "Perlengkapan Dakwah",
    quantity: 1,
    unitPrice: 12000000,
    totalValue: 12000000,
    purchaseValue: 12000000,
    location: "Aula Utama",
    assignedTo: "Majelis Tabligh",
    status: "aktif",
    majelis: "Majelis Tabligh",
    acquisitionDate: "2026-01-13",
    proposalId: "P002",
    condition: "baik",
  },
  {
    id: "A002",
    assetCode: "AST-2026-002",
    name: "Proyektor Epson EB-X06",
    category: "Perlengkapan Dakwah",
    quantity: 1,
    unitPrice: 5500000,
    totalValue: 5500000,
    purchaseValue: 5500000,
    location: "Ruang Rapat",
    assignedTo: "Sekretariat",
    status: "aktif",
    majelis: "Majelis Tabligh",
    acquisitionDate: "2026-01-13",
    proposalId: "P002",
    condition: "baik",
  },
  {
    id: "A003",
    assetCode: "AST-2026-003",
    name: "Layar Proyektor 100 inch",
    category: "Perlengkapan Dakwah",
    quantity: 1,
    unitPrice: 1500000,
    totalValue: 1500000,
    purchaseValue: 1500000,
    location: "Aula Utama",
    assignedTo: "Majelis Tabligh",
    status: "aktif",
    majelis: "Majelis Tabligh",
    acquisitionDate: "2026-01-13",
    proposalId: "P002",
    condition: "baik",
  },
  {
    id: "A004",
    assetCode: "AST-2025-015",
    name: "Laptop Dell Inspiron 15",
    category: "Peralatan Kantor",
    quantity: 3,
    unitPrice: 8500000,
    totalValue: 25500000,
    purchaseValue: 25500000,
    location: "Kantor Sekretariat",
    assignedTo: "Ahmad Fauzi",
    status: "aktif",
    majelis: "Majelis Pendidikan Dasar dan Menengah",
    acquisitionDate: "2025-03-10",
    condition: "baik",
  },
  {
    id: "A005",
    assetCode: "AST-2025-016",
    name: "Printer HP LaserJet",
    category: "Peralatan Kantor",
    quantity: 1,
    unitPrice: 3500000,
    totalValue: 3500000,
    purchaseValue: 3500000,
    location: "Ruang Tata Usaha",
    assignedTo: "Ustadz Yusuf Ibrahim",
    status: "dalam_perbaikan",
    majelis: "Majelis Pendidikan Dasar dan Menengah",
    acquisitionDate: "2025-03-10",
    condition: "rusak ringan",
  },
  {
    id: "A006",
    assetCode: "AST-2025-022",
    name: "Matras Silat",
    category: "Peralatan Olahraga",
    quantity: 15,
    unitPrice: 350000,
    totalValue: 5250000,
    purchaseValue: 5250000,
    location: "Lapangan Olahraga",
    assignedTo: "Muhammad Rizki",
    status: "aktif",
    majelis: "Majelis Pemuda",
    acquisitionDate: "2026-01-22",
    proposalId: "P006",
    condition: "baik",
  },
  {
    id: "A007",
    assetCode: "AST-2024-005",
    name: "Meja Kerja Kayu",
    category: "Furniture",
    quantity: 5,
    unitPrice: 1200000,
    totalValue: 6000000,
    purchaseValue: 6000000,
    location: "Kantor Majelis Ekonomi",
    assignedTo: "Ir. Bambang Sutrisno",
    status: "aktif",
    majelis: "Majelis Ekonomi",
    acquisitionDate: "2024-06-01",
    condition: "baik",
  },
  {
    id: "A008",
    assetCode: "AST-2023-003",
    name: "Generator Listrik",
    category: "Peralatan Umum",
    quantity: 1,
    unitPrice: 18000000,
    totalValue: 18000000,
    purchaseValue: 18000000,
    location: "Gudang Belakang",
    assignedTo: "Bagian Umum",
    status: "dihapuskan",
    majelis: "Majelis Sosial",
    acquisitionDate: "2023-01-15",
    condition: "rusak berat",
  },
];
