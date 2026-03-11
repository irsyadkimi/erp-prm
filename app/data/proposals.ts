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
  /** Approval note — required on every approval action */
  comment: string;
  timestamp: string;
};

export type AttachmentType = "proposal" | "quotation" | "invoice" | "photo" | "lpj" | "other";

export type ProposalAttachment = {
  id: string;
  name: string;
  type: AttachmentType;
  /** Simulated file URL or filename */
  url: string;
  uploadedBy: string;
  uploadedAt: string;
  /** File size in KB */
  sizeKb: number;
};

export type ProposalComment = {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  /** Avatar initials */
  initials: string;
  message: string;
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
  /** All attachments (proposal docs, quotations, invoices, photos) */
  attachments: ProposalAttachment[];
  /** LPJ-specific attachments (expense report) */
  lpjAttachments?: string[];
  /** Discussion comments between approvers and PIC */
  comments: ProposalComment[];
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

export const ATTACHMENT_TYPE_LABELS: Record<AttachmentType, string> = {
  proposal: "Proposal",
  quotation: "Penawaran Harga",
  invoice: "Invoice",
  photo: "Foto",
  lpj: "LPJ",
  other: "Lainnya",
};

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
    attachments: [
      {
        id: "ATT001",
        name: "proposal_pendidikan.pdf",
        type: "proposal",
        url: "proposal_pendidikan.pdf",
        uploadedBy: "Ahmad Fauzi",
        uploadedAt: "2026-01-15T08:00:00Z",
        sizeKb: 245,
      },
      {
        id: "ATT002",
        name: "penawaran_laptop_dell.pdf",
        type: "quotation",
        url: "penawaran_laptop_dell.pdf",
        uploadedBy: "Ahmad Fauzi",
        uploadedAt: "2026-01-15T08:05:00Z",
        sizeKb: 128,
      },
    ],
    comments: [
      {
        id: "C001",
        userId: "U005",
        userName: "Prof. Dr. Hamzah Ali",
        userRole: "Ketua Majelis",
        initials: "HA",
        message: "Mohon lampirkan penawaran dari vendor kedua sebagai pembanding harga.",
        timestamp: "2026-01-15T14:00:00Z",
      },
      {
        id: "C002",
        userId: "U001",
        userName: "Ahmad Fauzi",
        userRole: "PIC Majelis",
        initials: "AF",
        message: "Siap Pak, kami akan segera melampirkan penawaran dari vendor lain.",
        timestamp: "2026-01-15T15:30:00Z",
      },
    ],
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
        comment: "Disetujui untuk mendukung kegiatan dakwah. Peralatan sangat dibutuhkan.",
        timestamp: "2026-01-11T10:00:00Z",
      },
      {
        id: "A002",
        approver: "H. Abdul Malik",
        role: "Ketua PRM",
        action: "approved",
        comment: "Disetujui sesuai anggaran. Pengadaan sangat relevan.",
        timestamp: "2026-01-12T14:30:00Z",
      },
      {
        id: "A003",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana telah dicairkan melalui transfer bank.",
        timestamp: "2026-01-13T09:15:00Z",
      },
    ],
    auditLogs: [
      { id: "AL003", action: "created", userId: "U002", userName: "Siti Nurhaliza", userRole: "PIC Majelis", timestamp: "2026-01-10T09:00:00Z" },
      { id: "AL004", action: "submitted", userId: "U002", userName: "Siti Nurhaliza", userRole: "PIC Majelis", timestamp: "2026-01-10T09:10:00Z" },
      { id: "AL005", action: "approved_ketua", userId: "U005", userName: "Dr. Muhammad Ridwan", userRole: "Ketua Majelis", timestamp: "2026-01-11T10:00:00Z", note: "Disetujui untuk mendukung kegiatan dakwah." },
      { id: "AL006", action: "approved_prm", userId: "U006", userName: "H. Abdul Malik", userRole: "Ketua PRM", timestamp: "2026-01-12T14:30:00Z", note: "Disetujui sesuai anggaran" },
      { id: "AL007", action: "funded", userId: "U007", userName: "Hj. Fatimah Zahra", userRole: "Sekretaris", timestamp: "2026-01-13T09:15:00Z", note: "Dana telah dicairkan" },
    ],
    attachments: [
      {
        id: "ATT003",
        name: "proposal_tabligh.pdf",
        type: "proposal",
        url: "proposal_tabligh.pdf",
        uploadedBy: "Siti Nurhaliza",
        uploadedAt: "2026-01-10T09:00:00Z",
        sizeKb: 310,
      },
      {
        id: "ATT004",
        name: "penawaran_sound_suara_prima.pdf",
        type: "quotation",
        url: "penawaran_sound_suara_prima.pdf",
        uploadedBy: "Siti Nurhaliza",
        uploadedAt: "2026-01-10T09:05:00Z",
        sizeKb: 95,
      },
      {
        id: "ATT005",
        name: "penawaran_sound_audio_jaya.pdf",
        type: "quotation",
        url: "penawaran_sound_audio_jaya.pdf",
        uploadedBy: "Siti Nurhaliza",
        uploadedAt: "2026-01-10T09:08:00Z",
        sizeKb: 102,
      },
    ],
    comments: [
      {
        id: "C003",
        userId: "U007",
        userName: "Hj. Fatimah Zahra",
        userRole: "Sekretaris",
        initials: "FZ",
        message: "Dana sudah ditransfer ke rekening CV. Suara Prima Audio. Mohon konfirmasi penerimaan.",
        timestamp: "2026-01-13T09:20:00Z",
      },
    ],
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
        comment: "Renovasi sangat diperlukan untuk kenyamanan pasien dan petugas.",
        timestamp: "2026-01-06T11:00:00Z",
      },
      {
        id: "A005",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana dicairkan. Pastikan LPJ dilengkapi dalam 14 hari.",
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
    attachments: [
      {
        id: "ATT006",
        name: "proposal_renovasi.pdf",
        type: "proposal",
        url: "proposal_renovasi.pdf",
        uploadedBy: "dr. Aminah Sari",
        uploadedAt: "2026-01-05T08:00:00Z",
        sizeKb: 187,
      },
      {
        id: "ATT007",
        name: "nota_cat_avian.jpg",
        type: "invoice",
        url: "nota_cat_avian.jpg",
        uploadedBy: "dr. Aminah Sari",
        uploadedAt: "2026-01-15T09:00:00Z",
        sizeKb: 542,
      },
      {
        id: "ATT008",
        name: "nota_jasa_tukang.jpg",
        type: "invoice",
        url: "nota_jasa_tukang.jpg",
        uploadedBy: "dr. Aminah Sari",
        uploadedAt: "2026-01-15T09:02:00Z",
        sizeKb: 488,
      },
      {
        id: "ATT009",
        name: "foto_hasil_renovasi.jpg",
        type: "photo",
        url: "foto_hasil_renovasi.jpg",
        uploadedBy: "dr. Aminah Sari",
        uploadedAt: "2026-01-15T09:05:00Z",
        sizeKb: 1240,
      },
    ],
    lpjAttachments: ["nota_cat.jpg", "nota_tukang.jpg", "foto_hasil.jpg"],
    comments: [],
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
        comment: "Sangat mendukung literasi siswa. Daftar buku sudah sesuai kurikulum.",
        timestamp: "2026-01-19T13:00:00Z",
      },
      {
        id: "A006b",
        approver: "H. Abdul Malik",
        role: "Ketua PRM",
        action: "approved",
        comment: "Disetujui. Segera cairkan.",
        timestamp: "2026-01-20T09:00:00Z",
      },
    ],
    auditLogs: [
      { id: "AL016", action: "created", userId: "U001", userName: "Ustadz Yusuf Ibrahim", userRole: "PIC Majelis", timestamp: "2026-01-18T07:30:00Z" },
      { id: "AL017", action: "submitted", userId: "U001", userName: "Ustadz Yusuf Ibrahim", userRole: "PIC Majelis", timestamp: "2026-01-18T08:00:00Z" },
      { id: "AL018", action: "approved_ketua", userId: "U005", userName: "Prof. Dr. Hamzah Ali", userRole: "Ketua Majelis", timestamp: "2026-01-19T13:00:00Z" },
      { id: "AL019", action: "approved_prm", userId: "U006", userName: "H. Abdul Malik", userRole: "Ketua PRM", timestamp: "2026-01-20T09:00:00Z" },
    ],
    attachments: [
      {
        id: "ATT010",
        name: "daftar_buku_perpustakaan.pdf",
        type: "proposal",
        url: "daftar_buku_perpustakaan.pdf",
        uploadedBy: "Ustadz Yusuf Ibrahim",
        uploadedAt: "2026-01-18T07:30:00Z",
        sizeKb: 420,
      },
      {
        id: "ATT011",
        name: "penawaran_bina_pustaka.pdf",
        type: "quotation",
        url: "penawaran_bina_pustaka.pdf",
        uploadedBy: "Ustadz Yusuf Ibrahim",
        uploadedAt: "2026-01-18T07:35:00Z",
        sizeKb: 210,
      },
    ],
    comments: [],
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
        comment: "Disetujui untuk meningkatkan fasilitas rapat. Harga sudah sesuai referensi pasar.",
        timestamp: "2026-01-21T09:30:00Z",
      },
    ],
    auditLogs: [
      { id: "AL020", action: "created", userId: "U004", userName: "Ir. Bambang Sutrisno", userRole: "PIC Majelis", timestamp: "2026-01-20T08:00:00Z" },
      { id: "AL021", action: "submitted", userId: "U004", userName: "Ir. Bambang Sutrisno", userRole: "PIC Majelis", timestamp: "2026-01-20T08:30:00Z" },
      { id: "AL022", action: "approved_ketua", userId: "U005", userName: "Drs. Sukarno Hadi", userRole: "Ketua Majelis", timestamp: "2026-01-21T09:30:00Z" },
    ],
    attachments: [
      {
        id: "ATT012",
        name: "proposal_furniture.pdf",
        type: "proposal",
        url: "proposal_furniture.pdf",
        uploadedBy: "Ir. Bambang Sutrisno",
        uploadedAt: "2026-01-20T08:00:00Z",
        sizeKb: 198,
      },
      {
        id: "ATT013",
        name: "katalog_kursi_berkah.pdf",
        type: "quotation",
        url: "katalog_kursi_berkah.pdf",
        uploadedBy: "Ir. Bambang Sutrisno",
        uploadedAt: "2026-01-20T08:05:00Z",
        sizeKb: 856,
      },
      {
        id: "ATT014",
        name: "penawaran_kursi_indo.pdf",
        type: "quotation",
        url: "penawaran_kursi_indo.pdf",
        uploadedBy: "Ir. Bambang Sutrisno",
        uploadedAt: "2026-01-20T08:10:00Z",
        sizeKb: 634,
      },
    ],
    comments: [
      {
        id: "C004",
        userId: "U006",
        userName: "H. Abdul Malik",
        userRole: "Ketua PRM",
        initials: "AM",
        message: "Apakah sudah ada perbandingan harga minimal 3 vendor?",
        timestamp: "2026-01-21T11:00:00Z",
      },
      {
        id: "C005",
        userId: "U004",
        userName: "Ir. Bambang Sutrisno",
        userRole: "PIC Majelis",
        initials: "BS",
        message: "Baru ada 2 vendor Pak, vendor ketiga masih mengirimkan penawaran.",
        timestamp: "2026-01-21T13:00:00Z",
      },
    ],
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
        comment: "Mendukung kegiatan olahraga pemuda. Harga wajar.",
        timestamp: "2026-01-09T10:00:00Z",
      },
      {
        id: "A009",
        approver: "Hj. Fatimah Zahra",
        role: "Sekretaris",
        action: "approved",
        comment: "Dana dicairkan. Pembelian dapat dilakukan.",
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
    attachments: [
      {
        id: "ATT015",
        name: "proposal_olahraga.pdf",
        type: "proposal",
        url: "proposal_olahraga.pdf",
        uploadedBy: "Muhammad Rizki",
        uploadedAt: "2026-01-08T09:00:00Z",
        sizeKb: 155,
      },
      {
        id: "ATT016",
        name: "nota_bola_futsal.jpg",
        type: "invoice",
        url: "nota_bola_futsal.jpg",
        uploadedBy: "Muhammad Rizki",
        uploadedAt: "2026-01-22T14:00:00Z",
        sizeKb: 398,
      },
      {
        id: "ATT017",
        name: "nota_matras.jpg",
        type: "invoice",
        url: "nota_matras.jpg",
        uploadedBy: "Muhammad Rizki",
        uploadedAt: "2026-01-22T14:02:00Z",
        sizeKb: 421,
      },
    ],
    comments: [],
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
    attachments: [
      {
        id: "ATT018",
        name: "draft_proposal_seragam.pdf",
        type: "proposal",
        url: "draft_proposal_seragam.pdf",
        uploadedBy: "Siti Nurhaliza",
        uploadedAt: "2026-02-01T09:00:00Z",
        sizeKb: 118,
      },
    ],
    comments: [
      {
        id: "C006",
        userId: "U005",
        userName: "Dr. Muhammad Ridwan",
        userRole: "Ketua Majelis",
        initials: "MR",
        message: "Harga kaus terlalu mahal, coba vendor lain. Lampirkan minimal 2 penawaran.",
        timestamp: "2026-02-02T10:35:00Z",
      },
    ],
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
    attachments: [
      {
        id: "ATT019",
        name: "proposal_renovasi_mushola.pdf",
        type: "proposal",
        url: "proposal_renovasi_mushola.pdf",
        uploadedBy: "Ahmad Fauzi",
        uploadedAt: "2026-01-25T08:00:00Z",
        sizeKb: 280,
      },
    ],
    comments: [
      {
        id: "C007",
        userId: "U006",
        userName: "H. Abdul Malik",
        userRole: "Ketua PRM",
        initials: "AM",
        message: "Anggaran renovasi tahun ini sudah habis dialokasikan. Silakan ajukan ulang pada periode Q3 2026.",
        timestamp: "2026-01-27T14:05:00Z",
      },
    ],
    createdAt: "2026-01-25T08:00:00Z",
    updatedAt: "2026-01-27T14:00:00Z",
  },
];
