import { Building2, Home, FileText, Package, User, LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "~/components/ui/sidebar/sidebar";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "~/hooks/use-auth";
import styles from "./app-layout.module.css";

type AppLayoutProps = {
  children: React.ReactNode;
};

const menuItems = [
  { icon: Home, label: "Dashboard", href: "/" },
  { icon: FileText, label: "Daftar Pengajuan", href: "/pengajuan" },
  { icon: Package, label: "Aset & Anggaran", href: "/aset" },
];

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <SidebarProvider defaultOpen={false}>
      <div className={styles.layout}>
        <Sidebar>
          <SidebarHeader>
            <div className={styles.logo}>
              <Building2 className={styles.logoIcon} />
              <span>Majelis-ERP</span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild isActive={location.pathname === item.href}>
                        <Link to={item.href}>
                          <item.icon className={styles.menuIcon} />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <header className={styles.header}>
            <SidebarTrigger />
            <div className={styles.userSection}>
              {user ? (
                <>
                  <div>
                    <div className={styles.userName}>{user.name}</div>
                    <div className={styles.userRole}>{user.roleLabel}{user.majelis ? ` – ${user.majelis}` : ""}</div>
                  </div>
                  <button className={styles.logoutButton} onClick={handleLogout} title="Keluar">
                    <LogOut className={styles.menuIcon} />
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <div className={styles.userName}>Tamu</div>
                    <div className={styles.userRole}>Belum masuk</div>
                  </div>
                  <User className={styles.menuIcon} />
                </>
              )}
            </div>
          </header>
          {children}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
