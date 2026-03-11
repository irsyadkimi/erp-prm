export type UserRole = "pic_majelis" | "ketua_majelis" | "prm" | "sekretaris" | "admin";

export type UserProfile = {
  id: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  majelis?: string;
  avatar?: string;
};

export const MOCK_USERS: UserProfile[] = [
  {
    id: "U001",
    name: "Ahmad Fauzi",
    role: "pic_majelis",
    roleLabel: "PIC Majelis",
    majelis: "Majelis Pendidikan Dasar dan Menengah",
  },
  {
    id: "U002",
    name: "Siti Nurhaliza",
    role: "pic_majelis",
    roleLabel: "PIC Majelis",
    majelis: "Majelis Tabligh",
  },
  {
    id: "U003",
    name: "dr. Aminah Sari",
    role: "pic_majelis",
    roleLabel: "PIC Majelis",
    majelis: "Majelis Kesehatan",
  },
  {
    id: "U004",
    name: "Ir. Bambang Sutrisno",
    role: "pic_majelis",
    roleLabel: "PIC Majelis",
    majelis: "Majelis Ekonomi",
  },
  {
    id: "U005",
    name: "Dr. Muhammad Ridwan",
    role: "ketua_majelis",
    roleLabel: "Ketua Majelis",
    majelis: "Majelis Tabligh",
  },
  {
    id: "U006",
    name: "H. Abdul Malik",
    role: "prm",
    roleLabel: "Ketua PRM",
    majelis: undefined,
  },
  {
    id: "U007",
    name: "Hj. Fatimah Zahra",
    role: "sekretaris",
    roleLabel: "Sekretaris",
    majelis: undefined,
  },
  {
    id: "U008",
    name: "Admin Sistem",
    role: "admin",
    roleLabel: "Administrator",
    majelis: undefined,
  },
];

/** Which majelis can an approver see in asset inventory */
export function canSeeAllMajelis(role: UserRole): boolean {
  return role === "prm" || role === "admin" || role === "sekretaris";
}
