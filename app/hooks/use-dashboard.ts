import type { UserProfile } from "~/data/auth";
import { mockProposals } from "~/data/proposals";
import { mockBudgets } from "~/data/budgets";

/** Statuses that count as "waiting for approval" per role */
function getPendingStatuses(role: UserProfile["role"]) {
  switch (role) {
    case "ketua_majelis":
      return ["pending_ketua"] as const;
    case "prm":
      return ["pending_prm"] as const;
    case "sekretaris":
      return ["pending_sekretaris"] as const;
    case "admin":
    case "pic_majelis":
      return ["pending_ketua", "pending_prm", "pending_sekretaris"] as const;
    default:
      return [] as const;
  }
}

/** Filter proposals visible to the current user */
function getVisibleProposals(user: UserProfile) {
  if (user.role === "pic_majelis") {
    return mockProposals.filter((p) => p.majelis === user.majelis);
  }
  if (user.role === "ketua_majelis") {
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

export function useDashboard(user: UserProfile | null) {
  const proposals = user ? getVisibleProposals(user) : [];
  const budgets = user ? getVisibleBudgets(user) : mockBudgets;

  const pendingStatuses = user ? getPendingStatuses(user.role) : [];

  const totalProposals = proposals.length;
  const pendingApprovals = proposals.filter((p) =>
    (pendingStatuses as readonly string[]).includes(p.status),
  ).length;
  const completedProposals = proposals.filter((p) => p.status === "completed").length;

  const totalBudget = budgets.reduce((sum, b) => sum + b.totalAllocated, 0);
  const usedBudget = budgets.reduce((sum, b) => sum + b.used, 0);
  const remainingBudget = totalBudget - usedBudget;

  const recentActivities = proposals.slice(0, 5);

  const pendingTasks = proposals.filter((p) =>
    (pendingStatuses as readonly string[]).includes(p.status),
  );

  /** Role-aware chart data */
  const chartData = budgets.map((budget) => ({
    name: budget.majelis.replace("Majelis ", ""),
    Terpakai: budget.used,
    Sisa: budget.remaining,
  }));

  /** Remaining budget breakdown per majelis (for stat card drill-down) */
  const remainingByMajelis = budgets.map((b) => ({
    majelis: b.majelis,
    remaining: b.remaining,
    totalAllocated: b.totalAllocated,
    pct: b.totalAllocated > 0 ? Math.round((b.remaining / b.totalAllocated) * 100) : 0,
  }));

  return {
    totalProposals,
    pendingApprovals,
    completedProposals,
    remainingBudget,
    totalBudget,
    recentActivities,
    pendingTasks,
    chartData,
    remainingByMajelis,
    budgets,
  };
}
