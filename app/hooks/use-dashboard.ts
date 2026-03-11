import type { UserProfile } from "~/data/auth";
import { mockProposals } from "~/data/proposals";
import { mockBudgets } from "~/data/budgets";

/**
 * Statuses that count as "waiting for action" per role.
 * - Sekretaris: ready_for_disbursement (not a typical approval role)
 * - Admin: monitoring only — no pending queue
 */
function getPendingStatuses(role: UserProfile["role"]): string[] {
  switch (role) {
    case "ketua_majelis":
      return ["pending_ketua"];
    case "prm":
      return ["pending_prm"];
    case "sekretaris":
      return ["ready_for_disbursement"];
    case "pic_majelis":
    case "admin":
    default:
      return [];
  }
}

/** Filter proposals visible to the current user based on role scope */
function getVisibleProposals(user: UserProfile) {
  if (user.role === "pic_majelis") {
    // PIC only sees their own submissions
    return mockProposals.filter((p) => p.picId === user.id);
  }
  if (user.role === "ketua_majelis") {
    // Ketua sees all proposals in their majelis
    return mockProposals.filter((p) => p.majelis === user.majelis);
  }
  // prm, sekretaris, admin see all
  return mockProposals;
}

/** Filter budgets visible to the current user */
function getVisibleBudgets(user: UserProfile) {
  if (user.role === "pic_majelis" || user.role === "ketua_majelis") {
    return mockBudgets.filter((b) => b.majelis === user.majelis);
  }
  return mockBudgets;
}

/** Pending link target for navigating from dashboard */
export function pendingLinkFor(role: UserProfile["role"]): string {
  switch (role) {
    case "ketua_majelis":
      return "/approval?status=pending_ketua";
    case "prm":
      return "/approval?status=pending_prm";
    case "sekretaris":
      return "/disbursement";
    default:
      return "/pengajuan";
  }
}

/** Label for the "pending" stat card per role */
export function pendingLabelFor(role: UserProfile["role"]): string {
  switch (role) {
    case "ketua_majelis":
    case "prm":
      return "Menunggu Persetujuan";
    case "sekretaris":
      return "Siap Dicairkan";
    default:
      return "Dalam Proses";
  }
}

export function useDashboard(user: UserProfile | null) {
  const proposals = user ? getVisibleProposals(user) : [];
  const budgets = user ? getVisibleBudgets(user) : mockBudgets;
  const pendingStatuses = user ? getPendingStatuses(user.role) : [];

  const totalProposals = proposals.length;
  const pendingApprovals = proposals.filter((p) =>
    pendingStatuses.includes(p.status),
  ).length;
  const completedProposals = proposals.filter(
    (p) => p.status === "closed" || p.status === "accounted",
  ).length;

  const totalBudget = budgets.reduce((sum, b) => sum + b.totalAllocated, 0);
  const usedBudget = budgets.reduce((sum, b) => sum + b.used, 0);
  const remainingBudget = totalBudget - usedBudget;

  // Show pending task panel for roles that have an approval/disbursement queue
  const hasPendingQueue = pendingStatuses.length > 0;
  const pendingTasks = hasPendingQueue
    ? proposals.filter((p) => pendingStatuses.includes(p.status))
    : [];

  const recentActivities = proposals.slice(0, 5);

  const chartData = budgets.map((budget) => ({
    name: budget.majelis.replace("Majelis ", ""),
    Terpakai: budget.used,
    Sisa: budget.remaining,
  }));

  /** Remaining budget per majelis with low-budget warning flag */
  const remainingByMajelis = budgets.map((b) => ({
    majelis: b.majelis,
    remaining: b.remaining,
    totalAllocated: b.totalAllocated,
    pct: b.totalAllocated > 0 ? Math.round((b.remaining / b.totalAllocated) * 100) : 0,
    isLow:
      b.totalAllocated > 0
        ? (b.remaining / b.totalAllocated) * 100 < 20
        : false,
  }));

  return {
    totalProposals,
    pendingApprovals,
    completedProposals,
    remainingBudget,
    totalBudget,
    recentActivities,
    pendingTasks,
    hasPendingQueue,
    chartData,
    remainingByMajelis,
    budgets,
  };
}
