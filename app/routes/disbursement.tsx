import type { Route } from "./+types/disbursement";
import { Link } from "react-router";
import { Banknote, FileText } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { StatusBadge } from "~/components/status-badge";
import { useAuth } from "~/hooks/use-auth";
import { mockProposals } from "~/data/proposals";
import styles from "./disbursement.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Pencairan Dana - Majelis-ERP" }];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

export default function Disbursement() {
  const { user } = useAuth();

  if (!user || (user.role !== "sekretaris" && user.role !== "admin")) {
    return (
      <AppLayout>
        <div className={styles.empty}>
          <Banknote size={48} className={styles.emptyIcon} />
          <p>Anda tidak memiliki akses ke halaman Pencairan Dana.</p>
          <Link to="/" className={styles.backLink}>← Kembali ke Dashboard</Link>
        </div>
      </AppLayout>
    );
  }

  const readyToDisbursed = mockProposals.filter(
    (p) => p.status === "ready_for_disbursement",
  );
  const funded = mockProposals.filter((p) => p.status === "funded");

  const totalReady = readyToDisbursed.reduce((s, p) => s + p.totalAmount, 0);

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Pencairan Dana</h1>
            <p className={styles.subtitle}>Pengajuan siap dicairkan oleh Sekretaris</p>
          </div>
          {readyToDisbursed.length > 0 && (
            <div className={styles.badge}>{readyToDisbursed.length} siap dicairkan</div>
          )}
        </div>

        {/* Ready to disburse */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Siap Dicairkan</h2>
            <span className={styles.totalAmount}>{formatCurrency(totalReady)}</span>
          </div>
          {readyToDisbursed.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Tidak ada pengajuan yang siap dicairkan.</p>
            </div>
          ) : (
            <div className={styles.list}>
              {readyToDisbursed.map((proposal) => (
                <Link
                  to={`/pengajuan/${proposal.id}`}
                  key={proposal.id}
                  className={styles.card}
                >
                  <div className={styles.cardIcon}>
                    <FileText />
                  </div>
                  <div className={styles.cardContent}>
                    <div className={styles.cardTitle}>{proposal.title}</div>
                    <div className={styles.cardMeta}>
                      <span>{proposal.majelis.replace("Majelis ", "")}</span>
                      <span>•</span>
                      <span>{proposal.submittedBy}</span>
                      <span>•</span>
                      <span>{proposal.submittedDate}</span>
                    </div>
                  </div>
                  <div className={styles.cardRight}>
                    <span className={styles.cardAmount}>{formatCurrency(proposal.totalAmount)}</span>
                    <StatusBadge status={proposal.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Already funded */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Dana Sudah Dicairkan</h2>
          </div>
          {funded.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Belum ada pencairan.</p>
            </div>
          ) : (
            <div className={styles.list}>
              {funded.map((proposal) => (
                <Link
                  to={`/pengajuan/${proposal.id}`}
                  key={proposal.id}
                  className={`${styles.card} ${styles.cardFunded}`}
                >
                  <div className={`${styles.cardIcon} ${styles.cardIconFunded}`}>
                    <Banknote />
                  </div>
                  <div className={styles.cardContent}>
                    <div className={styles.cardTitle}>{proposal.title}</div>
                    <div className={styles.cardMeta}>
                      <span>{proposal.majelis.replace("Majelis ", "")}</span>
                      <span>•</span>
                      <span>{proposal.submittedBy}</span>
                    </div>
                  </div>
                  <div className={styles.cardRight}>
                    <span className={styles.cardAmount}>{formatCurrency(proposal.totalAmount)}</span>
                    <StatusBadge status={proposal.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
