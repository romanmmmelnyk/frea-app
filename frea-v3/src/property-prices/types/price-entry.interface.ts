export interface PriceEntry {
  average: number;
  updatedAt: string;
  source: string;
}

export interface PostcodePriceData {
  rent?: PriceEntry;
  sale?: PriceEntry;
}
