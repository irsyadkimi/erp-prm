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
  submitted: "Diajukan",
  pending_ketua: "Menunggu Ketua",
  pending_prm: "Menunggu PRM",
  ready_for_disbursement: "Siap Dicairkan",
  funded: "Dana Dicairkan",
  purchased: "Sudah Dibeli",
  accounted: "Dipertanggungjawabkan",
  closed: "Selesai",
  rejected: "Ditolak",
  revision: "Perlu Revisi",
};

const statusStyles: Record<ProposalStatus, string> = {
  draft: styles.draft,
  submitted: styles.submitted,
  pending_ketua: styles.pending,
  pending_prm: styles.pending,
  ready_for_disbursement: styles.ready,
  funded: styles.funded,
  purchased: styles.purchased,
  accounted: styles.accounted,
  closed: styles.completed,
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
