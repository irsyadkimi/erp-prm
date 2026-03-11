export type ProposalStatus =
  | "draft"
  | "submitted"
  | "pending_ketua"
  | "pending_prm"
  | "ready_for_disbursement"
  | "funded"
  | "purchased"
  | "accounted"
  | "closed"
  | "rejected"
  | "revision";

export type ProposalItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type ApprovalLog = {
  id: string;
  approver: string;
  role: string;
  action: "approved" | "rejected" | "revision";
  comment: string;
  timestamp: string;
};

export type Proposal = {
  id: string;
  title: string;
  majelis: string;
  picId: string;
  category: string;
  description: string;
  items: ProposalItem[];
  totalAmount: number;
  status: ProposalStatus;
  submittedBy: string;
  submittedDate: string;
  approvalLogs: ApprovalLog[];
  attachments?: string[];
  lpjAttachments?: string[];
  createdAt: string;
  updatedAt: string;
};

export const STATUS_LABELS: Record<ProposalStatus, string> = {
  draft: "Draft",
  submitted: "Diajukan",
  pending_ketua: "Menunggu Ketua",
  pending_prm: "Menunggu PRM",
  ready_for_disbursement: "Siap Dicairkan",
  funded: "Dana Dicairkan",
  purchased: "Sudah Dibeli",
  accounted: "Sudah Dipertanggungjawabkan",
  closed: "Selesai",
  rejected: "Ditolak",
  revision: "Perlu Revisi",
};

export const mockProposals: Proposal[] = [
  {
    id: "P001",
    title: "Pengadaan Peralatan Kantor Majelis Pendidikan",
    majelis: "Majelis Pendidikan Dasar dan Menengah",
    picId: "U001",
    category: "Peralatan Kantor",
    description: "Pengadaan komputer, printer, dan alat tulis untuk mendukung kegiatan administrasi majelis pendidikan",
    items: [
      { id: "I001", name: "Laptop Dell Inspiron 15", quantity: 2, unitPrice: 8500000, total: 17000000 },
      { id: "I002", name: "Printer HP LaserJet", quantity: 1, unitPrice: 3500000, total: 3500000 },
      { id: "I003", name: "Paket Alat Tulis Kantor", quantity: 5, unitPrice: 500000, total: 2500000 },
    ],
    totalAmount: 23000000,
    status: "pending_ketua",
    submittedBy: "Ahmad Fauzi",
    submittedDate: "2024-01-15",
    approvalLogs: [],
    attachments: ["proposal_pendidikan.pdf"],
    createdAt: "2024-01-15T08:30:00Z",
    updatedAt: "2024-01-15T08:30:00Z",
  },
  {
    id: "P002",
    title: "Pengadaan Perlengkapan Dakwah",
    majelis: "Majelis Tabligh",
    picId: "U002",
    category: "Perlengkapan Dakwah",
    description: "Pembelian sound system dan proyektor untuk kegiatan tabligh dan ceramah",
    items: [
      { id: "I004", name: "Sound System TOA", quantity: 1, unitPrice: 12000000, total: 12000000 },
      { id: "I005", name: "Proyektor Epson EB-X06", quantity: 1, unitPrice: 5500000, total: 5500000 },
      { id: "I006", name: "Layar Proyektor 100 inch", quantity: 1, unitPrice: 1500000, total: 1500000 },
    ],
    totalAmount: 19000000,
    status: "funded",
    submittedBy: "Siti Nurhaliza",
    submittedDate: "2024-01-10",
    approvalLogs: [
      {
        id: "A001",
        approver: "Dr. Muhammad Ridwan",
        role: "Ketua Majelis Tabligh",
        action: "approved",
        comment: "Disetujui untuk mendukung kegiatan dakwah",
        timestamp: "2024-01-11T10:00:00Z",
      },
      {
        id: "A002",
        approver: "H. Abdul Malik",
        role: "Ketua PRM",
        action: "approved",
        comment: "Disetujui sesuai anggaran",
        timestamp: "2024-01-12T14:30:00Z",
      },
      {
        id: "A003",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana telah dicairkan",
        timestamp: "2024-01-13T09:15:00Z",
      },
    ],
    attachments: ["proposal_tabligh.pdf", "penawaran_sound.pdf"],
    createdAt: "2024-01-10T09:00:00Z",
    updatedAt: "2024-01-13T09:15:00Z",
  },
  {
    id: "P003",
    title: "Renovasi Ruang Kesehatan",
    majelis: "Majelis Kesehatan",
    picId: "U003",
    category: "Renovasi",
    description: "Perbaikan dan pengecatan ruang pelayanan kesehatan",
    items: [
      { id: "I007", name: "Cat Tembok Avian 25kg", quantity: 10, unitPrice: 350000, total: 3500000 },
      { id: "I008", name: "Jasa Tukang Cat", quantity: 1, unitPrice: 5000000, total: 5000000 },
      { id: "I009", name: "Material Perbaikan", quantity: 1, unitPrice: 2500000, total: 2500000 },
    ],
    totalAmount: 11000000,
    status: "closed",
    submittedBy: "dr. Aminah Sari",
    submittedDate: "2024-01-05",
    approvalLogs: [
      {
        id: "A004",
        approver: "dr. Hasan Basri",
        role: "Ketua Majelis Kesehatan",
        action: "approved",
        comment: "Renovasi sangat diperlukan",
        timestamp: "2024-01-06T11:00:00Z",
      },
      {
        id: "A005",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana dicairkan",
        timestamp: "2024-01-07T10:00:00Z",
      },
    ],
    attachments: ["proposal_renovasi.pdf"],
    lpjAttachments: ["nota_cat.jpg", "nota_tukang.jpg", "foto_hasil.jpg"],
    createdAt: "2024-01-05T08:00:00Z",
    updatedAt: "2024-01-20T16:00:00Z",
  },
  {
    id: "P004",
    title: "Pengadaan Buku Perpustakaan",
    majelis: "Majelis Pendidikan Dasar dan Menengah",
    picId: "U001",
    category: "Buku dan Literatur",
    description: "Pembelian buku-buku referensi untuk perpustakaan sekolah",
    items: [
      { id: "I010", name: "Buku Pelajaran SD", quantity: 50, unitPrice: 75000, total: 3750000 },
      { id: "I011", name: "Buku Pelajaran SMP", quantity: 40, unitPrice: 85000, total: 3400000 },
      { id: "I012", name: "Buku Referensi Islam", quantity: 30, unitPrice: 120000, total: 3600000 },
    ],
    totalAmount: 10750000,
    status: "ready_for_disbursement",
    submittedBy: "Ustadz Yusuf Ibrahim",
    submittedDate: "2024-01-18",
    approvalLogs: [
      {
        id: "A006",
        approver: "Prof. Dr. Hamzah Ali",
        role: "Ketua Majelis Pendidikan",
        action: "approved",
        comment: "Sangat mendukung literasi siswa",
        timestamp: "2024-01-19T13:00:00Z",
      },
      {
        id: "A006b",
        approver: "H. Abdul Malik",
        role: "Ketua PRM",
        action: "approved",
        comment: "Disetujui",
        timestamp: "2024-01-20T09:00:00Z",
      },
    ],
    attachments: ["daftar_buku.pdf"],
    createdAt: "2024-01-18T07:30:00Z",
    updatedAt: "2024-01-20T09:00:00Z",
  },
  {
    id: "P005",
    title: "Pengadaan Kursi Rapat",
    majelis: "Majelis Ekonomi",
    picId: "U004",
    category: "Furniture",
    description: "Pembelian kursi untuk ruang rapat majelis ekonomi",
    items: [
      { id: "I013", name: "Kursi Rapat Chitose", quantity: 20, unitPrice: 850000, total: 17000000 },
      { id: "I014", name: "Meja Rapat Oval", quantity: 1, unitPrice: 8500000, total: 8500000 },
    ],
    totalAmount: 25500000,
    status: "pending_prm",
    submittedBy: "Ir. Bambang Sutrisno",
    submittedDate: "2024-01-20",
    approvalLogs: [
      {
        id: "A007",
        approver: "Drs. Sukarno Hadi",
        role: "Ketua Majelis Ekonomi",
        action: "approved",
        comment: "Disetujui untuk meningkatkan fasilitas rapat",
        timestamp: "2024-01-21T09:30:00Z",
      },
    ],
    attachments: ["proposal_furniture.pdf", "katalog_kursi.pdf"],
    createdAt: "2024-01-20T08:00:00Z",
    updatedAt: "2024-01-21T09:30:00Z",
  },
  {
    id: "P006",
    title: "Pengadaan Alat Olahraga",
    majelis: "Majelis Pemuda",
    picId: "U005",
    category: "Peralatan Olahraga",
    description: "Pembelian peralatan olahraga untuk kegiatan kepemudaan",
    items: [
      { id: "I015", name: "Bola Futsal Mikasa", quantity: 10, unitPrice: 450000, total: 4500000 },
      { id: "I016", name: "Net Voli", quantity: 2, unitPrice: 750000, total: 1500000 },
      { id: "I017", name: "Matras Silat", quantity: 15, unitPrice: 350000, total: 5250000 },
    ],
    totalAmount: 11250000,
    status: "purchased",
    submittedBy: "Muhammad Rizki",
    submittedDate: "2024-01-08",
    approvalLogs: [
      {
        id: "A008",
        approver: "Ustadz Fahmi Ramadhan",
        role: "Ketua Majelis Pemuda",
        action: "approved",
        comment: "Mendukung kegiatan olahraga pemuda",
        timestamp: "2024-01-09T10:00:00Z",
      },
      {
        id: "A009",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana dicairkan",
        timestamp: "2024-01-10T11:00:00Z",
      },
    ],
    attachments: ["proposal_olahraga.pdf"],
    lpjAttachments: ["nota_bola.jpg", "nota_net.jpg"],
    createdAt: "2024-01-08T09:00:00Z",
    updatedAt: "2024-01-22T14:00:00Z",
  },
];
