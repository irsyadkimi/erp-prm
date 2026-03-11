import type { Route } from "./+types/approval";
import { Link, useSearchParams } from "react-router";
import { CheckSquare, FileText } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { StatusBadge } from "~/components/status-badge";
import { useAuth } from "~/hooks/use-auth";
import { useDashboard } from "~/hooks/use-dashboard";
import styles from "./approval.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Persetujuan - Majelis-ERP" }];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

const APPROVAL_ROLES = ["ketua_majelis", "prm", "admin"] as const;

export default function Approval() {
  const { user } = useAuth();
  const db = useDashboard(user);
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get("status");

  if (!user || !APPROVAL_ROLES.includes(user.role as (typeof APPROVAL_ROLES)[number])) {
    return (
      <AppLayout>
        <div className={styles.empty}>
          <CheckSquare size={48} className={styles.emptyIcon} />
          <p>Anda tidak memiliki akses ke halaman Persetujuan.</p>
          <Link to="/" className={styles.backLink}>← Kembali ke Dashboard</Link>
        </div>
      </AppLayout>
    );
  }

  const pendingStatus =
    user.role === "ketua_majelis"
      ? "pending_ketua"
      : user.role === "prm"
        ? "pending_prm"
        : null; // admin sees all pending

  const allPending = db.recentActivities.filter(
    (p) =>
      p.status === "pending_ketua" ||
      p.status === "pending_prm",
  );

  // For scoped roles, further filter
  const visiblePending =
    pendingStatus
      ? allPending.filter((p) => p.status === pendingStatus)
      : allPending;

  const filtered = statusFilter
    ? visiblePending.filter((p) => p.status === statusFilter)
    : visiblePending;

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Persetujuan</h1>
            <p className={styles.subtitle}>
              {user.role === "ketua_majelis"
                ? `Persetujuan Tingkat Majelis — ${user.majelis}`
                : "Persetujuan Tingkat PRM"}
            </p>
          </div>
          <div className={styles.badge}>{filtered.length} menunggu</div>
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <CheckSquare size={40} className={styles.emptyStateIcon} />
            <p>Tidak ada pengajuan yang menunggu persetujuan Anda.</p>
          </div>
        ) : (
          <div className={styles.list}>
            {filtered.map((proposal) => (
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
                    <span>{formatCurrency(proposal.totalAmount)}</span>
                    <span>•</span>
                    <span className={styles.cardDate}>{proposal.submittedDate}</span>
                  </div>
                </div>
                <div className={styles.cardRight}>
                  <StatusBadge status={proposal.status} />
                  <span className={styles.cardArrow}>→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
