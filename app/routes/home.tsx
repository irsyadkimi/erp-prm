import type { Route } from "./+types/home";
import { Link } from "react-router";
import {
  FileText,
  CheckCircle,
  Clock,
  Wallet,
  ChevronRight,
  LogIn,
  AlertTriangle,
} from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { StatusBadge } from "~/components/status-badge";
import { useAuth } from "~/hooks/use-auth";
import { useDashboard, pendingLinkFor, pendingLabelFor } from "~/hooks/use-dashboard";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import styles from "./home.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard - Majelis-ERP" },
    { name: "description", content: "Platform manajemen anggaran dan pengadaan barang PRM" },
  ];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

const formatYAxis = (value: number) => {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}M`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)}jt`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}rb`;
  return `${value}`;
};

export default function Home() {
  const { user } = useAuth();
  const db = useDashboard(user);

  if (!user) {
    return (
      <AppLayout>
        <div className={styles.loginPrompt}>
          <div className={styles.loginPromptCard}>
            <LogIn size={48} className={styles.loginPromptIcon} />
            <h2 className={styles.loginPromptTitle}>Selamat Datang di Majelis-ERP</h2>
            <p className={styles.loginPromptDesc}>
              Silakan login terlebih dahulu untuk mengakses dashboard sesuai peran Anda.
            </p>
            <Link to="/login" className={styles.loginPromptBtn}>
              Login Sekarang
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  const scopeLabel = user.majelis ? ` — ${user.majelis}` : " — Semua Majelis";
  const isMultiMajelis = db.remainingByMajelis.length > 1;
  const lowBudgetMajelis = db.remainingByMajelis.filter((b) => b.isLow);

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Dashboard</h1>
            <p className={styles.subtitle}>
              {user.roleLabel}
              {scopeLabel}
            </p>
          </div>
        </div>

        {/* ── Budget Warning Banner ── */}
        {lowBudgetMajelis.length > 0 && (
          <div className={styles.warningBanner}>
            <AlertTriangle size={16} className={styles.warningIcon} />
            <span>
              Anggaran hampir habis:{" "}
              {lowBudgetMajelis.map((b) => b.majelis.replace("Majelis ", "")).join(", ")} (sisa &lt; 20%)
            </span>
            <Link to="/budget" className={styles.warningLink}>
              Lihat Budget →
            </Link>
          </div>
        )}

        {/* ── Stat Cards ── */}
        <div className={styles.statsGrid}>
          <Link to="/pengajuan" className={`${styles.statCard} ${styles.statLink}`}>
            <div className={styles.statHeader}>
              <span className={styles.statLabel}>
                {user.role === "pic_majelis" ? "Pengajuan Saya" : "Total Pengajuan"}
              </span>
              <FileText className={styles.statIcon} />
            </div>
            <div className={styles.statValue}>{db.totalProposals}</div>
            <div className={styles.statFooter}>
              <span className={styles.statDescription}>Lihat semua pengajuan</span>
              <ChevronRight size={14} />
            </div>
          </Link>

          {/* Only show pending card for roles with an action queue */}
          {db.hasPendingQueue ? (
            <Link
              to={pendingLinkFor(user.role)}
              className={`${styles.statCard} ${styles.warning} ${styles.statLink}`}
            >
              <div className={styles.statHeader}>
                <span className={styles.statLabel}>{pendingLabelFor(user.role)}</span>
                <Clock className={styles.statIcon} />
              </div>
              <div className={styles.statValue}>{db.pendingApprovals}</div>
              <div className={styles.statFooter}>
                <span className={styles.statDescription}>Perlu tindak lanjut</span>
                <ChevronRight size={14} />
              </div>
            </Link>
          ) : (
            <div className={`${styles.statCard} ${styles.warning}`}>
              <div className={styles.statHeader}>
                <span className={styles.statLabel}>Dalam Proses</span>
                <Clock className={styles.statIcon} />
              </div>
              <div className={styles.statValue}>{db.pendingApprovals}</div>
              <div className={styles.statFooter}>
                <span className={styles.statDescription}>Pengajuan aktif</span>
              </div>
            </div>
          )}

          <Link
            to="/pengajuan?status=closed"
            className={`${styles.statCard} ${styles.success} ${styles.statLink}`}
          >
            <div className={styles.statHeader}>
              <span className={styles.statLabel}>Selesai</span>
              <CheckCircle className={styles.statIcon} />
            </div>
            <div className={styles.statValue}>{db.completedProposals}</div>
            <div className={styles.statFooter}>
              <span className={styles.statDescription}>Pengajuan selesai</span>
              <ChevronRight size={14} />
            </div>
          </Link>

          <Link to="/budget" className={`${styles.statCard} ${styles.statLink}`}>
            <div className={styles.statHeader}>
              <span className={styles.statLabel}>Sisa Anggaran</span>
              <Wallet className={styles.statIcon} />
            </div>
            <div className={styles.statValue}>{formatCurrency(db.remainingBudget)}</div>
            <div className={styles.statFooter}>
              <span className={styles.statDescription}>dari {formatCurrency(db.totalBudget)}</span>
              <ChevronRight size={14} />
            </div>
          </Link>
        </div>

        {/* ── Sisa Anggaran per Majelis (multi-majelis roles) ── */}
        {isMultiMajelis && (
          <div className={`${styles.section} ${styles.budgetBreakdown}`}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Sisa Anggaran per Majelis</h2>
              <Link to="/budget" className={styles.viewAllLink}>
                Lihat Detail →
              </Link>
            </div>
            <div className={styles.budgetGrid}>
              {db.remainingByMajelis.map((b) => (
                <Link
                  to="/budget"
                  key={b.majelis}
                  className={`${styles.budgetItem} ${b.isLow ? styles.budgetItemLow : ""}`}
                >
                  {b.isLow && (
                    <div className={styles.budgetLowBadge}>
                      <AlertTriangle size={10} />
                      Hampir habis
                    </div>
                  )}
                  <div className={styles.budgetItemName}>{b.majelis.replace("Majelis ", "")}</div>
                  <div className={styles.budgetItemValue}>{formatCurrency(b.remaining)}</div>
                  <div className={styles.budgetBar}>
                    <div
                      className={`${styles.budgetBarFill} ${b.isLow ? styles.budgetBarLow : ""}`}
                      style={{ width: `${b.pct}%` }}
                    />
                  </div>
                  <div className={styles.budgetPct}>{b.pct}% tersisa</div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── Content Grid: Aktivitas + Tugas ── */}
        <div className={styles.contentGrid}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Aktivitas Terbaru</h2>
              <Link to="/pengajuan" className={styles.viewAllLink}>
                Lihat Semua
              </Link>
            </div>
            <div className={styles.activityList}>
              {db.recentActivities.length === 0 && (
                <div className={styles.emptyState}>Belum ada aktivitas</div>
              )}
              {db.recentActivities.map((activity) => (
                <Link
                  to={`/pengajuan/${activity.id}`}
                  key={activity.id}
                  className={styles.activityItem}
                >
                  <div className={styles.activityIcon}>
                    <FileText />
                  </div>
                  <div className={styles.activityContent}>
                    <div className={styles.activityTitle}>{activity.title}</div>
                    <div className={styles.activityMeta}>
                      <span>{activity.majelis.replace("Majelis ", "")}</span>
                      <span>•</span>
                      <span>{formatCurrency(activity.totalAmount)}</span>
                      <span>•</span>
                      <StatusBadge status={activity.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                {user.role === "pic_majelis"
                  ? "Pengajuan Saya"
                  : user.role === "sekretaris"
                    ? "Siap Dicairkan"
                    : "Tugas Persetujuan"}
              </h2>
              {db.pendingTasks.length > 0 && (
                <Link to={pendingLinkFor(user.role)} className={styles.viewAllLink}>
                  Lihat Semua
                </Link>
              )}
            </div>
            {db.pendingTasks.length > 0 ? (
              <div className={styles.taskList}>
                {db.pendingTasks.slice(0, 4).map((task) => (
                  <Link
                    to={`/pengajuan/${task.id}`}
                    key={task.id}
                    className={styles.taskItem}
                  >
                    <div className={styles.taskTitle}>{task.title}</div>
                    <div className={styles.taskAmount}>{formatCurrency(task.totalAmount)}</div>
                    <StatusBadge status={task.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                {user.role === "pic_majelis"
                  ? "Belum ada pengajuan"
                  : user.role === "admin"
                    ? "Mode monitoring — tidak ada antrean aksi"
                    : "Tidak ada tugas saat ini"}
              </div>
            )}
          </div>
        </div>

        {/* ── Chart ── */}
        <div className={`${styles.section} ${styles.chartSection}`}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Penggunaan Anggaran per Majelis</h2>
            <Link to="/budget" className={styles.viewAllLink}>
              Lihat Budget →
            </Link>
          </div>
          <div className={styles.chartContainer}>
            <div className={styles.chartInner}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={db.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-neutral-6)" />
                  <XAxis dataKey="name" stroke="var(--color-neutral-11)" />
                  <YAxis
                    stroke="var(--color-neutral-11)"
                    tickFormatter={formatYAxis}
                    width={60}
                  />
                  <Tooltip
                    formatter={(value) => [formatCurrency(Number(value))]}
                    contentStyle={{
                      background: "var(--color-neutral-2)",
                      border: "1px solid var(--color-neutral-6)",
                      borderRadius: "var(--radius-2)",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="Terpakai" fill="var(--color-accent-9)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Sisa" fill="var(--color-success-9)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
