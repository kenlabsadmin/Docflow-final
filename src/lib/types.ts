export interface Transaction {
  date: string;
  description: string;
  type: string;
  amount: number;
  balance: number;
  category: string;
  notes?: string;
}

export interface BankInfo {
  bank: string;
  period: string;
  totalOut: number;
  currency: string;
  symbol: string;
}
