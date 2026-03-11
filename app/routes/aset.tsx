import React from "react";
import type { Route } from "./+types/aset";
import { Package, MapPin, User, Tag, Download, Plus, BarChart2 } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { mockAssets, ASSET_STATUS_LABELS, type AssetStatus, type AssetCondition } from "~/data/assets";
import { mockBudgets } from "~/data/budgets";
import { useAuth } from "~/hooks/use-auth";
import { canSeeAllMajelis } from "~/data/auth";
import styles from "./aset.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Manajemen Aset - Majelis-ERP" },
    { name: "description", content: "Asset register dan inventarisasi barang organisasi" },
  ];
}

type Tab = "assets" | "budgets" | "per-majelis";

const CONDITION_COLORS: Record<AssetCondition, string> = {
  baik: styles.conditionGood,
  "rusak ringan": styles.conditionMinor,
  "rusak berat": styles.conditionMajor,
};

const STATUS_COLORS: Record<AssetStatus, string> = {
  aktif: styles.statusAktif,
  dalam_perbaikan: styles.statusPerbaikan,
  dihapuskan: styles.statusDihapus,
};

export default function Aset() {
  const [activeTab, setActiveTab] = React.useState<Tab>("assets");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<AssetStatus | "">("");
  const { user } = useAuth();

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const isAdmin = !user || canSeeAllMajelis(user.role);

  const [majelisFilter, setMajelisFilter] = React.useState("");

  const baseAssets = isAdmin ? mockAssets : mockAssets.filter((a) => a.majelis === user?.majelis);

  // All unique majelis names (for admin filter dropdown)
  const allMajelisList = [...new Set(mockAssets.map((a) => a.majelis))].sort();

  const categories = [...new Set(baseAssets.map((a) => a.category))].sort();

  const visibleAssets = baseAssets.filter((a) => {
    const matchMajelis = !majelisFilter || a.majelis === majelisFilter;
    const matchSearch =
      !searchQuery ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.assetCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.assignedTo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = !categoryFilter || a.category === categoryFilter;
    const matchStatus = !statusFilter || a.status === statusFilter;
    return matchSearch && matchCategory && matchStatus && matchMajelis;
  });

  // Per-majelis summary (admin only)
  const majelisSummary = allMajelisList.map((name) => {
    const assets = mockAssets.filter((a) => a.majelis === name);
    const totalValue = assets.reduce((sum, a) => sum + a.totalValue, 0);
    const aktif = assets.filter((a) => a.status === "aktif").length;
    const perbaikan = assets.filter((a) => a.status === "dalam_perbaikan").length;
    const dihapus = assets.filter((a) => a.status === "dihapuskan").length;
    return { name, count: assets.length, totalValue, aktif, perbaikan, dihapus };
  });

  const visibleBudgets = isAdmin ? mockBudgets : mockBudgets.filter((b) => b.majelis === user?.majelis);

  const totalAssets = visibleAssets.length;
  const totalAssetValue = visibleAssets.reduce((sum, asset) => sum + asset.totalValue, 0);
  const activeAssets = visibleAssets.filter((a) => a.status === "aktif").length;
  const needsRepair = visibleAssets.filter((a) => a.status === "dalam_perbaikan").length;

  const totalBudget = visibleBudgets.reduce((sum, b) => sum + b.totalAllocated, 0);
  const totalUsed = visibleBudgets.reduce((sum, b) => sum + b.used, 0);
  const totalRemaining = visibleBudgets.reduce((sum, b) => sum + b.remaining, 0);

  const handleExportCSV = () => {
    const headers = ["Kode Aset", "Nama", "Kategori", "Majelis", "Jumlah", "Nilai Satuan", "Total Nilai", "Lokasi", "Pengguna", "Status", "Kondisi", "Tanggal Akuisisi"];
    const rows = visibleAssets.map((a) => [
      a.assetCode,
      a.name,
      a.category,
      a.majelis,
      a.quantity,
      a.unitPrice,
      a.totalValue,
      a.location,
      a.assignedTo,
      ASSET_STATUS_LABELS[a.status],
      a.condition,
      formatDate(a.acquisitionDate),
    ]);
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `asset-register-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerTop}>
            <div>
              <h1 className={styles.title}>Manajemen Aset</h1>
              <p className={styles.subtitle}>
                {isAdmin
                  ? "Asset register dan pemantauan seluruh aset organisasi"
                  : `Inventarisasi aset ${user?.majelis ?? ""}`}
              </p>
            </div>
            {activeTab === "assets" && (
              <div className={styles.headerActions}>
                <button className={styles.exportBtn} onClick={handleExportCSV}>
                  <Download />
                  <span>Export CSV</span>
                </button>
                <button className={styles.addBtn}>
                  <Plus />
                  <span>Tambah Aset</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === "assets" ? styles.active : ""}`}
            onClick={() => setActiveTab("assets")}
          >
            Asset Register
          </button>
          {isAdmin && (
            <button
              className={`${styles.tab} ${activeTab === "per-majelis" ? styles.active : ""}`}
              onClick={() => setActiveTab("per-majelis")}
            >
              <BarChart2 style={{ width: "14px", height: "14px", display: "inline", marginRight: "6px", verticalAlign: "middle" }} />
              Rekap per Majelis
            </button>
          )}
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
                <div className={styles.statLabel}>Total Item Aset</div>
                <div className={styles.statValue}>{totalAssets} Item</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Total Nilai Aset</div>
                <div className={styles.statValue}>{formatCurrency(totalAssetValue)}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Aset Aktif</div>
                <div className={styles.statValue}>{activeAssets} Item</div>
              </div>
              {needsRepair > 0 && (
                <div className={`${styles.statCard} ${styles.statCardWarning}`}>
                  <div className={styles.statLabel}>Dalam Perbaikan</div>
                  <div className={styles.statValue}>{needsRepair} Item</div>
                </div>
              )}
            </div>

            <div className={styles.filterBar}>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Cari nama aset, kode, atau pengguna..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {isAdmin && (
                <select
                  className={styles.filterSelect}
                  value={majelisFilter}
                  onChange={(e) => setMajelisFilter(e.target.value)}
                >
                  <option value="">Semua Majelis</option>
                  {allMajelisList.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              )}
              <select
                className={styles.filterSelect}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                className={styles.filterSelect}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as AssetStatus | "")}
              >
                <option value="">Semua Status</option>
                {(Object.entries(ASSET_STATUS_LABELS) as [AssetStatus, string][]).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Daftar Inventaris Aset</h2>
                <span className={styles.resultCount}>{visibleAssets.length} aset ditemukan</span>
              </div>

              {visibleAssets.length > 0 ? (
                <div className={styles.tableContainer}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Kode Aset</th>
                        <th>Nama Barang</th>
                        <th>Kategori</th>
                        {isAdmin && <th>Majelis</th>}
                        <th>Qty</th>
                        <th>Nilai Pembelian</th>
                        <th>Total Nilai</th>
                        <th>
                          <div className={styles.thWithIcon}>
                            <MapPin style={{ width: "12px", height: "12px" }} />
                            Lokasi
                          </div>
                        </th>
                        <th>
                          <div className={styles.thWithIcon}>
                            <User style={{ width: "12px", height: "12px" }} />
                            Pengguna
                          </div>
                        </th>
                        <th>Status</th>
                        <th>Kondisi</th>
                        <th>Tanggal Akuisisi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleAssets.map((asset) => (
                        <tr key={asset.id}>
                          <td className={styles.assetCode}>{asset.assetCode}</td>
                          <td className={styles.assetName}>{asset.name}</td>
                          <td>
                            <span className={styles.categoryTag}>
                              <Tag style={{ width: "10px", height: "10px" }} />
                              {asset.category}
                            </span>
                          </td>
                          {isAdmin && <td>{asset.majelis}</td>}
                          <td>{asset.quantity}</td>
                          <td>{formatCurrency(asset.unitPrice)}</td>
                          <td className={styles.valueCell}>{formatCurrency(asset.totalValue)}</td>
                          <td>{asset.location}</td>
                          <td>{asset.assignedTo}</td>
                          <td>
                            <span className={`${styles.statusBadge} ${STATUS_COLORS[asset.status]}`}>
                              {ASSET_STATUS_LABELS[asset.status]}
                            </span>
                          </td>
                          <td>
                            <span className={`${styles.conditionBadge} ${CONDITION_COLORS[asset.condition]}`}>
                              {asset.condition === "baik"
                                ? "Baik"
                                : asset.condition === "rusak ringan"
                                  ? "Rusak Ringan"
                                  : "Rusak Berat"}
                            </span>
                          </td>
                          <td>{formatDate(asset.acquisitionDate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <Package className={styles.emptyIcon} />
                  <div className={styles.emptyTitle}>Tidak ada aset ditemukan</div>
                  <div className={styles.emptySubtitle}>Coba ubah filter pencarian</div>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "per-majelis" && isAdmin && (
          <>
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Rekap Aset per Majelis</h2>
                <span className={styles.resultCount}>{majelisSummary.length} majelis</span>
              </div>
              <div className={styles.majelisGrid}>
                {majelisSummary.map((m) => (
                  <div
                    key={m.name}
                    className={`${styles.majelisCard} ${majelisFilter === m.name ? styles.majelisCardActive : ""}`}
                    onClick={() => {
                      setMajelisFilter(majelisFilter === m.name ? "" : m.name);
                      setActiveTab("assets");
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setMajelisFilter(majelisFilter === m.name ? "" : m.name);
                        setActiveTab("assets");
                      }
                    }}
                  >
                    <div className={styles.majelisCardName}>{m.name}</div>
                    <div className={styles.majelisCardStats}>
                      <div className={styles.majelisStatItem}>
                        <span className={styles.majelisStatValue}>{m.count}</span>
                        <span className={styles.majelisStatLabel}>Total Item</span>
                      </div>
                      <div className={styles.majelisStatItem}>
                        <span className={styles.majelisStatValue}>{m.aktif}</span>
                        <span className={styles.majelisStatLabel}>Aktif</span>
                      </div>
                      {m.perbaikan > 0 && (
                        <div className={styles.majelisStatItem}>
                          <span className={`${styles.majelisStatValue} ${styles.warningText}`}>{m.perbaikan}</span>
                          <span className={styles.majelisStatLabel}>Perbaikan</span>
                        </div>
                      )}
                      {m.dihapus > 0 && (
                        <div className={styles.majelisStatItem}>
                          <span className={`${styles.majelisStatValue} ${styles.mutedText}`}>{m.dihapus}</span>
                          <span className={styles.majelisStatLabel}>Dihapus</span>
                        </div>
                      )}
                    </div>
                    <div className={styles.majelisCardValue}>
                      {formatCurrency(m.totalValue)}
                    </div>
                    <div className={styles.majelisCardAction}>Lihat Aset →</div>
                  </div>
                ))}
              </div>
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
