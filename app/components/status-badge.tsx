import type { ProposalStatus } from "~/data/proposals";
import styles from "./status-badge.module.css";
import classNames from "classnames";

type StatusBadgeProps = {
  /**
   * The status of the proposal
   * @important
   */
  status: ProposalStatus;
  className?: string;
};

const statusLabels: Record<ProposalStatus, string> = {
  draft: "Draft",
  pending_ketua: "Pending Ketua Majelis",
  pending_prm: "Pending PRM",
  pending_sekretaris: "Pending Sekretaris",
  approved: "Disetujui",
  cair: "Dana Cair",
  lpj_submitted: "LPJ Disubmit",
  completed: "Selesai",
  rejected: "Ditolak",
  revision: "Revisi",
};

const statusStyles: Record<ProposalStatus, string> = {
  draft: styles.draft,
  pending_ketua: styles.pending,
  pending_prm: styles.pending,
  pending_sekretaris: styles.pending,
  approved: styles.approved,
  cair: styles.cair,
  lpj_submitted: styles.lpj,
  completed: styles.completed,
  rejected: styles.rejected,
  revision: styles.revision,
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={classNames(styles.badge, statusStyles[status], className)}>
      <span className={styles.dot} />
      {statusLabels[status]}
    </span>
  );
}
