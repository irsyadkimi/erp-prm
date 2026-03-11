import React from "react";
import type { Route } from "./+types/vendor";
import { Plus, Search, Building2, Phone, Mail, MapPin, CreditCard, Download, Edit } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { mockVendors, VENDOR_STATUS_LABELS, VENDOR_CATEGORIES, type VendorStatus } from "~/data/vendors";
import styles from "./vendor.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Vendor - Majelis-ERP" },
    { name: "description", content: "Manajemen vendor dan rekanan pengadaan" },
  ];
}

const STATUS_COLORS: Record<VendorStatus, string> = {
  aktif: styles.statusAktif,
  tidak_aktif: styles.statusTidakAktif,
  blacklist: styles.statusBlacklist,
};

export default function Vendor() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<VendorStatus | "">("");
  const [showAddForm, setShowAddForm] = React.useState(false);

  const visibleVendors = mockVendors.filter((v) => {
    const matchSearch =
      !searchQuery ||
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.contact.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = !categoryFilter || v.category === categoryFilter;
    const matchStatus = !statusFilter || v.status === statusFilter;
    return matchSearch && matchCategory && matchStatus;
  });

  const totalVendors = mockVendors.length;
  const activeVendors = mockVendors.filter((v) => v.status === "aktif").length;
  const blacklistCount = mockVendors.filter((v) => v.status === "blacklist").length;

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const handleExportCSV = () => {
    const headers = ["ID", "Nama", "Kontak", "Email", "Alamat", "Bank", "No. Rekening", "Kategori", "Status", "NPWP"];
    const rows = visibleVendors.map((v) => [
      v.id,
      v.name,
      v.contact,
      v.email,
      v.address,
      v.bankName,
      v.bankAccount,
      v.category,
      VENDOR_STATUS_LABELS[v.status],
      v.npwp ?? "-",
    ]);
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vendor-list-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerTop}>
            <div>
              <h1 className={styles.title}>Manajemen Vendor</h1>
              <p className={styles.subtitle}>Daftar rekanan dan vendor pengadaan organisasi</p>
            </div>
            <div className={styles.headerActions}>
              <button className={styles.exportBtn} onClick={handleExportCSV}>
                <Download />
                <span>Export CSV</span>
              </button>
              <button className={styles.addBtn} onClick={() => setShowAddForm(true)}>
                <Plus />
                <span>Tambah Vendor</span>
              </button>
            </div>
          </div>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Total Vendor</div>
            <div className={styles.statValue}>{totalVendors}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Vendor Aktif</div>
            <div className={styles.statValue}>{activeVendors}</div>
          </div>
          {blacklistCount > 0 && (
            <div className={`${styles.statCard} ${styles.statCardDanger}`}>
              <div className={styles.statLabel}>Blacklist</div>
              <div className={styles.statValue}>{blacklistCount}</div>
            </div>
          )}
        </div>

        <div className={styles.filterBar}>
          <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Cari nama, kontak, atau email vendor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            className={styles.filterSelect}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Semua Kategori</option>
            {VENDOR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <select
            className={styles.filterSelect}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VendorStatus | "")}
          >
            <option value="">Semua Status</option>
            {(Object.entries(VENDOR_STATUS_LABELS) as [VendorStatus, string][]).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div className={styles.resultMeta}>
          <span>{visibleVendors.length} vendor ditemukan</span>
        </div>

        <div className={styles.vendorGrid}>
          {visibleVendors.map((vendor) => (
            <div
              key={vendor.id}
              className={`${styles.vendorCard} ${vendor.status === "blacklist" ? styles.blacklistCard : ""}`}
            >
              <div className={styles.cardHeader}>
                <div className={styles.vendorIcon}>
                  <Building2 />
                </div>
                <div className={styles.vendorMeta}>
                  <div className={styles.vendorName}>{vendor.name}</div>
                  <span className={`${styles.statusBadge} ${STATUS_COLORS[vendor.status]}`}>
                    {VENDOR_STATUS_LABELS[vendor.status]}
                  </span>
                </div>
                <button className={styles.editBtn} title="Edit vendor">
                  <Edit />
                </button>
              </div>

              <div className={styles.categoryTag}>{vendor.category}</div>

              <div className={styles.contactList}>
                <div className={styles.contactItem}>
                  <Phone className={styles.contactIcon} />
                  <span>{vendor.contact}</span>
                </div>
                <div className={styles.contactItem}>
                  <Mail className={styles.contactIcon} />
                  <span className={styles.emailText}>{vendor.email}</span>
                </div>
                <div className={styles.contactItem}>
                  <MapPin className={styles.contactIcon} />
                  <span className={styles.addressText}>{vendor.address}</span>
                </div>
              </div>

              <div className={styles.bankInfo}>
                <CreditCard className={styles.bankIcon} />
                <div className={styles.bankDetails}>
                  <div className={styles.bankName}>{vendor.bankName}</div>
                  <div className={styles.bankAccount}>{vendor.bankAccountName} — {vendor.bankAccount}</div>
                </div>
              </div>

              {vendor.npwp && (
                <div className={styles.npwp}>NPWP: {vendor.npwp}</div>
              )}

              {vendor.notes && (
                <div className={`${styles.notes} ${vendor.status === "blacklist" ? styles.blacklistNotes : ""}`}>
                  {vendor.notes}
                </div>
              )}

              <div className={styles.cardFooter}>
                Terdaftar: {formatDate(vendor.createdAt)}
              </div>
            </div>
          ))}

          {visibleVendors.length === 0 && (
            <div className={styles.emptyState}>
              <Building2 className={styles.emptyIcon} />
              <div className={styles.emptyTitle}>Tidak ada vendor ditemukan</div>
              <div className={styles.emptySubtitle}>Coba ubah filter pencarian</div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
