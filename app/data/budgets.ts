export type Budget = {
  id: string;
  majelis: string;
  totalAllocated: number;
  used: number;
  /**
   * Reserved = amount locked when a proposal reaches `pending_prm` approval
   * (budget is reserved on first approval, not at disbursement).
   * reserved + used ≤ totalAllocated
   */
  reserved: number;
  remaining: number;
  period: string;
};

export const mockBudgets: Budget[] = [
  {
    id: "B001",
    majelis: "Majelis Pendidikan Dasar dan Menengah",
    totalAllocated: 150000000,
    used: 33750000,
    reserved: 23000000, // P001 pending_ketua → reserved
    remaining: 93250000,
    period: "2026",
  },
  {
    id: "B002",
    majelis: "Majelis Tabligh",
    totalAllocated: 100000000,
    used: 19000000,
    reserved: 5500000, // P007 revision (still reserved until rejected)
    remaining: 75500000,
    period: "2026",
  },
  {
    id: "B003",
    majelis: "Majelis Kesehatan",
    totalAllocated: 80000000,
    used: 11000000,
    reserved: 0,
    remaining: 69000000,
    period: "2026",
  },
  {
    id: "B004",
    majelis: "Majelis Ekonomi",
    totalAllocated: 120000000,
    used: 0,
    reserved: 25500000, // P005 pending_prm
    remaining: 94500000,
    period: "2026",
  },
  {
    id: "B005",
    majelis: "Majelis Pemuda",
    totalAllocated: 75000000,
    used: 11250000,
    reserved: 0,
    remaining: 63750000,
    period: "2026",
  },
  {
    id: "B006",
    majelis: "Majelis Sosial",
    totalAllocated: 90000000,
    used: 0,
    reserved: 0,
    remaining: 90000000,
    period: "2026",
  },
];
