/**
 * User store — wraps MOCK_USERS as seed data and persists runtime changes in localStorage.
 * This simulates a real backend user management system for demo purposes.
 */
import { MOCK_USERS, type UserProfile, type UserRole } from "./auth";

export type { UserProfile, UserRole };

const USERS_STORE_KEY = "majelis_erp_users";

/** All majelis names in the system */
export const ALL_MAJELIS = [
  "Majelis Pendidikan Dasar dan Menengah",
  "Majelis Tabligh",
  "Majelis Kesehatan",
  "Majelis Ekonomi",
  "Majelis Pemuda",
  "Majelis Sosial",
  "Majelis Wakaf",
  "Majelis Kader",
];

export const ROLE_LABELS: Record<UserRole, string> = {
  pic_majelis: "PIC Majelis",
  ketua_majelis: "Ketua Majelis",
  prm: "Ketua PRM",
  sekretaris: "Sekretaris",
  admin: "Administrator",
};

/** Load users from localStorage, seeding from MOCK_USERS if not yet initialized */
export function loadUsers(): UserProfile[] {
  try {
    const stored = localStorage.getItem(USERS_STORE_KEY);
    if (stored) return JSON.parse(stored) as UserProfile[];
  } catch {
    // ignore
  }
  // Seed from mock data
  saveUsers(MOCK_USERS);
  return MOCK_USERS;
}

export function saveUsers(users: UserProfile[]): void {
  try {
    localStorage.setItem(USERS_STORE_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

export function addUser(user: Omit<UserProfile, "id">): UserProfile {
  const users = loadUsers();
  const newUser: UserProfile = {
    ...user,
    id: `U${Date.now()}`,
  };
  saveUsers([...users, newUser]);
  return newUser;
}

export function updateUser(id: string, patch: Partial<Omit<UserProfile, "id">>): void {
  const users = loadUsers();
  saveUsers(users.map((u) => (u.id === id ? { ...u, ...patch } : u)));
}

export function deleteUser(id: string): void {
  const users = loadUsers();
  saveUsers(users.filter((u) => u.id !== id));
}
