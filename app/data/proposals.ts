export type ProposalStatus =
  | "draft"
  | "submitted"
  | "pending_ketua"
  | "revision"
  | "pending_prm"
  | "ready_for_disbursement"
  | "funded"
  | "purchased"
  | "accounted"
  | "closed"
  | "rejected";

export type ProposalItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type AuditAction =
  | "created"
  | "submitted"
  | "approved_ketua"
  | "approved_prm"
  | "revision_requested"
  | "resubmitted"
  | "funded"
  | "purchased"
  | "accounted"
  | "closed"
  | "rejected";

export type AuditLog = {
  id: string;
  action: AuditAction;
  userId: string;
  userName: string;
  userRole: string;
  timestamp: string;
  /** Optional free-text note (e.g. rejection reason, revision notes) */
  note?: string;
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
  /** Human-readable request number: REQ-YYYY-XXXX */
  requestNumber: string;
  id: string;
  title: string;
  majelis: string;
  picId: string;
  category: string;
  description: string;
  items: ProposalItem[];
  totalAmount: number;
  /** Approved amount — set when a ketua/prm approves (may differ if items were partially rejected) */
  approvedAmount?: number;
  /** Invoice total submitted by PIC after funded — validated against approvedAmount */
  invoiceTotal?: number;
  status: ProposalStatus;
  submittedBy: string;
  submittedDate: string;
  approvalLogs: ApprovalLog[];
  /** Full audit trail — every state change */
  auditLogs: AuditLog[];
  attachments?: string[];
  lpjAttachments?: string[];
  createdAt: string;
  updatedAt: string;
};

export const STATUS_LABELS: Record<ProposalStatus, string> = {
  draft: "Draft",
  submitted: "Diajukan",
  pending_ketua: "Menunggu Ketua",
  revision: "Perlu Revisi",
  pending_prm: "Menunggu PRM",
  ready_for_disbursement: "Siap Dicairkan",
  funded: "Dana Dicairkan",
  purchased: "Sudah Dibeli",
  accounted: "Sudah Dipertanggungjawabkan",
  closed: "Selesai",
  rejected: "Ditolak",
};

/** Statuses that are terminal — no further edits allowed */
export const TERMINAL_STATUSES: ProposalStatus[] = ["rejected", "closed"];

/** Statuses that are editable by PIC */
export const PIC_EDITABLE_STATUSES: ProposalStatus[] = ["draft", "revision"];

/**
 * Validates invoice total against approved amount.
 * Returns an error string if invalid, or null if OK.
 */
export function validateInvoiceTotal(
  invoiceTotal: number,
  approvedAmount: number,
): string | null {
  if (invoiceTotal > approvedAmount) {
    return `Total invoice (${invoiceTotal.toLocaleString("id-ID")}) melebihi dana yang disetujui (${approvedAmount.toLocaleString("id-ID")}). Pengajuan tidak dapat diproses.`;
  }
  return null;
}

/** Generate a request number in format REQ-YYYY-XXXX */
export function generateRequestNumber(year: number, sequence: number): string {
  return `REQ-${year}-${String(sequence).padStart(4, "0")}`;
}

export const mockProposals: Proposal[] = [
  {
    requestNumber: "REQ-2026-0001",
    id: "P001",
    title: "Pengadaan Peralatan Kantor Majelis Pendidikan",
    majelis: "Majelis Pendidikan Dasar dan Menengah",
    picId: "U001",
    category: "Peralatan Kantor",
    description:
      "Pengadaan komputer, printer, dan alat tulis untuk mendukung kegiatan administrasi majelis pendidikan",
    items: [
      { id: "I001", name: "Laptop Dell Inspiron 15", quantity: 2, unitPrice: 8500000, total: 17000000 },
      { id: "I002", name: "Printer HP LaserJet", quantity: 1, unitPrice: 3500000, total: 3500000 },
      { id: "I003", name: "Paket Alat Tulis Kantor", quantity: 5, unitPrice: 500000, total: 2500000 },
    ],
    totalAmount: 23000000,
    approvedAmount: 23000000,
    status: "pending_ketua",
    submittedBy: "Ahmad Fauzi",
    submittedDate: "2026-01-15",
    approvalLogs: [],
    auditLogs: [
      {
        id: "AL001",
        action: "created",
        userId: "U001",
        userName: "Ahmad Fauzi",
        userRole: "PIC Majelis",
        timestamp: "2026-01-15T08:00:00Z",
      },
      {
        id: "AL002",
        action: "submitted",
        userId: "U001",
        userName: "Ahmad Fauzi",
        userRole: "PIC Majelis",
        timestamp: "2026-01-15T08:30:00Z",
      },
    ],
    attachments: ["proposal_pendidikan.pdf"],
    createdAt: "2026-01-15T08:00:00Z",
    updatedAt: "2026-01-15T08:30:00Z",
  },
  {
    requestNumber: "REQ-2026-0002",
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
    approvedAmount: 19000000,
    status: "funded",
    submittedBy: "Siti Nurhaliza",
    submittedDate: "2026-01-10",
    approvalLogs: [
      {
        id: "A001",
        approver: "Dr. Muhammad Ridwan",
        role: "Ketua Majelis Tabligh",
        action: "approved",
        comment: "Disetujui untuk mendukung kegiatan dakwah",
        timestamp: "2026-01-11T10:00:00Z",
      },
      {
        id: "A002",
        approver: "H. Abdul Malik",
        role: "Ketua PRM",
        action: "approved",
        comment: "Disetujui sesuai anggaran",
        timestamp: "2026-01-12T14:30:00Z",
      },
      {
        id: "A003",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana telah dicairkan",
        timestamp: "2026-01-13T09:15:00Z",
      },
    ],
    auditLogs: [
      { id: "AL003", action: "created", userId: "U002", userName: "Siti Nurhaliza", userRole: "PIC Majelis", timestamp: "2026-01-10T09:00:00Z" },
      { id: "AL004", action: "submitted", userId: "U002", userName: "Siti Nurhaliza", userRole: "PIC Majelis", timestamp: "2026-01-10T09:10:00Z" },
      { id: "AL005", action: "approved_ketua", userId: "U005", userName: "Dr. Muhammad Ridwan", userRole: "Ketua Majelis", timestamp: "2026-01-11T10:00:00Z", note: "Disetujui untuk mendukung kegiatan dakwah" },
      { id: "AL006", action: "approved_prm", userId: "U006", userName: "H. Abdul Malik", userRole: "Ketua PRM", timestamp: "2026-01-12T14:30:00Z", note: "Disetujui sesuai anggaran" },
      { id: "AL007", action: "funded", userId: "U007", userName: "Hj. Fatimah Zahra", userRole: "Sekretaris", timestamp: "2026-01-13T09:15:00Z", note: "Dana telah dicairkan" },
    ],
    attachments: ["proposal_tabligh.pdf", "penawaran_sound.pdf"],
    createdAt: "2026-01-10T09:00:00Z",
    updatedAt: "2026-01-13T09:15:00Z",
  },
  {
    requestNumber: "REQ-2026-0003",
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
    approvedAmount: 11000000,
    invoiceTotal: 10800000,
    status: "closed",
    submittedBy: "dr. Aminah Sari",
    submittedDate: "2026-01-05",
    approvalLogs: [
      {
        id: "A004",
        approver: "dr. Hasan Basri",
        role: "Ketua Majelis Kesehatan",
        action: "approved",
        comment: "Renovasi sangat diperlukan",
        timestamp: "2026-01-06T11:00:00Z",
      },
      {
        id: "A005",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana dicairkan",
        timestamp: "2026-01-07T10:00:00Z",
      },
    ],
    auditLogs: [
      { id: "AL008", action: "created", userId: "U003", userName: "dr. Aminah Sari", userRole: "PIC Majelis", timestamp: "2026-01-05T08:00:00Z" },
      { id: "AL009", action: "submitted", userId: "U003", userName: "dr. Aminah Sari", userRole: "PIC Majelis", timestamp: "2026-01-05T08:15:00Z" },
      { id: "AL010", action: "approved_ketua", userId: "U005", userName: "dr. Hasan Basri", userRole: "Ketua Majelis", timestamp: "2026-01-06T11:00:00Z" },
      { id: "AL011", action: "approved_prm", userId: "U006", userName: "H. Abdul Malik", userRole: "Ketua PRM", timestamp: "2026-01-06T15:00:00Z" },
      { id: "AL012", action: "funded", userId: "U007", userName: "Hj. Fatimah Zahra", userRole: "Sekretaris", timestamp: "2026-01-07T10:00:00Z" },
      { id: "AL013", action: "purchased", userId: "U003", userName: "dr. Aminah Sari", userRole: "PIC Majelis", timestamp: "2026-01-10T14:00:00Z" },
      { id: "AL014", action: "accounted", userId: "U003", userName: "dr. Aminah Sari", userRole: "PIC Majelis", timestamp: "2026-01-15T09:00:00Z", note: "LPJ diunggah" },
      { id: "AL015", action: "closed", userId: "U007", userName: "Hj. Fatimah Zahra", userRole: "Sekretaris", timestamp: "2026-01-20T16:00:00Z", note: "Diverifikasi dan ditutup" },
    ],
    attachments: ["proposal_renovasi.pdf"],
    lpjAttachments: ["nota_cat.jpg", "nota_tukang.jpg", "foto_hasil.jpg"],
    createdAt: "2026-01-05T08:00:00Z",
    updatedAt: "2026-01-20T16:00:00Z",
  },
  {
    requestNumber: "REQ-2026-0004",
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
    approvedAmount: 10750000,
    status: "ready_for_disbursement",
    submittedBy: "Ustadz Yusuf Ibrahim",
    submittedDate: "2026-01-18",
    approvalLogs: [
      {
        id: "A006",
        approver: "Prof. Dr. Hamzah Ali",
        role: "Ketua Majelis Pendidikan",
        action: "approved",
        comment: "Sangat mendukung literasi siswa",
        timestamp: "2026-01-19T13:00:00Z",
      },
      {
        id: "A006b",
        approver: "H. Abdul Malik",
        role: "Ketua PRM",
        action: "approved",
        comment: "Disetujui",
        timestamp: "2026-01-20T09:00:00Z",
      },
    ],
    auditLogs: [
      { id: "AL016", action: "created", userId: "U001", userName: "Ustadz Yusuf Ibrahim", userRole: "PIC Majelis", timestamp: "2026-01-18T07:30:00Z" },
      { id: "AL017", action: "submitted", userId: "U001", userName: "Ustadz Yusuf Ibrahim", userRole: "PIC Majelis", timestamp: "2026-01-18T08:00:00Z" },
      { id: "AL018", action: "approved_ketua", userId: "U005", userName: "Prof. Dr. Hamzah Ali", userRole: "Ketua Majelis", timestamp: "2026-01-19T13:00:00Z" },
      { id: "AL019", action: "approved_prm", userId: "U006", userName: "H. Abdul Malik", userRole: "Ketua PRM", timestamp: "2026-01-20T09:00:00Z" },
    ],
    attachments: ["daftar_buku.pdf"],
    createdAt: "2026-01-18T07:30:00Z",
    updatedAt: "2026-01-20T09:00:00Z",
  },
  {
    requestNumber: "REQ-2026-0005",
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
    approvedAmount: 25500000,
    status: "pending_prm",
    submittedBy: "Ir. Bambang Sutrisno",
    submittedDate: "2026-01-20",
    approvalLogs: [
      {
        id: "A007",
        approver: "Drs. Sukarno Hadi",
        role: "Ketua Majelis Ekonomi",
        action: "approved",
        comment: "Disetujui untuk meningkatkan fasilitas rapat",
        timestamp: "2026-01-21T09:30:00Z",
      },
    ],
    auditLogs: [
      { id: "AL020", action: "created", userId: "U004", userName: "Ir. Bambang Sutrisno", userRole: "PIC Majelis", timestamp: "2026-01-20T08:00:00Z" },
      { id: "AL021", action: "submitted", userId: "U004", userName: "Ir. Bambang Sutrisno", userRole: "PIC Majelis", timestamp: "2026-01-20T08:30:00Z" },
      { id: "AL022", action: "approved_ketua", userId: "U005", userName: "Drs. Sukarno Hadi", userRole: "Ketua Majelis", timestamp: "2026-01-21T09:30:00Z" },
    ],
    attachments: ["proposal_furniture.pdf", "katalog_kursi.pdf"],
    createdAt: "2026-01-20T08:00:00Z",
    updatedAt: "2026-01-21T09:30:00Z",
  },
  {
    requestNumber: "REQ-2026-0006",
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
    approvedAmount: 11250000,
    status: "purchased",
    submittedBy: "Muhammad Rizki",
    submittedDate: "2026-01-08",
    approvalLogs: [
      {
        id: "A008",
        approver: "Ustadz Fahmi Ramadhan",
        role: "Ketua Majelis Pemuda",
        action: "approved",
        comment: "Mendukung kegiatan olahraga pemuda",
        timestamp: "2026-01-09T10:00:00Z",
      },
      {
        id: "A009",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana dicairkan",
        timestamp: "2026-01-10T11:00:00Z",
      },
    ],
    auditLogs: [
      { id: "AL023", action: "created", userId: "U005", userName: "Muhammad Rizki", userRole: "PIC Majelis", timestamp: "2026-01-08T09:00:00Z" },
      { id: "AL024", action: "submitted", userId: "U005", userName: "Muhammad Rizki", userRole: "PIC Majelis", timestamp: "2026-01-08T09:15:00Z" },
      { id: "AL025", action: "approved_ketua", userId: "U005", userName: "Ustadz Fahmi Ramadhan", userRole: "Ketua Majelis", timestamp: "2026-01-09T10:00:00Z" },
      { id: "AL026", action: "approved_prm", userId: "U006", userName: "H. Abdul Malik", userRole: "Ketua PRM", timestamp: "2026-01-09T14:00:00Z" },
      { id: "AL027", action: "funded", userId: "U007", userName: "Hj. Fatimah Zahra", userRole: "Sekretaris", timestamp: "2026-01-10T11:00:00Z" },
      { id: "AL028", action: "purchased", userId: "U005", userName: "Muhammad Rizki", userRole: "PIC Majelis", timestamp: "2026-01-22T14:00:00Z" },
    ],
    attachments: ["proposal_olahraga.pdf"],
    lpjAttachments: ["nota_bola.jpg", "nota_net.jpg"],
    createdAt: "2026-01-08T09:00:00Z",
    updatedAt: "2026-01-22T14:00:00Z",
  },
  {
    requestNumber: "REQ-2026-0007",
    id: "P007",
    title: "Pengadaan Seragam Panitia Tabligh Akbar",
    majelis: "Majelis Tabligh",
    picId: "U002",
    category: "Perlengkapan Dakwah",
    description: "Pembelian seragam untuk panitia acara tabligh akbar tahunan",
    items: [
      { id: "I018", name: "Kaus Panitia Tabligh", quantity: 50, unitPrice: 85000, total: 4250000 },
      { id: "I019", name: "ID Card + Tali", quantity: 50, unitPrice: 25000, total: 1250000 },
    ],
    totalAmount: 5500000,
    status: "revision",
    submittedBy: "Siti Nurhaliza",
    submittedDate: "2026-02-01",
    approvalLogs: [
      {
        id: "A010",
        approver: "Dr. Muhammad Ridwan",
        role: "Ketua Majelis Tabligh",
        action: "revision",
        comment: "Mohon lampirkan penawaran harga dari minimal 2 vendor. Harga kaus perlu dikonfirmasi ulang.",
        timestamp: "2026-02-02T10:30:00Z",
      },
    ],
    auditLogs: [
      { id: "AL029", action: "created", userId: "U002", userName: "Siti Nurhaliza", userRole: "PIC Majelis", timestamp: "2026-02-01T09:00:00Z" },
      { id: "AL030", action: "submitted", userId: "U002", userName: "Siti Nurhaliza", userRole: "PIC Majelis", timestamp: "2026-02-01T09:30:00Z" },
      {
        id: "AL031",
        action: "revision_requested",
        userId: "U005",
        userName: "Dr. Muhammad Ridwan",
        userRole: "Ketua Majelis",
        timestamp: "2026-02-02T10:30:00Z",
        note: "Mohon lampirkan penawaran harga dari minimal 2 vendor.",
      },
    ],
    attachments: ["draft_proposal_seragam.pdf"],
    createdAt: "2026-02-01T09:00:00Z",
    updatedAt: "2026-02-02T10:30:00Z",
  },
  {
    requestNumber: "REQ-2026-0008",
    id: "P008",
    title: "Renovasi Mushola Majelis Sosial",
    majelis: "Majelis Sosial",
    picId: "U001",
    category: "Renovasi",
    description: "Perbaikan atap dan pengecatan eksterior mushola",
    items: [
      { id: "I020", name: "Genteng Keramik", quantity: 200, unitPrice: 35000, total: 7000000 },
      { id: "I021", name: "Jasa Tukang Atap", quantity: 1, unitPrice: 8000000, total: 8000000 },
      { id: "I022", name: "Cat Eksterior Dulux", quantity: 20, unitPrice: 250000, total: 5000000 },
    ],
    totalAmount: 20000000,
    status: "rejected",
    submittedBy: "Ahmad Fauzi",
    submittedDate: "2026-01-25",
    approvalLogs: [
      {
        id: "A011",
        approver: "H. Abdul Malik",
        role: "Ketua PRM",
        action: "rejected",
        comment: "Anggaran renovasi tahun ini sudah dialokasikan ke proyek lain. Ajukan kembali di periode anggaran berikutnya.",
        timestamp: "2026-01-27T14:00:00Z",
      },
    ],
    auditLogs: [
      { id: "AL032", action: "created", userId: "U001", userName: "Ahmad Fauzi", userRole: "PIC Majelis", timestamp: "2026-01-25T08:00:00Z" },
      { id: "AL033", action: "submitted", userId: "U001", userName: "Ahmad Fauzi", userRole: "PIC Majelis", timestamp: "2026-01-25T08:30:00Z" },
      { id: "AL034", action: "approved_ketua", userId: "U005", userName: "Kepala Sosial", userRole: "Ketua Majelis", timestamp: "2026-01-26T10:00:00Z" },
      {
        id: "AL035",
        action: "rejected",
        userId: "U006",
        userName: "H. Abdul Malik",
        userRole: "Ketua PRM",
        timestamp: "2026-01-27T14:00:00Z",
        note: "Anggaran renovasi tahun ini sudah dialokasikan ke proyek lain.",
      },
    ],
    attachments: ["proposal_renovasi_mushola.pdf"],
    createdAt: "2026-01-25T08:00:00Z",
    updatedAt: "2026-01-27T14:00:00Z",
  },
];
