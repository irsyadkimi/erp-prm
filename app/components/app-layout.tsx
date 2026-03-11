import {
  Building2,
  Home,
  FileText,
  Package,
  CheckSquare,
  Banknote,
  PieChart,
  Shield,
  LogOut,
  User,
  Truck,
} from "lucide-react";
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
import type { UserRole } from "~/data/auth";
import { mockProposals } from "~/data/proposals";
import styles from "./app-layout.module.css";

type AppLayoutProps = {
  children: React.ReactNode;
};

type MenuItem = {
  icon: React.ElementType;
  label: string;
  href: string;
  roles?: UserRole[];
  /** Which proposal statuses count as a "pending" notification for this item */
  notifStatuses?: string[];
};

const ALL_MENU_ITEMS: MenuItem[] = [
  { icon: Home, label: "Dashboard", href: "/" },
  { icon: FileText, label: "Pengajuan", href: "/pengajuan" },
  {
    icon: CheckSquare,
    label: "Persetujuan",
    href: "/approval",
    roles: ["ketua_majelis", "prm", "admin"],
    notifStatuses: ["pending_ketua", "pending_prm"],
  },
  {
    icon: Banknote,
    label: "Pencairan Dana",
    href: "/disbursement",
    roles: ["sekretaris", "admin"],
    notifStatuses: ["ready_for_disbursement"],
  },
  { icon: PieChart, label: "Budget", href: "/budget" },
  { icon: Package, label: "Aset", href: "/aset" },
  { icon: Truck, label: "Vendor", href: "/vendor" },
  {
    icon: Shield,
    label: "Admin",
    href: "/admin",
    roles: ["admin"],
  },
];

function getMenuItems(role: UserRole | undefined): MenuItem[] {
  if (!role) return ALL_MENU_ITEMS.filter((m) => !m.roles);
  return ALL_MENU_ITEMS.filter((m) => !m.roles || m.roles.includes(role));
}

function getNotifCount(item: MenuItem, role: UserRole | undefined, majelis: string | undefined): number {
  if (!item.notifStatuses || !role) return 0;
  const relevant = mockProposals.filter((p) => item.notifStatuses!.includes(p.status));
  if (role === "ketua_majelis") {
    return relevant.filter((p) => p.majelis === majelis && p.status === "pending_ketua").length;
  }
  if (role === "prm") {
    return relevant.filter((p) => p.status === "pending_prm").length;
  }
  if (role === "sekretaris") {
    return relevant.filter((p) => p.status === "ready_for_disbursement").length;
  }
  return 0;
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menuItems = getMenuItems(user?.role);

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
                  {menuItems.map((item) => {
                    const notifCount = getNotifCount(item, user?.role, user?.majelis);
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          asChild
                          isActive={
                            item.href === "/"
                              ? location.pathname === "/"
                              : location.pathname.startsWith(item.href)
                          }
                        >
                          <Link to={item.href}>
                            <item.icon className={styles.menuIcon} />
                            <span className={styles.menuItemInner}>
                              <span>{item.label}</span>
                              {notifCount > 0 && (
                                <span className={styles.notifBadge}>{notifCount}</span>
                              )}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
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
                    <div className={styles.userRole}>
                      {user.roleLabel}
                      {user.majelis ? ` – ${user.majelis}` : ""}
                    </div>
                  </div>
                  <button
                    className={styles.logoutButton}
                    onClick={handleLogout}
                    title="Keluar"
                  >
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
