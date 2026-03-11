import React from "react";
import type { Route } from "./+types/admin";
import { useNavigate } from "react-router";
import {
  Shield,
  Plus,
  Pencil,
  Trash2,
  UserCheck,
  X,
  Save,
  Users,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "~/hooks/use-auth";
import { useUsers } from "~/hooks/use-users";
import { ALL_MAJELIS, ROLE_LABELS } from "~/data/users";
import type { UserRole, UserProfile } from "~/data/auth";
import { AppLayout } from "~/components/app-layout";
import styles from "./admin.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Admin Settings - Majelis-ERP" },
    { name: "description", content: "Manajemen pengguna dan pengaturan sistem" },
  ];
}

const MANAGEABLE_ROLES: UserRole[] = [
  "sekretaris",
  "pic_majelis",
  "ketua_majelis",
  "prm",
];

const ROLES_NEEDING_MAJELIS: UserRole[] = ["pic_majelis", "ketua_majelis"];

type FormState = {
  name: string;
  role: UserRole;
  majelis: string;
};

const EMPTY_FORM: FormState = { name: "", role: "sekretaris", majelis: "" };

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { users, createUser, editUser, removeUser } = useUsers();

  const [filterRole, setFilterRole] = React.useState<string>("all");
  const [filterMajelis, setFilterMajelis] = React.useState<string>("all");
  const [showForm, setShowForm] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<FormState>(EMPTY_FORM);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [error, setError] = React.useState("");

  // Guard: admin only
  React.useEffect(() => {
    if (user && user.role !== "admin") navigate("/");
    if (!user) navigate("/login");
  }, [user, navigate]);

  const needsMajelis = ROLES_NEEDING_MAJELIS.includes(form.role);

  const filteredUsers = users.filter((u) => {
    if (filterRole !== "all" && u.role !== filterRole) return false;
    if (filterMajelis !== "all" && u.majelis !== filterMajelis) return false;
    return true;
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  };

  const openEdit = (u: UserProfile) => {
    setEditingId(u.id);
    setForm({ name: u.name, role: u.role, majelis: u.majelis ?? "" });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setError("");
  };

  const handleRoleChange = (role: UserRole) => {
    setForm((f) => ({
      ...f,
      role,
      majelis: ROLES_NEEDING_MAJELIS.includes(role) ? f.majelis : "",
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setError("Nama tidak boleh kosong."); return; }
    if (needsMajelis && !form.majelis) { setError("Pilih majelis terlebih dahulu."); return; }

    const payload: Omit<UserProfile, "id"> = {
      name: form.name.trim(),
      role: form.role,
      roleLabel: ROLE_LABELS[form.role],
      majelis: needsMajelis ? form.majelis : undefined,
    };

    if (editingId) {
      editUser(editingId, payload);
    } else {
      createUser(payload);
    }
    closeForm();
  };

  const confirmDelete = (id: string) => setDeleteId(id);
  const handleDelete = () => {
    if (deleteId) removeUser(deleteId);
    setDeleteId(null);
  };

  const deletingUser = users.find((u) => u.id === deleteId);

  // Stats
  const totalUsers = users.length;
  const sekretarisCount = users.filter((u) => u.role === "sekretaris").length;
  const majelisWithSekretaris = new Set(
    users.filter((u) => u.role === "sekretaris" && u.majelis).map((u) => u.majelis)
  ).size;

  if (!user || user.role !== "admin") return null;

  return (
    <AppLayout>
      <div className={styles.page}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <div className={styles.pageTitle}>
            <Shield className={styles.pageTitleIcon} />
            <div>
              <h1 className={styles.heading}>Admin Settings</h1>
              <p className={styles.subheading}>Manajemen pengguna sistem ERP Majelis</p>
            </div>
          </div>
          <button className={styles.btnPrimary} onClick={openCreate}>
            <Plus style={{ width: 16, height: 16 }} />
            Tambah Pengguna
          </button>
        </div>

        {/* Stats */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{totalUsers}</div>
            <div className={styles.statLabel}>Total Pengguna</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{sekretarisCount}</div>
            <div className={styles.statLabel}>Sekretaris Terdaftar</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{majelisWithSekretaris}</div>
            <div className={styles.statLabel}>Majelis Punya Sekretaris</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{ALL_MAJELIS.length - majelisWithSekretaris}</div>
            <div className={styles.statLabel}>Majelis Belum Ada Sekretaris</div>
          </div>
        </div>

        {/* Majelis Coverage */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <UserCheck style={{ width: 18, height: 18 }} />
            Sekretaris per Majelis
          </h2>
          <div className={styles.majelisGrid}>
            {ALL_MAJELIS.map((m) => {
              const seks = users.filter((u) => u.role === "sekretaris" && u.majelis === m);
              const hasSek = seks.length > 0;
              return (
                <div
                  key={m}
                  className={`${styles.majelisCard} ${hasSek ? styles.majelisCardOk : styles.majelisCardEmpty}`}
                >
                  <div className={styles.majelisCardName}>{m}</div>
                  {hasSek ? (
                    <div className={styles.majelisSekList}>
                      {seks.map((s) => (
                        <span key={s.id} className={styles.majelisSekName}>{s.name}</span>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.majelisEmpty}>
                      <AlertCircle style={{ width: 14, height: 14 }} />
                      Belum ada sekretaris
                    </div>
                  )}
                  <button
                    className={styles.btnAddSekretaris}
                    onClick={() => {
                      setEditingId(null);
                      setForm({ name: "", role: "sekretaris", majelis: m });
                      setError("");
                      setShowForm(true);
                    }}
                  >
                    <Plus style={{ width: 13, height: 13 }} />
                    Tambah Sekretaris
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Table */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <Users style={{ width: 18, height: 18 }} />
            Daftar Pengguna
          </h2>

          {/* Filters */}
          <div className={styles.filterBar}>
            <select
              className={styles.select}
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">Semua Role</option>
              {MANAGEABLE_ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
              <option value="prm">Ketua PRM</option>
              <option value="admin">Administrator</option>
            </select>
            <select
              className={styles.select}
              value={filterMajelis}
              onChange={(e) => setFilterMajelis(e.target.value)}
            >
              <option value="all">Semua Majelis</option>
              {ALL_MAJELIS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Role</th>
                  <th>Majelis</th>
                  <th style={{ textAlign: "right" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={4} className={styles.emptyRow}>Tidak ada pengguna.</td>
                  </tr>
                )}
                {filteredUsers.map((u) => {
                  const initials = u.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className={styles.userCell}>
                          <div className={styles.avatar}>{initials}</div>
                          <span className={styles.userName}>{u.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`${styles.roleBadge} ${styles[`role_${u.role}`]}`}>
                          {u.roleLabel}
                        </span>
                      </td>
                      <td className={styles.majelisCell}>{u.majelis ?? "—"}</td>
                      <td>
                        <div className={styles.actionBtns}>
                          <button
                            className={styles.btnIcon}
                            onClick={() => openEdit(u)}
                            title="Edit"
                          >
                            <Pencil style={{ width: 15, height: 15 }} />
                          </button>
                          {u.role !== "admin" && (
                            <button
                              className={`${styles.btnIcon} ${styles.btnIconDanger}`}
                              onClick={() => confirmDelete(u.id)}
                              title="Hapus"
                            >
                              <Trash2 style={{ width: 15, height: 15 }} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className={styles.overlay} onClick={closeForm}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingId ? "Edit Pengguna" : "Tambah Pengguna Baru"}
              </h3>
              <button className={styles.btnClose} onClick={closeForm}>
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Nama Lengkap</label>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="contoh: Hj. Fatimah Zahra"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Role</label>
                <select
                  className={styles.select}
                  value={form.role}
                  onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                >
                  {MANAGEABLE_ROLES.map((r) => (
                    <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                  ))}
                </select>
              </div>

              {needsMajelis && (
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Majelis</label>
                  <select
                    className={styles.select}
                    value={form.majelis}
                    onChange={(e) => setForm((f) => ({ ...f, majelis: e.target.value }))}
                  >
                    <option value="">— Pilih Majelis —</option>
                    {ALL_MAJELIS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              )}

              {error && (
                <div className={styles.formError}>
                  <AlertCircle style={{ width: 14, height: 14 }} />
                  {error}
                </div>
              )}

              <div className={styles.formActions}>
                <button type="button" className={styles.btnSecondary} onClick={closeForm}>
                  Batal
                </button>
                <button type="submit" className={styles.btnPrimary}>
                  <Save style={{ width: 15, height: 15 }} />
                  {editingId ? "Simpan Perubahan" : "Buat Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className={styles.overlay} onClick={() => setDeleteId(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Hapus Pengguna</h3>
              <button className={styles.btnClose} onClick={() => setDeleteId(null)}>
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>
            <div className={styles.deleteBody}>
              <p>
                Hapus akun <strong>{deletingUser?.name}</strong> ({deletingUser?.roleLabel})?
                Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className={styles.formActions}>
              <button className={styles.btnSecondary} onClick={() => setDeleteId(null)}>
                Batal
              </button>
              <button className={styles.btnDanger} onClick={handleDelete}>
                <Trash2 style={{ width: 15, height: 15 }} />
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
