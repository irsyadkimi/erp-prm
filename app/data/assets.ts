export type Asset = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  majelis: string;
  acquisitionDate: string;
  proposalId: string;
  condition: "baik" | "rusak ringan" | "rusak berat";
};

export const mockAssets: Asset[] = [
  {
    id: "A001",
    name: "Sound System TOA",
    category: "Perlengkapan Dakwah",
    quantity: 1,
    unitPrice: 12000000,
    totalValue: 12000000,
    majelis: "Majelis Tabligh",
    acquisitionDate: "2024-01-13",
    proposalId: "P002",
    condition: "baik",
  },
  {
    id: "A002",
    name: "Proyektor Epson EB-X06",
    category: "Perlengkapan Dakwah",
    quantity: 1,
    unitPrice: 5500000,
    totalValue: 5500000,
    majelis: "Majelis Tabligh",
    acquisitionDate: "2024-01-13",
    proposalId: "P002",
    condition: "baik",
  },
  {
    id: "A003",
    name: "Layar Proyektor 100 inch",
    category: "Perlengkapan Dakwah",
    quantity: 1,
    unitPrice: 1500000,
    totalValue: 1500000,
    majelis: "Majelis Tabligh",
    acquisitionDate: "2024-01-13",
    proposalId: "P002",
    condition: "baik",
  },
  {
    id: "A004",
    name: "Cat Tembok Avian 25kg",
    category: "Material Bangunan",
    quantity: 10,
    unitPrice: 350000,
    totalValue: 3500000,
    majelis: "Majelis Kesehatan",
    acquisitionDate: "2024-01-07",
    proposalId: "P003",
    condition: "baik",
  },
];
