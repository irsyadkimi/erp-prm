export type Budget = {
  id: string;
  majelis: string;
  totalAllocated: number;
  used: number;
  remaining: number;
  period: string;
};

export const mockBudgets: Budget[] = [
  {
    id: "B001",
    majelis: "Majelis Pendidikan Dasar dan Menengah",
    totalAllocated: 150000000,
    used: 33750000,
    remaining: 116250000,
    period: "2024",
  },
  {
    id: "B002",
    majelis: "Majelis Tabligh",
    totalAllocated: 100000000,
    used: 19000000,
    remaining: 81000000,
    period: "2024",
  },
  {
    id: "B003",
    majelis: "Majelis Kesehatan",
    totalAllocated: 80000000,
    used: 11000000,
    remaining: 69000000,
    period: "2024",
  },
  {
    id: "B004",
    majelis: "Majelis Ekonomi",
    totalAllocated: 120000000,
    used: 0,
    remaining: 120000000,
    period: "2024",
  },
  {
    id: "B005",
    majelis: "Majelis Pemuda",
    totalAllocated: 75000000,
    used: 11250000,
    remaining: 63750000,
    period: "2024",
  },
  {
    id: "B006",
    majelis: "Majelis Sosial",
    totalAllocated: 90000000,
    used: 0,
    remaining: 90000000,
    period: "2024",
  },
];
