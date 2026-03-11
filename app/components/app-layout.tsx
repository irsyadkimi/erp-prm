import { Building2, Home, FileText, Package, User } from "lucide-react";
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
import { Link, useLocation } from "react-router";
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

  return (
    <SidebarProvider>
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
              <div>
                <div className={styles.userName}>Ahmad Fauzi</div>
                <div className={styles.userRole}>PIC Majelis Pendidikan</div>
              </div>
              <User className={styles.menuIcon} />
            </div>
          </header>
          {children}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
