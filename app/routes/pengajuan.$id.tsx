import React from "react";
import type { Route } from "./+types/pengajuan.$id";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  RotateCcw,
  Upload,
  FileText,
  Lock,
  Plus,
  Clock,
  AlertTriangle,
  Download,
  MessageSquare,
  Send,
  Image,
  File,
  FileCheck,
} from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { StatusBadge } from "~/components/status-badge";
import {
  mockProposals,
  TERMINAL_STATUSES,
  PIC_EDITABLE_STATUSES,
  validateInvoiceTotal,
  STATUS_LABELS,
  ATTACHMENT_TYPE_LABELS,
  type AttachmentType,
} from "~/data/proposals";
import { toast } from "~/hooks/use-toast";
import styles from "./pengajuan.$id.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Detail Pengajuan - Majelis-ERP" },
    { name: "description", content: "Detail dan persetujuan pengajuan dana" },
  ];
}

const AUDIT_ACTION_LABELS: Record<string, string> = {
  created: "Dibuat",
  submitted: "Diajukan",
  approved_ketua: "Disetujui Ketua",
  approved_prm: "Disetujui PRM",
  revision_requested: "Diminta Revisi",
  resubmitted: "Diajukan Ulang",
  funded: "Dana Dicairkan",
  purchased: "Pembelian Dilakukan",
  accounted: "LPJ Diunggah",
  closed: "Ditutup",
  rejected: "Ditolak",
};

const ATTACHMENT_ICONS: Record<AttachmentType, React.ElementType> = {
  proposal: FileText,
  quotation: FileCheck,
  invoice: FileCheck,
  photo: Image,
  lpj: FileText,
  other: File,
};

type ItemStatus = "approved" | "rejected";

export default function PengajuanDetail() {
  const { id } = useParams();
  const [comment, setComment] = React.useState("");
  const [itemStatuses, setItemStatuses] = React.useState<Record<string, ItemStatus>>({});
  const [invoiceAmount, setInvoiceAmount] = React.useState("");
  const [invoiceError, setInvoiceError] = React.useState<string | null>(null);
  const [newComment, setNewComment] = React.useState("");

  const proposal = mockProposals.find((p) => p.id === id);

  if (!proposal) {
    return (
      <AppLayout>
        <div className={styles.container}>
          <div className={styles.emptyTimeline}>Pengajuan tidak ditemukan</div>
        </div>
      </AppLayout>
    );
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatFileSize = (kb: number) => {
    if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
    return `${kb} KB`;
  };

  const isTerminal = TERMINAL_STATUSES.includes(proposal.status);
  const isPicEditable = PIC_EDITABLE_STATUSES.includes(proposal.status);
  const isLocked = !isPicEditable && !isTerminal;

  const toggleItemStatus = (itemId: string, status: ItemStatus) => {
    setItemStatuses((prev) => {
      if (prev[itemId] === status) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: status };
    });
  };

  const approvedItems = proposal.items.filter((item) => itemStatuses[item.id] !== "rejected");
  const rejectedItems = proposal.items.filter((item) => itemStatuses[item.id] === "rejected");
  const approvedTotal = approvedItems.reduce((sum, item) => sum + item.total, 0);
  const rejectedTotal = rejectedItems.reduce((sum, item) => sum + item.total, 0);

  const handleApprove = () => {
    if (!comment.trim()) {
      toast({
        title: "Catatan Diperlukan",
        description: "Mohon berikan catatan/alasan persetujuan (wajib diisi).",
        variant: "destructive",
      });
      return;
    }
    const partialCount = rejectedItems.length;
    toast({
      title: "Berhasil",
      description:
        partialCount > 0
          ? `Pengajuan disetujui sebagian. ${partialCount} item ditolak. Dana disetujui: ${formatCurrency(approvedTotal)}`
          : "Pengajuan telah disetujui sepenuhnya",
    });
  };

  const handleReject = () => {
    if (!comment.trim()) {
      toast({
        title: "Error",
        description: "Mohon berikan alasan penolakan",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Pengajuan Ditolak",
      description: "Pengajuan telah ditolak. Status final — tidak dapat diedit ulang.",
      variant: "destructive",
    });
  };

  const handleRevision = () => {
    if (!comment.trim()) {
      toast({
        title: "Error",
        description: "Mohon berikan catatan revisi",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Revisi Diminta",
      description: "Pengajuan dikembalikan ke PIC dalam status Draft untuk diperbaiki.",
    });
  };

  const handleExpenseReportUpload = () => {
    const amount = parseFloat(invoiceAmount.replace(/[^0-9]/g, ""));
    if (!invoiceAmount || isNaN(amount)) {
      toast({
        title: "Error",
        description: "Masukkan total invoice terlebih dahulu",
        variant: "destructive",
      });
      return;
    }
    const approved = proposal.approvedAmount ?? proposal.totalAmount;
    const error = validateInvoiceTotal(amount, approved);
    if (error) {
      setInvoiceError(error);
      toast({ title: "Invoice Ditolak", description: error, variant: "destructive" });
      return;
    }
    setInvoiceError(null);
    toast({
      title: "Berhasil",
      description: "Expense Report (LPJ) berhasil diunggah dan menunggu verifikasi",
    });
  };

  const handleSendComment = () => {
    if (!newComment.trim()) return;
    toast({
      title: "Komentar Dikirim",
      description: "Komentar Anda telah ditambahkan ke diskusi.",
    });
    setNewComment("");
  };

  const handleExportPDF = () => {
    toast({
      title: "Export PDF",
      description: `Surat Pengajuan ${proposal.requestNumber} sedang disiapkan...`,
    });
  };

  const handleExportExcel = () => {
    toast({
      title: "Export Excel",
      description: `Data ${proposal.requestNumber} diekspor ke file Excel.`,
    });
  };

  const showApprovalBox = ["pending_ketua", "pending_prm", "ready_for_disbursement"].includes(proposal.status);
  const showExpenseReportUpload = proposal.status === "funded";
  const hasRejectedItems = rejectedItems.length > 0;

  // Group attachments by type
  const proposalDocs = proposal.attachments.filter((a) => a.type === "proposal");
  const quotationDocs = proposal.attachments.filter((a) => a.type === "quotation");
  const invoiceDocs = proposal.attachments.filter((a) => ["invoice", "photo", "lpj"].includes(a.type));
  const otherDocs = proposal.attachments.filter((a) => a.type === "other");

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerTopRow}>
            <Link to="/pengajuan" className={styles.backLink}>
              <ArrowLeft />
              <span>Kembali ke Daftar Pengajuan</span>
            </Link>
            <div className={styles.exportActions}>
              <button className={styles.exportBtn} onClick={handleExportPDF}>
                <Download />
                <span>PDF</span>
              </button>
              <button className={styles.exportBtn} onClick={handleExportExcel}>
                <Download />
                <span>Excel</span>
              </button>
            </div>
          </div>

          <div className={styles.titleRow}>
            <div className={styles.titleBlock}>
              <div className={styles.requestNumber}>{proposal.requestNumber}</div>
              <h1 className={styles.title}>{proposal.title}</h1>
            </div>
            <StatusBadge status={proposal.status} />
          </div>

          <div className={styles.meta}>
            <span>Diajukan: {formatDate(proposal.submittedDate)}</span>
            <span>•</span>
            <span>Oleh: {proposal.submittedBy}</span>
            {isTerminal && (
              <>
                <span>•</span>
                <span className={styles.terminalBadge}>
                  <Lock style={{ width: "12px", height: "12px" }} />
                  Status Final
                </span>
              </>
            )}
            {isLocked && !isTerminal && (
              <>
                <span>•</span>
                <span className={styles.lockedBadge}>
                  <Lock style={{ width: "12px", height: "12px" }} />
                  Terkunci (sedang diproses)
                </span>
              </>
            )}
          </div>

          {/* Revision notice */}
          {proposal.status === "revision" && (
            <div className={styles.revisionBanner}>
              <RotateCcw className={styles.revisionIcon} />
              <div>
                <strong>Perlu Revisi</strong>
                <p>
                  Pengajuan ini dikembalikan untuk diperbaiki oleh PIC. Setelah diperbarui, PIC dapat submit ulang.
                  Alur: Revisi → Draft → Submit ulang → Menunggu Ketua.
                </p>
              </div>
            </div>
          )}

          {/* Rejected final notice */}
          {proposal.status === "rejected" && (
            <div className={styles.rejectedBanner}>
              <XCircle className={styles.rejectedIcon} />
              <div>
                <strong>Pengajuan Ditolak (Final)</strong>
                <p>
                  Pengajuan ini telah ditolak dan tidak dapat diubah. Jika diperlukan, silakan buat pengajuan baru.
                </p>
                <Link to="/pengajuan/baru" className={styles.newRequestLink}>
                  <Plus style={{ width: "14px", height: "14px" }} />
                  Buat Pengajuan Baru
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className={styles.contentGrid}>
          <div>
            {/* Proposal Info */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Informasi Pengajuan</h2>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Nomor Pengajuan</span>
                  <span className={styles.infoValue}>{proposal.requestNumber}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Majelis</span>
                  <span className={styles.infoValue}>{proposal.majelis}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Kategori</span>
                  <span className={styles.infoValue}>{proposal.category}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Total Diajukan</span>
                  <span className={styles.infoValue}>{formatCurrency(proposal.totalAmount)}</span>
                </div>
                {proposal.approvedAmount !== undefined && proposal.approvedAmount !== proposal.totalAmount && (
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Total Disetujui</span>
                    <span className={`${styles.infoValue} ${styles.approvedAmountValue}`}>
                      {formatCurrency(proposal.approvedAmount)}
                    </span>
                  </div>
                )}
                {proposal.invoiceTotal !== undefined && (
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Total Invoice (LPJ)</span>
                    <span className={styles.infoValue}>{formatCurrency(proposal.invoiceTotal)}</span>
                  </div>
                )}
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Deskripsi</span>
                  <p className={styles.description}>{proposal.description}</p>
                </div>
              </div>
            </div>

            {/* Items table */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Daftar Barang</h2>
              {showApprovalBox && (
                <p className={styles.itemSelectionNote}>
                  ✓ Centang hijau untuk menyetujui, ✗ centang merah untuk menolak item tertentu
                </p>
              )}
              <table className={styles.itemsTable}>
                <thead>
                  <tr>
                    <th>Nama Barang</th>
                    <th>Jumlah</th>
                    <th>Harga Satuan</th>
                    <th>Total</th>
                    {showApprovalBox && <th>Keputusan</th>}
                  </tr>
                </thead>
                <tbody>
                  {proposal.items.map((item) => {
                    const status = itemStatuses[item.id];
                    const isRejected = status === "rejected";
                    return (
                      <tr key={item.id} className={isRejected ? styles.rejectedRow : ""}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{formatCurrency(item.unitPrice)}</td>
                        <td>{formatCurrency(item.total)}</td>
                        {showApprovalBox && (
                          <td>
                            <div className={styles.itemActions}>
                              <button
                                className={`${styles.itemActionBtn} ${styles.itemApproveBtn} ${status === "approved" ? styles.active : ""}`}
                                onClick={() => toggleItemStatus(item.id, "approved")}
                                title="Setujui item ini"
                              >
                                <CheckCircle />
                              </button>
                              <button
                                className={`${styles.itemActionBtn} ${styles.itemRejectBtn} ${status === "rejected" ? styles.active : ""}`}
                                onClick={() => toggleItemStatus(item.id, "rejected")}
                                title="Tolak item ini"
                              >
                                <XCircle />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={showApprovalBox ? 4 : 3}>Total Keseluruhan</td>
                    <td className={styles.totalAmount}>{formatCurrency(proposal.totalAmount)}</td>
                    {showApprovalBox && <td />}
                  </tr>
                  {showApprovalBox && hasRejectedItems && (
                    <>
                      <tr className={styles.summaryRow}>
                        <td colSpan={4} className={styles.summaryLabel}>Dana Disetujui</td>
                        <td className={`${styles.totalAmount} ${styles.approvedTotal}`}>{formatCurrency(approvedTotal)}</td>
                        <td />
                      </tr>
                      <tr className={styles.summaryRow}>
                        <td colSpan={4} className={styles.summaryLabel}>Dana Ditolak</td>
                        <td className={`${styles.totalAmount} ${styles.rejectedTotal}`}>{formatCurrency(rejectedTotal)}</td>
                        <td />
                      </tr>
                    </>
                  )}
                </tfoot>
              </table>
            </div>

            {/* Attachment System */}
            {proposal.attachments.length > 0 && (
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Dokumen & Lampiran</h2>

                {proposalDocs.length > 0 && (
                  <div className={styles.attachmentGroup}>
                    <div className={styles.attachmentGroupLabel}>Dokumen Proposal</div>
                    <div className={styles.attachmentList}>
                      {proposalDocs.map((att) => {
                        const Icon = ATTACHMENT_ICONS[att.type];
                        return (
                          <div key={att.id} className={styles.attachmentItem}>
                            <Icon className={styles.attachmentIcon} />
                            <div className={styles.attachmentInfo}>
                              <div className={styles.attachmentName}>{att.name}</div>
                              <div className={styles.attachmentMeta}>
                                {formatFileSize(att.sizeKb)} · {att.uploadedBy} · {formatDate(att.uploadedAt)}
                              </div>
                            </div>
                            <button className={styles.downloadBtn} title="Unduh file">
                              <Download style={{ width: "14px", height: "14px" }} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {quotationDocs.length > 0 && (
                  <div className={styles.attachmentGroup}>
                    <div className={styles.attachmentGroupLabel}>Penawaran Harga (Quotation)</div>
                    <div className={styles.attachmentList}>
                      {quotationDocs.map((att) => {
                        const Icon = ATTACHMENT_ICONS[att.type];
                        return (
                          <div key={att.id} className={styles.attachmentItem}>
                            <Icon className={styles.attachmentIcon} />
                            <div className={styles.attachmentInfo}>
                              <div className={styles.attachmentName}>{att.name}</div>
                              <div className={styles.attachmentMeta}>
                                {formatFileSize(att.sizeKb)} · {att.uploadedBy} · {formatDate(att.uploadedAt)}
                              </div>
                            </div>
                            <button className={styles.downloadBtn} title="Unduh file">
                              <Download style={{ width: "14px", height: "14px" }} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {invoiceDocs.length > 0 && (
                  <div className={styles.attachmentGroup}>
                    <div className={styles.attachmentGroupLabel}>Invoice & Bukti Pembelian</div>
                    <div className={styles.attachmentList}>
                      {invoiceDocs.map((att) => {
                        const Icon = ATTACHMENT_ICONS[att.type];
                        return (
                          <div key={att.id} className={styles.attachmentItem}>
                            <Icon className={styles.attachmentIcon} />
                            <div className={styles.attachmentInfo}>
                              <div className={styles.attachmentName}>{att.name}</div>
                              <div className={styles.attachmentMeta}>
                                {ATTACHMENT_TYPE_LABELS[att.type]} · {formatFileSize(att.sizeKb)} · {att.uploadedBy}
                              </div>
                            </div>
                            <button className={styles.downloadBtn} title="Unduh file">
                              <Download style={{ width: "14px", height: "14px" }} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {otherDocs.length > 0 && (
                  <div className={styles.attachmentGroup}>
                    <div className={styles.attachmentGroupLabel}>Dokumen Lainnya</div>
                    <div className={styles.attachmentList}>
                      {otherDocs.map((att) => {
                        const Icon = ATTACHMENT_ICONS[att.type];
                        return (
                          <div key={att.id} className={styles.attachmentItem}>
                            <Icon className={styles.attachmentIcon} />
                            <div className={styles.attachmentInfo}>
                              <div className={styles.attachmentName}>{att.name}</div>
                              <div className={styles.attachmentMeta}>
                                {formatFileSize(att.sizeKb)} · {att.uploadedBy}
                              </div>
                            </div>
                            <button className={styles.downloadBtn} title="Unduh file">
                              <Download style={{ width: "14px", height: "14px" }} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Upload additional attachment */}
                <div className={styles.uploadNewAttachment}>
                  <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xlsx" id="add-attachment" style={{ display: "none" }} />
                  <label htmlFor="add-attachment" className={styles.uploadNewBtn}>
                    <Upload style={{ width: "14px", height: "14px" }} />
                    Tambah Lampiran
                  </label>
                </div>
              </div>
            )}

            {/* LPJ Upload */}
            {showExpenseReportUpload && (
              <div className={styles.lpjUpload}>
                <h2 className={styles.lpjTitle}>Upload Expense Report (LPJ)</h2>
                <p className={styles.lpjDescription}>
                  Unggah bukti nota/invoice belanja. Total invoice harus ≤ dana yang disetujui (
                  {formatCurrency(proposal.approvedAmount ?? proposal.totalAmount)}).
                </p>

                <div className={styles.invoiceRow}>
                  <label className={styles.invoiceLabel}>Total Invoice (Rp)</label>
                  <input
                    type="number"
                    className={`${styles.invoiceInput} ${invoiceError ? styles.invoiceInputError : ""}`}
                    placeholder="Masukkan total invoice"
                    value={invoiceAmount}
                    onChange={(e) => {
                      setInvoiceAmount(e.target.value);
                      setInvoiceError(null);
                    }}
                    min="0"
                  />
                  {invoiceError && (
                    <div className={styles.invoiceErrorMsg}>
                      <AlertTriangle style={{ width: "14px", height: "14px" }} />
                      {invoiceError}
                    </div>
                  )}
                </div>

                <div className={styles.fileUploadArea}>
                  <input type="file" accept="image/*,.pdf" multiple style={{ display: "none" }} id="lpj-upload" />
                  <label htmlFor="lpj-upload">
                    <Upload style={{ width: "32px", height: "32px", margin: "0 auto var(--space-3)" }} />
                    <p>Klik untuk upload atau drag &amp; drop file</p>
                    <p style={{ fontSize: "var(--font-size-0)", color: "var(--color-neutral-11)" }}>
                      Format: JPG, PNG, PDF (Max 5MB per file)
                    </p>
                  </label>
                </div>
                <button className={styles.uploadButton} onClick={handleExpenseReportUpload}>
                  Submit Expense Report
                </button>
              </div>
            )}

            {/* Comment System */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>
                <span className={styles.sectionTitleWithIcon}>
                  <MessageSquare style={{ width: "18px", height: "18px" }} />
                  Diskusi ({proposal.comments.length})
                </span>
              </h2>

              {proposal.comments.length > 0 ? (
                <div className={styles.commentList}>
                  {proposal.comments.map((c) => (
                    <div key={c.id} className={styles.commentItem}>
                      <div className={styles.commentAvatar}>{c.initials}</div>
                      <div className={styles.commentBody}>
                        <div className={styles.commentHeader}>
                          <span className={styles.commentAuthor}>{c.userName}</span>
                          <span className={styles.commentRole}>{c.userRole}</span>
                          <span className={styles.commentDate}>{formatDate(c.timestamp)}</span>
                        </div>
                        <div className={styles.commentMessage}>{c.message}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyComments}>Belum ada diskusi untuk pengajuan ini.</div>
              )}

              <div className={styles.commentForm}>
                <textarea
                  className={styles.commentInput}
                  placeholder="Tulis komentar atau pertanyaan..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                />
                <button
                  className={styles.sendCommentBtn}
                  onClick={handleSendComment}
                  disabled={!newComment.trim()}
                >
                  <Send style={{ width: "14px", height: "14px" }} />
                  Kirim
                </button>
              </div>
            </div>
          </div>

          <div>
            {/* Approval action box */}
            {showApprovalBox && (
              <div className={styles.approvalBox}>
                <h2 className={styles.approvalTitle}>Tindakan Persetujuan</h2>

                {hasRejectedItems && (
                  <div className={styles.partialNote}>
                    <span className={styles.partialNoteIcon}>⚠</span>
                    <span>
                      {rejectedItems.length} item akan ditolak. Dana yang disetujui:{" "}
                      <strong>{formatCurrency(approvedTotal)}</strong>
                    </span>
                  </div>
                )}

                <div className={styles.commentBox}>
                  <label className={styles.commentLabel}>
                    Catatan / Alasan <span className={styles.requiredMark}>*</span>
                  </label>
                  <textarea
                    className={styles.commentTextarea}
                    placeholder="Wajib diisi: berikan catatan persetujuan, alasan revisi, atau alasan penolakan..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <p className={styles.approvalNoteHint}>
                    Catatan ini akan tersimpan di riwayat persetujuan dan audit log.
                  </p>
                </div>

                <div className={styles.approvalActions}>
                  <button
                    className={`${styles.approvalButton} ${styles.approveButton}`}
                    onClick={handleApprove}
                  >
                    <CheckCircle />
                    <span>{hasRejectedItems ? "Setujui Sebagian" : "Setujui"}</span>
                  </button>
                  <button
                    className={`${styles.approvalButton} ${styles.revisionButton}`}
                    onClick={handleRevision}
                  >
                    <RotateCcw />
                    <span>Revisi</span>
                  </button>
                  <button
                    className={`${styles.approvalButton} ${styles.rejectButton}`}
                    onClick={handleReject}
                  >
                    <XCircle />
                    <span>Tolak</span>
                  </button>
                </div>
                <p className={styles.revisionNote}>
                  * Tolak = final. Revisi = dikembalikan ke PIC sebagai Draft.
                </p>
              </div>
            )}

            {/* Approval history */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Riwayat Persetujuan</h2>
              {proposal.approvalLogs.length > 0 ? (
                <div className={styles.timeline}>
                  {proposal.approvalLogs.map((log) => (
                    <div key={log.id} className={styles.timelineItem}>
                      <div
                        className={`${styles.timelineDot} ${
                          log.action === "rejected"
                            ? styles.timelineDotRejected
                            : log.action === "revision"
                              ? styles.timelineDotRevision
                              : styles.timelineDotApproved
                        }`}
                      >
                        {log.action === "rejected" ? (
                          <XCircle />
                        ) : log.action === "revision" ? (
                          <RotateCcw />
                        ) : (
                          <CheckCircle />
                        )}
                      </div>
                      <div className={styles.timelineContent}>
                        <div className={styles.timelineHeader}>
                          <span className={styles.timelineRole}>{log.role}</span>
                          <span className={styles.timelineDate}>{formatDate(log.timestamp)}</span>
                        </div>
                        <div className={styles.timelineName}>{log.approver}</div>
                        {log.comment && (
                          <div className={`${styles.timelineComment} ${
                            log.action === "rejected"
                              ? styles.timelineCommentRejected
                              : log.action === "revision"
                                ? styles.timelineCommentRevision
                                : ""
                          }`}>
                            {log.comment}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyTimeline}>Belum ada riwayat persetujuan</div>
              )}
            </div>

            {/* Audit Log */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Audit Log</h2>
              <div className={styles.auditLog}>
                {proposal.auditLogs.map((log) => (
                  <div key={log.id} className={styles.auditItem}>
                    <div className={styles.auditDot}>
                      <Clock style={{ width: "10px", height: "10px" }} />
                    </div>
                    <div className={styles.auditContent}>
                      <div className={styles.auditAction}>
                        {AUDIT_ACTION_LABELS[log.action] ?? log.action}
                      </div>
                      <div className={styles.auditMeta}>
                        {log.userName} · {log.userRole}
                      </div>
                      <div className={styles.auditTime}>{formatDate(log.timestamp)}</div>
                      {log.note && <div className={styles.auditNote}>{log.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
