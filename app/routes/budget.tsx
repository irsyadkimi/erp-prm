import type { Route } from "./+types/budget";
import { Link } from "react-router";
import { PieChart, AlertTriangle, TrendingUp } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { useAuth } from "~/hooks/use-auth";
import { useDashboard } from "~/hooks/use-dashboard";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import styles from "./budget.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Budget - Majelis-ERP" }];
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

export default function Budget() {
  const { user } = useAuth();
  const db = useDashboard(user);

  if (!user) {
    return (
      <AppLayout>
        <div className={styles.empty}>
          <p>Silakan <Link to="/login">login</Link> terlebih dahulu.</p>
        </div>
      </AppLayout>
    );
  }

  const totalAllocated = db.budgets.reduce((s, b) => s + b.totalAllocated, 0);
  const totalUsed = db.budgets.reduce((s, b) => s + b.used, 0);
  const totalRemaining = totalAllocated - totalUsed;
  const overallPct = totalAllocated > 0 ? Math.round((totalUsed / totalAllocated) * 100) : 0;

  const chartData = db.remainingByMajelis.map((b) => ({
    name: b.majelis.replace("Majelis ", ""),
    Sisa: b.remaining,
    Terpakai: b.totalAllocated - b.remaining,
    isLow: b.isLow,
  }));

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Budget</h1>
            <p className={styles.subtitle}>Monitoring anggaran majelis</p>
          </div>
        </div>

        {/* Summary cards */}
        <div className={styles.summaryGrid}>
          <div className={styles.summaryCard}>
            <div className={styles.summaryLabel}>Total Alokasi</div>
            <div className={styles.summaryValue}>{formatCurrency(totalAllocated)}</div>
          </div>
          <div className={styles.summaryCard}>
            <div className={styles.summaryLabel}>Terpakai</div>
            <div className={`${styles.summaryValue} ${styles.used}`}>{formatCurrency(totalUsed)}</div>
          </div>
          <div className={styles.summaryCard}>
            <div className={styles.summaryLabel}>Sisa</div>
            <div className={`${styles.summaryValue} ${styles.remaining}`}>{formatCurrency(totalRemaining)}</div>
          </div>
          <div className={styles.summaryCard}>
            <div className={styles.summaryLabel}>Penggunaan</div>
            <div className={styles.summaryValue}>{overallPct}%</div>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${overallPct}%`, background: overallPct > 80 ? "var(--amber-9)" : "var(--color-accent-9)" }}
              />
            </div>
          </div>
        </div>

        {/* Per-majelis table */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <TrendingUp size={18} />
              Rincian per Majelis
            </h2>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Majelis</th>
                  <th>Total Alokasi</th>
                  <th>Terpakai</th>
                  <th>Sisa</th>
                  <th>Penggunaan</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {db.remainingByMajelis.map((b) => {
                  const usedPct = 100 - b.pct;
                  return (
                    <tr key={b.majelis} className={b.isLow ? styles.rowLow : ""}>
                      <td className={styles.majelisCell}>{b.majelis}</td>
                      <td>{formatCurrency(b.totalAllocated)}</td>
                      <td>{formatCurrency(b.totalAllocated - b.remaining)}</td>
                      <td className={b.isLow ? styles.lowText : styles.okText}>
                        {formatCurrency(b.remaining)}
                      </td>
                      <td>
                        <div className={styles.inlineProgress}>
                          <div className={styles.inlineProgressBar}>
                            <div
                              className={styles.inlineProgressFill}
                              style={{
                                width: `${usedPct}%`,
                                background: b.isLow ? "var(--amber-9)" : "var(--color-accent-9)",
                              }}
                            />
                          </div>
                          <span>{usedPct}%</span>
                        </div>
                      </td>
                      <td>
                        {b.isLow ? (
                          <span className={styles.badgeLow}>
                            <AlertTriangle size={12} />
                            Hampir habis
                          </span>
                        ) : (
                          <span className={styles.badgeOk}>Normal</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Chart */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <PieChart size={18} />
              Grafik Sisa Anggaran
            </h2>
          </div>
          <div className={styles.chartContainer}>
            <div className={styles.chartInner}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-neutral-6)" />
                  <XAxis type="number" tickFormatter={formatYAxis} stroke="var(--color-neutral-11)" />
                  <YAxis type="category" dataKey="name" width={100} stroke="var(--color-neutral-11)" />
                  <Tooltip
                    formatter={(value) => [formatCurrency(Number(value))]}
                    contentStyle={{
                      background: "var(--color-neutral-2)",
                      border: "1px solid var(--color-neutral-6)",
                      borderRadius: "var(--radius-2)",
                    }}
                  />
                  <Bar dataKey="Sisa" radius={[0, 4, 4, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={entry.isLow ? "var(--amber-9)" : "var(--color-success-9)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
