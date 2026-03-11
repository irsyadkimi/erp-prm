import React from "react";
import type { Route } from "./+types/pengajuan.baru";
import { Link, useNavigate } from "react-router";
import { Plus, Trash2, Info, AlertTriangle } from "lucide-react";
import { AppLayout } from "~/components/app-layout";
import { toast } from "~/hooks/use-toast";
import { generateRequestNumber, mockProposals } from "~/data/proposals";
import { mockBudgets } from "~/data/budgets";
import styles from "./pengajuan.baru.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Pengajuan Baru - Majelis-ERP" },
    { name: "description", content: "Buat pengajuan dana baru" },
  ];
}

type Item = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

/** Generate the next request number based on existing mock data */
function nextRequestNumber(): string {
  const year = new Date().getFullYear();
  const max = mockProposals
    .map((p) => {
      const parts = p.requestNumber.split("-");
      return parts.length === 3 ? parseInt(parts[2], 10) : 0;
    })
    .reduce((a, b) => Math.max(a, b), 0);
  return generateRequestNumber(year, max + 1);
}

const MAJELIS_LIST = [
  "Majelis Pendidikan Dasar dan Menengah",
  "Majelis Tabligh",
  "Majelis Kesehatan",
  "Majelis Ekonomi",
  "Majelis Pemuda",
  "Majelis Sosial",
];

const CATEGORY_LIST = [
  "Peralatan Kantor",
  "Perlengkapan Dakwah",
  "Renovasi",
  "Buku dan Literatur",
  "Furniture",
  "Peralatan Olahraga",
  "Lainnya",
];

export default function PengajuanBaru() {
  const navigate = useNavigate();
  const requestNumber = React.useMemo(() => nextRequestNumber(), []);

  const [title, setTitle] = React.useState("");
  const [majelis, setMajelis] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [items, setItems] = React.useState<Item[]>([{ id: "1", name: "", quantity: 1, unitPrice: 0 }]);

  const selectedBudget = React.useMemo(
    () => mockBudgets.find((b) => b.majelis === majelis),
    [majelis],
  );

  const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const budgetExceeded = selectedBudget ? totalAmount > selectedBudget.remaining : false;

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now().toString(), name: "", quantity: 1, unitPrice: 0 },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, field: keyof Item, value: string | number) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount);

  const validate = () => {
    if (!title || !majelis || !category || !description) {
      toast({ title: "Error", description: "Mohon lengkapi semua field yang wajib diisi", variant: "destructive" });
      return false;
    }
    if (items.some((item) => !item.name || item.quantity <= 0 || item.unitPrice <= 0)) {
      toast({ title: "Error", description: "Mohon lengkapi semua item dengan benar", variant: "destructive" });
      return false;
    }
    if (budgetExceeded) {
      toast({
        title: "Anggaran Tidak Mencukupi",
        description: `Total pengajuan (${formatCurrency(totalAmount)}) melebihi sisa anggaran ${majelis} (${formatCurrency(selectedBudget?.remaining ?? 0)}). Pengajuan tidak dapat disubmit.`,
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const handleSaveDraft = () => {
    if (!title) {
      toast({ title: "Error", description: "Mohon isi judul pengajuan untuk menyimpan draft", variant: "destructive" });
      return;
    }
    toast({ title: "Draft Disimpan", description: `Pengajuan ${requestNumber} disimpan sebagai draft. Anda bisa melanjutkan nanti.` });
    setTimeout(() => navigate("/pengajuan"), 1500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    toast({
      title: "Pengajuan Diajukan",
      description: `${requestNumber} berhasil diajukan dan menunggu persetujuan Ketua Majelis. Status terkunci hingga ada tindakan.`,
    });
    setTimeout(() => navigate("/pengajuan"), 1500);
  };

  return (
    <AppLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <div>
              <h1 className={styles.title}>Pengajuan Baru</h1>
              <p className={styles.subtitle}>Buat pengajuan dana untuk kebutuhan majelis</p>
            </div>
            <div className={styles.requestNumberDisplay}>
              <span className={styles.requestNumberLabel}>Nomor Pengajuan</span>
              <span className={styles.requestNumberValue}>{requestNumber}</span>
            </div>
          </div>

          <div className={styles.lockNotice}>
            <Info style={{ width: "16px", height: "16px", flexShrink: 0 }} />
            <span>
              <strong>Draft</strong> dapat diedit kapan saja. Setelah <strong>Submit</strong>, pengajuan terkunci dan tidak bisa diubah.
              Jika perlu revisi, Ketua Majelis yang akan mengembalikannya ke status Draft.
            </span>
          </div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Informasi Dasar</h2>
            <div className={styles.formGrid}>
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label className={styles.label}>
                  Judul Kegiatan <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  className={styles.input}
                  placeholder="Contoh: Pengadaan Peralatan Kantor"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Majelis <span className={styles.required}>*</span>
                </label>
                <select
                  className={styles.select}
                  value={majelis}
                  onChange={(e) => setMajelis(e.target.value)}
                  required
                >
                  <option value="">Pilih Majelis</option>
                  {MAJELIS_LIST.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Kategori <span className={styles.required}>*</span>
                </label>
                <select
                  className={styles.select}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="">Pilih Kategori</option>
                  {CATEGORY_LIST.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label className={styles.label}>
                  Deskripsi Tujuan Pengadaan <span className={styles.required}>*</span>
                </label>
                <textarea
                  className={styles.textarea}
                  placeholder="Jelaskan tujuan dan manfaat pengadaan..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Daftar Barang</h2>
            <table className={styles.itemsTable}>
              <thead>
                <tr>
                  <th>Nama Barang</th>
                  <th style={{ width: "120px" }}>Jumlah</th>
                  <th style={{ width: "180px" }}>Harga Satuan</th>
                  <th style={{ width: "180px" }}>Total</th>
                  <th style={{ width: "60px" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <input
                        type="text"
                        className={styles.itemInput}
                        placeholder="Nama barang"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, "name", e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        className={styles.itemInput}
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, "quantity", parseInt(e.target.value) || 0)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        className={styles.itemInput}
                        min="0"
                        placeholder="0"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.id, "unitPrice", parseInt(e.target.value) || 0)}
                      />
                    </td>
                    <td>{formatCurrency(item.quantity * item.unitPrice)}</td>
                    <td>
                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                      >
                        <Trash2 style={{ width: "16px", height: "16px" }} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button type="button" className={styles.addItemButton} onClick={addItem}>
              <Plus />
              <span>Tambah Barang</span>
            </button>

            <div className={`${styles.totalSection} ${budgetExceeded ? styles.totalSectionError : ""}`}>
              <span className={styles.totalLabel}>Total Anggaran:</span>
              <span className={`${styles.totalAmount} ${budgetExceeded ? styles.totalAmountError : ""}`}>
                {formatCurrency(totalAmount)}
              </span>
            </div>

            {/* Hard Budget Limit Warning */}
            {selectedBudget && (
              <div className={`${styles.budgetStatus} ${budgetExceeded ? styles.budgetStatusError : styles.budgetStatusOk}`}>
                <AlertTriangle style={{ width: "14px", height: "14px", flexShrink: 0 }} />
                <span>
                  {budgetExceeded
                    ? `⛔ DITOLAK: Total pengajuan melebihi sisa anggaran ${majelis}. Sisa anggaran: ${formatCurrency(selectedBudget.remaining)}`
                    : `Sisa anggaran ${majelis}: ${formatCurrency(selectedBudget.remaining)}`}
                </span>
              </div>
            )}
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Dokumen Pendukung</h2>
            <div className={styles.fileUpload}>
              <label className={styles.label}>Upload Proposal atau Penawaran Harga (Opsional)</label>
              <input type="file" className={styles.fileInput} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" multiple />
            </div>
          </div>

          <div className={styles.actions}>
            <Link to="/pengajuan" className={`${styles.button} ${styles.cancelButton}`}>
              Batal
            </Link>
            <button
              type="button"
              className={`${styles.button} ${styles.draftButton}`}
              onClick={handleSaveDraft}
            >
              Simpan Draft
            </button>
            <button type="submit" className={`${styles.button} ${styles.submitButton}`}>
              Submit Pengajuan
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
