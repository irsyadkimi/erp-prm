import React from "react";
import type { Route } from "./+types/login";
import { useNavigate } from "react-router";
import { Building2, CheckCircle, LogIn } from "lucide-react";
import type { UserProfile } from "~/data/auth";
import { loadUsers } from "~/data/users";
import { useAuth } from "~/hooks/use-auth";
import styles from "./login.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Login - Majelis-ERP" },
    { name: "description", content: "Masuk ke sistem ERP Majelis PRM" },
  ];
}

const ROLE_ORDER = ["pic_majelis", "ketua_majelis", "prm", "sekretaris", "admin"] as const;
const ROLE_SECTION_LABELS: Record<string, string> = {
  pic_majelis: "PIC Majelis",
  ketua_majelis: "Ketua Majelis",
  prm: "Pimpinan",
  sekretaris: "Sekretaris & Keuangan",
  admin: "Administrator",
};

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = React.useState<UserProfile | null>(null);
  const [allUsers, setAllUsers] = React.useState<UserProfile[]>([]);

  React.useEffect(() => {
    setAllUsers(loadUsers());
  }, []);

  React.useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  const handleLogin = () => {
    if (!selected) return;
    login(selected);
    navigate("/");
  };

  const grouped = ROLE_ORDER.map((role) => ({
    role,
    label: ROLE_SECTION_LABELS[role],
    users: allUsers.filter((u) => u.role === role),
  })).filter((g) => g.users.length > 0);

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <Building2 className={styles.logoIcon} />
          <span className={styles.logoText}>Majelis-ERP</span>
        </div>

        <h1 className={styles.title}>Masuk ke Sistem</h1>
        <p className={styles.subtitle}>Pilih akun sesuai peran Anda</p>

        <span className={styles.label}>Pilih Pengguna</span>
        <div className={styles.userGrid}>
          {grouped.map((group) => (
            <React.Fragment key={group.role}>
              <div className={styles.roleSection}>{group.label}</div>
              {group.users.map((u) => {
                const initials = u.name
                  .split(" ")
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase();
                const isSelected = selected?.id === u.id;
                return (
                  <button
                    key={u.id}
                    className={`${styles.userCard} ${isSelected ? styles.selected : ""}`}
                    onClick={() => setSelected(u)}
                    type="button"
                  >
                    <div className={styles.userAvatar}>{initials}</div>
                    <div className={styles.userInfo}>
                      <div className={styles.userName}>{u.name}</div>
                      <div className={styles.userRole}>{u.roleLabel}</div>
                      {u.majelis && <div className={styles.userMajelis}>{u.majelis}</div>}
                    </div>
                    {isSelected && <CheckCircle className={styles.checkIcon} />}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>

        <button className={styles.loginButton} onClick={handleLogin} disabled={!selected}>
          <LogIn style={{ width: "20px", height: "20px" }} />
          <span>Masuk</span>
        </button>

        <p className={styles.note}>
          * Demo: pilih akun untuk mensimulasikan akses berdasarkan peran
        </p>
      </div>
    </div>
  );
}
