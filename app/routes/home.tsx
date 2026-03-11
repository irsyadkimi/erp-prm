import type { Route } from "./+types/home";
import { Link } from "react-router";
import { FileText, CheckCircle, Clock, DollarSign } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { StatusBadge } from "~/components/status-badge";
import { mockProposals } from "~/data/proposals";
import { mockBudgets } from "~/data/budgets";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import styles from "./home.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard - Majelis-ERP" },
    {
      name: "description",
      content: "Platform manajemen anggaran dan pengadaan barang PRM",
    },
  ];
}

export default function Home() {
  const totalProposals = mockProposals.length;
  const pendingApprovals = mockProposals.filter((p) =>
    ["pending_ketua", "pending_prm", "pending_sekretaris"].includes(p.status),
  ).length;
  const completedProposals = mockProposals.filter((p) => p.status === "completed").length;

  const totalBudget = mockBudgets.reduce((sum, b) => sum + b.totalAllocated, 0);
  const usedBudget = mockBudgets.reduce((sum, b) => sum + b.used, 0);
  const remainingBudget = totalBudget - usedBudget;

  const recentActivities = mockProposals.slice(0, 5);
  const pendingTasks = mockProposals.filter((p) =>
    ["pending_ketua", "pending_prm", "pending_sekretaris"].includes(p.status),
  );

  const chartData = mockBudgets.map((budget) => ({
    name: budget.majelis.replace("Majelis ", ""),
    Terpakai: budget.used,
    Sisa: budget.remaining,
  }));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatYAxis = (value: number) => {
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}M`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)}jt`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(0)}rb`;
    return `${value}`;
  };

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Ringkasan status pengajuan dan anggaran organisasi</p>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={styles.statLabel}>Total Pengajuan</span>
              <FileText className={styles.statIcon} />
            </div>
            <div className={styles.statValue}>{totalProposals}</div>
            <div className={styles.statDescription}>Pengajuan aktif tahun ini</div>
          </div>

          <div className={`${styles.statCard} ${styles.warning}`}>
            <div className={styles.statHeader}>
              <span className={styles.statLabel}>Menunggu Persetujuan</span>
              <Clock className={styles.statIcon} />
            </div>
            <div className={styles.statValue}>{pendingApprovals}</div>
            <div className={styles.statDescription}>Perlu tindak lanjut</div>
          </div>

          <div className={`${styles.statCard} ${styles.success}`}>
            <div className={styles.statHeader}>
              <span className={styles.statLabel}>Selesai</span>
              <CheckCircle className={styles.statIcon} />
            </div>
            <div className={styles.statValue}>{completedProposals}</div>
            <div className={styles.statDescription}>Pengajuan selesai</div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={styles.statLabel}>Sisa Anggaran</span>
              <DollarSign className={styles.statIcon} />
            </div>
            <div className={styles.statValue}>{formatCurrency(remainingBudget)}</div>
            <div className={styles.statDescription}>Dari total {formatCurrency(totalBudget)}</div>
          </div>
        </div>

        <div className={styles.contentGrid}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Aktivitas Terbaru</h2>
              <Link to="/pengajuan" className={styles.viewAllLink}>
                Lihat Semua
              </Link>
            </div>
            <div className={styles.activityList}>
              {recentActivities.map((activity) => (
                <Link to={`/pengajuan/${activity.id}`} key={activity.id} className={styles.activityItem}>
                  <div className={styles.activityIcon}>
                    <FileText />
                  </div>
                  <div className={styles.activityContent}>
                    <div className={styles.activityTitle}>{activity.title}</div>
                    <div className={styles.activityMeta}>
                      <span>{activity.majelis}</span>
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
              <h2 className={styles.sectionTitle}>Tugas Persetujuan</h2>
            </div>
            {pendingTasks.length > 0 ? (
              <div className={styles.taskList}>
                {pendingTasks.slice(0, 4).map((task) => (
                  <Link to={`/pengajuan/${task.id}`} key={task.id} className={styles.taskItem}>
                    <div className={styles.taskTitle}>{task.title}</div>
                    <div className={styles.taskAmount}>{formatCurrency(task.totalAmount)}</div>
                    <StatusBadge status={task.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>Tidak ada tugas persetujuan</div>
            )}
          </div>
        </div>

        <div className={`${styles.section} ${styles.chartSection}`}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Penggunaan Anggaran per Majelis</h2>
          </div>
          <div className={styles.chartContainer}>
            <div className={styles.chartInner}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-neutral-6)" />
                <XAxis dataKey="name" stroke="var(--color-neutral-11)" />
                <YAxis stroke="var(--color-neutral-11)" tickFormatter={formatYAxis} width={60} />
                <Tooltip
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
