import React from "react";
import type { Route } from "./+types/pengajuan";
import { Link } from "react-router";
import { Plus, FileText } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { StatusBadge } from "~/components/status-badge";
import { mockProposals, type ProposalStatus } from "~/data/proposals";
import styles from "./pengajuan.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Daftar Pengajuan - Majelis-ERP" },
    {
      name: "description",
      content: "Manajemen seluruh dokumen pengajuan dana",
    },
  ];
}

export default function Pengajuan() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [majelisFilter, setMajelisFilter] = React.useState<string>("all");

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
    });
  };

  const uniqueMajelis = Array.from(new Set(mockProposals.map((p) => p.majelis)));

  const filteredProposals = mockProposals.filter((proposal) => {
    const matchesSearch =
      proposal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proposal.majelis.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || proposal.status === statusFilter;
    const matchesMajelis = majelisFilter === "all" || proposal.majelis === majelisFilter;

    return matchesSearch && matchesStatus && matchesMajelis;
  });

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1 className={styles.title}>Daftar Pengajuan</h1>
            <p className={styles.subtitle}>Kelola seluruh dokumen pengajuan dana organisasi</p>
          </div>
          <Link to="/pengajuan/baru" className={styles.newButton}>
            <Plus />
            <span>Pengajuan Baru</span>
          </Link>
        </div>

        <div className={styles.filterSection}>
          <div className={styles.filterGrid}>
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Cari Pengajuan</label>
              <input
                type="text"
                placeholder="Cari berdasarkan judul atau majelis..."
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Status</label>
              <select className={styles.select} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">Semua Status</option>
                <option value="draft">Draft</option>
                <option value="submitted">Diajukan</option>
                <option value="pending_ketua">Menunggu Ketua</option>
                <option value="pending_prm">Menunggu PRM</option>
                <option value="ready_for_disbursement">Siap Dicairkan</option>
                <option value="funded">Dana Dicairkan</option>
                <option value="purchased">Sudah Dibeli</option>
                <option value="accounted">Dipertanggungjawabkan</option>
                <option value="closed">Selesai</option>
                <option value="rejected">Ditolak</option>
                <option value="revision">Perlu Revisi</option>
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Majelis</label>
              <select
                className={styles.select}
                value={majelisFilter}
                onChange={(e) => setMajelisFilter(e.target.value)}
              >
                <option value="all">Semua Majelis</option>
                {uniqueMajelis.map((majelis) => (
                  <option key={majelis} value={majelis}>
                    {majelis}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className={styles.tableContainer}>
          {filteredProposals.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Judul Pengajuan</th>
                  <th>Nominal</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredProposals.map((proposal) => (
                  <tr key={proposal.id}>
                    <td>{proposal.id}</td>
                    <td>
                      <div className={styles.proposalTitle}>{proposal.title}</div>
                      <div className={styles.proposalMajelis}>{proposal.majelis}</div>
                    </td>
                    <td className={styles.amount}>{formatCurrency(proposal.totalAmount)}</td>
                    <td className={styles.date}>{formatDate(proposal.submittedDate)}</td>
                    <td>
                      <StatusBadge status={proposal.status} />
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <Link
                          to={`/pengajuan/${proposal.id}`}
                          className={`${styles.actionButton} ${styles.viewButton}`}
                        >
                          Lihat Detail
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={styles.emptyState}>
              <FileText className={styles.emptyIcon} />
              <div className={styles.emptyTitle}>Tidak ada pengajuan ditemukan</div>
              <div className={styles.emptyDescription}>Coba ubah filter pencarian atau buat pengajuan baru</div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
