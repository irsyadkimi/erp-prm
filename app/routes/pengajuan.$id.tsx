import React from "react";
import type { Route } from "./+types/pengajuan.$id";
import { Link, useParams } from "react-router";
import { ArrowLeft, CheckCircle, XCircle, RotateCcw, Upload, FileText } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { StatusBadge } from "~/components/status-badge";
import { mockProposals } from "~/data/proposals";
import { toast } from "~/hooks/use-toast";
import styles from "./pengajuan.$id.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Detail Pengajuan - Majelis-ERP" },
    {
      name: "description",
      content: "Detail dan persetujuan pengajuan dana",
    },
  ];
}

export default function PengajuanDetail() {
  const { id } = useParams();
  const [comment, setComment] = React.useState("");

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleApprove = () => {
    toast({
      title: "Berhasil",
      description: "Pengajuan telah disetujui",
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
      description: "Pengajuan telah ditolak dengan catatan",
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
      description: "Pengajuan dikembalikan untuk revisi",
    });
  };

  const handleLPJUpload = () => {
    toast({
      title: "Berhasil",
      description: "LPJ berhasil diunggah dan menunggu verifikasi",
    });
  };

  const showApprovalBox = ["pending_ketua", "pending_prm", "pending_sekretaris"].includes(proposal.status);
  const showLPJUpload = proposal.status === "cair";

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <Link to="/pengajuan" className={styles.backLink}>
            <ArrowLeft />
            <span>Kembali ke Daftar Pengajuan</span>
          </Link>

          <div className={styles.titleRow}>
            <h1 className={styles.title}>{proposal.title}</h1>
            <StatusBadge status={proposal.status} />
          </div>

          <div className={styles.meta}>
            <span>ID: {proposal.id}</span>
            <span>•</span>
            <span>Diajukan: {formatDate(proposal.submittedDate)}</span>
            <span>•</span>
            <span>Oleh: {proposal.submittedBy}</span>
          </div>
        </div>

        <div className={styles.contentGrid}>
          <div>
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Informasi Pengajuan</h2>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Majelis</span>
                  <span className={styles.infoValue}>{proposal.majelis}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Kategori</span>
                  <span className={styles.infoValue}>{proposal.category}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Total Anggaran</span>
                  <span className={styles.infoValue}>{formatCurrency(proposal.totalAmount)}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Deskripsi</span>
                  <p className={styles.description}>{proposal.description}</p>
                </div>
              </div>
            </div>

            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Daftar Barang</h2>
              <table className={styles.itemsTable}>
                <thead>
                  <tr>
                    <th>Nama Barang</th>
                    <th>Jumlah</th>
                    <th>Harga Satuan</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {proposal.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td>{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3}>Total Keseluruhan</td>
                    <td className={styles.totalAmount}>{formatCurrency(proposal.totalAmount)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {proposal.attachments && proposal.attachments.length > 0 && (
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Dokumen Pendukung</h2>
                <div className={styles.attachmentList}>
                  {proposal.attachments.map((file, index) => (
                    <div key={index} className={styles.attachmentItem}>
                      <FileText />
                      <span>{file}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showLPJUpload && (
              <div className={styles.lpjUpload}>
                <h2 className={styles.lpjTitle}>Upload Laporan Pertanggungjawaban (LPJ)</h2>
                <p className={styles.lpjDescription}>
                  Unggah bukti nota/invoice belanja untuk verifikasi penggunaan dana
                </p>
                <div className={styles.fileUploadArea}>
                  <input type="file" accept="image/*,.pdf" multiple style={{ display: "none" }} id="lpj-upload" />
                  <label htmlFor="lpj-upload">
                    <Upload style={{ width: "32px", height: "32px", margin: "0 auto var(--space-3)" }} />
                    <p>Klik untuk upload atau drag & drop file</p>
                    <p style={{ fontSize: "var(--font-size-0)", color: "var(--color-neutral-11)" }}>
                      Format: JPG, PNG, PDF (Max 5MB per file)
                    </p>
                  </label>
                </div>
                <button className={styles.uploadButton} onClick={handleLPJUpload}>
                  Submit LPJ
                </button>
              </div>
            )}
          </div>

          <div>
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Riwayat Persetujuan</h2>
              {proposal.approvalLogs.length > 0 ? (
                <div className={styles.timeline}>
                  {proposal.approvalLogs.map((log) => (
                    <div key={log.id} className={styles.timelineItem}>
                      <div className={styles.timelineDot}>
                        <CheckCircle />
                      </div>
                      <div className={styles.timelineContent}>
                        <div className={styles.timelineHeader}>
                          <span className={styles.timelineRole}>{log.role}</span>
                          <span className={styles.timelineDate}>{formatDate(log.timestamp)}</span>
                        </div>
                        <div className={styles.timelineName}>{log.approver}</div>
                        {log.comment && <div className={styles.timelineComment}>{log.comment}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyTimeline}>Belum ada riwayat persetujuan</div>
              )}
            </div>

            {showApprovalBox && (
              <div className={styles.approvalBox}>
                <h2 className={styles.approvalTitle}>Tindakan Persetujuan</h2>
                <div className={styles.commentBox}>
                  <label className={styles.commentLabel}>Catatan/Komentar</label>
                  <textarea
                    className={styles.commentTextarea}
                    placeholder="Berikan catatan atau komentar..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <div className={styles.approvalActions}>
                  <button className={`${styles.approvalButton} ${styles.approveButton}`} onClick={handleApprove}>
                    <CheckCircle />
                    <span>Setujui</span>
                  </button>
                  <button className={`${styles.approvalButton} ${styles.revisionButton}`} onClick={handleRevision}>
                    <RotateCcw />
                    <span>Revisi</span>
                  </button>
                  <button className={`${styles.approvalButton} ${styles.rejectButton}`} onClick={handleReject}>
                    <XCircle />
                    <span>Tolak</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
