export interface CryptoOption {
  name: string;
  price: number;
}

export interface CryptoEntry {
  name: string;
  amount: number;
  currentPrice: number;
}

export interface AssetTotals {
  cash: number;
  crypto: number;
  jewelry: number;
  realEstate: number;
  investmentFund: number;
  stock: number;
}

export interface ZakatSnapshot {
  date: string;
  dateFormatted: string;
  totals: AssetTotals;
  grandTotal: number;
  totalAssets: number;  // What you own
  totalLiabilities: number;  // What you owe
  zakatStatus: string;
  zakatAmount: number;
  nisabThreshold: number;
  goldPricePerGram: number;
  cryptoBreakdown?: CryptoEntry[];
}

export const CRYPTO_OPTIONS: CryptoOption[] = [
  { name: "Dogecoin", price: 0.20 },
  { name: "Bitcoin", price: 114488.56 },
  { name: "Ethereum", price: 4138.63 },
  { name: "BNB", price: 1144.61 },
  { name: "Tether", price: 1.00 },
  { name: "XRP", price: 2.64 },
  { name: "Solana", price: 200.99 },
  { name: "Cardano", price: 0.67 },
  { name: "TRON", price: 0.30 },
  { name: "Avalanche", price: 20.43 },
];

export const GOLD_PRICE_85_GRAMS = 10970.10;
export const GOLD_PRICE_PER_GRAM = 129.06;
export const ZAKAT_RATE = 0.0257;
