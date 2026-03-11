import React from "react";
import type { Route } from "./+types/aset";
import { Package } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { mockAssets } from "~/data/assets";
import { mockBudgets } from "~/data/budgets";
import { useAuth } from "~/hooks/use-auth";
import { canSeeAllMajelis } from "~/data/auth";
import styles from "./aset.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Aset & Anggaran - Majelis-ERP" },
    { name: "description", content: "Inventarisasi barang dan pemantauan anggaran" },
  ];
}

export default function Aset() {
  const [activeTab, setActiveTab] = React.useState<"assets" | "budgets">("assets");
  const { user } = useAuth();

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const isAdmin = !user || canSeeAllMajelis(user.role);

  const visibleAssets = isAdmin
    ? mockAssets
    : mockAssets.filter((a) => a.majelis === user?.majelis);

  const visibleBudgets = isAdmin
    ? mockBudgets
    : mockBudgets.filter((b) => b.majelis === user?.majelis);

  const totalAssets = visibleAssets.length;
  const totalAssetValue = visibleAssets.reduce((sum, asset) => sum + asset.totalValue, 0);

  const totalBudget = visibleBudgets.reduce((sum, b) => sum + b.totalAllocated, 0);
  const totalUsed = visibleBudgets.reduce((sum, b) => sum + b.used, 0);
  const totalRemaining = visibleBudgets.reduce((sum, b) => sum + b.remaining, 0);

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Manajemen Aset & Anggaran</h1>
          <p className={styles.subtitle}>
            {isAdmin
              ? "Inventarisasi dan pemantauan seluruh pagu anggaran organisasi"
              : `Inventarisasi dan anggaran ${user?.majelis ?? ""}`}
          </p>
        </div>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === "assets" ? styles.active : ""}`}
            onClick={() => setActiveTab("assets")}
          >
            Inventaris Aset
          </button>
          <button
            className={`${styles.tab} ${activeTab === "budgets" ? styles.active : ""}`}
            onClick={() => setActiveTab("budgets")}
          >
            Alokasi Anggaran
          </button>
        </div>

        {activeTab === "assets" && (
          <>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Total Aset</div>
                <div className={styles.statValue}>{totalAssets} Item</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Nilai Total Aset</div>
                <div className={styles.statValue}>{formatCurrency(totalAssetValue)}</div>
              </div>
            </div>

            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Daftar Inventaris Aset</h2>
              </div>

              {visibleAssets.length > 0 ? (
                <div className={styles.tableContainer}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Nama Barang</th>
                        <th>Kategori</th>
                        {isAdmin && <th>Majelis</th>}
                        <th>Jumlah</th>
                        <th>Nilai Satuan</th>
                        <th>Total Nilai</th>
                        <th>Tanggal Akuisisi</th>
                        <th>Kondisi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleAssets.map((asset) => (
                        <tr key={asset.id}>
                          <td>{asset.id}</td>
                          <td className={styles.assetName}>{asset.name}</td>
                          <td>{asset.category}</td>
                          {isAdmin && <td>{asset.majelis}</td>}
                          <td>{asset.quantity}</td>
                          <td>{formatCurrency(asset.unitPrice)}</td>
                          <td>{formatCurrency(asset.totalValue)}</td>
                          <td>{formatDate(asset.acquisitionDate)}</td>
                          <td>
                            <span
                              className={`${styles.conditionBadge} ${
                                asset.condition === "baik"
                                  ? styles.good
                                  : asset.condition === "rusak ringan"
                                    ? styles.minor
                                    : styles.major
                              }`}
                            >
                              {asset.condition === "baik"
                                ? "Baik"
                                : asset.condition === "rusak ringan"
                                  ? "Rusak Ringan"
                                  : "Rusak Berat"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <Package className={styles.emptyIcon} />
                  <div className={styles.emptyTitle}>Belum ada aset tercatat</div>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "budgets" && (
          <>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Total Alokasi</div>
                <div className={styles.statValue}>{formatCurrency(totalBudget)}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Terpakai</div>
                <div className={styles.statValue}>{formatCurrency(totalUsed)}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Sisa Anggaran</div>
                <div className={styles.statValue}>{formatCurrency(totalRemaining)}</div>
              </div>
            </div>

            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Alokasi Anggaran per Majelis</h2>
              </div>

              {visibleBudgets.map((budget) => {
                const usagePercentage = (budget.used / budget.totalAllocated) * 100;

                return (
                  <div key={budget.id} className={styles.budgetCard}>
                    <div className={styles.budgetHeader}>
                      <div className={styles.budgetMajelis}>{budget.majelis}</div>
                      <div className={styles.budgetPeriod}>Periode {budget.period}</div>
                    </div>

                    <div className={styles.budgetProgress}>
                      <div className={styles.progressBar}>
                        <div className={styles.progressFill} style={{ width: `${usagePercentage}%` }} />
                      </div>
                      <div className={styles.progressLabels}>
                        <span>Penggunaan: {usagePercentage.toFixed(1)}%</span>
                        <span>Sisa: {(100 - usagePercentage).toFixed(1)}%</span>
                      </div>
                    </div>

                    <div className={styles.budgetDetails}>
                      <div className={styles.budgetDetail}>
                        <span className={styles.budgetDetailLabel}>Total Alokasi</span>
                        <span className={styles.budgetDetailValue}>{formatCurrency(budget.totalAllocated)}</span>
                      </div>
                      <div className={styles.budgetDetail}>
                        <span className={styles.budgetDetailLabel}>Terpakai</span>
                        <span className={`${styles.budgetDetailValue} ${styles.used}`}>
                          {formatCurrency(budget.used)}
                        </span>
                      </div>
                      <div className={styles.budgetDetail}>
                        <span className={styles.budgetDetailLabel}>Sisa</span>
                        <span className={`${styles.budgetDetailValue} ${styles.remaining}`}>
                          {formatCurrency(budget.remaining)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
