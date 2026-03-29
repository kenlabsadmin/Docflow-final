import React from 'react';
import CategorySummary from './CategorySummary';
import TransactionTable from './TransactionTable';
import { BankInfo, Transaction } from '@/lib/types';

interface ResultsPanelProps {
  transactions: Transaction[];
  bankInfo: BankInfo;
  onDownload: () => void;
  onReset: () => void;
  onUpdateBankInfo?: (updates: Partial<BankInfo>) => void;
  onUpdateTransaction?: (idx: number, updates: Partial<Transaction>) => void;
  isProcessing?: boolean;
}

export default function ResultsPanel({ 
  transactions, 
  bankInfo, 
  onDownload, 
  onReset,
  onUpdateBankInfo,
  onUpdateTransaction,
  isProcessing = false
}: ResultsPanelProps) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 20;

  // Group transactions by category for the summary (always use all transactions)
  const categories = transactions.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = { amount: 0, count: 0 };
    if (t.type.toLowerCase() === 'debit') acc[t.category].amount += t.amount;
    acc[t.category].count++;
    return acc;
  }, {} as Record<string, { amount: number; count: number }>);

  // Pagination logic
  const totalPages = Math.ceil(transactions.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedTransactions = transactions.slice(startIndex, startIndex + PAGE_SIZE);

  // Reset page when transactions length changes (e.g. new file)
  React.useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [transactions.length, totalPages, currentPage]);

  return (
    <div className="animate-fade-up [animation-delay:0.2s]">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <h2 className="font-syne font-extrabold text-xl flex items-center gap-3">
          Extracted <span className="text-accent">{transactions.length}</span> transactions
          {isProcessing && (
            <span className="flex items-center gap-2 text-[11px] font-sans font-normal text-accent bg-accent/10 px-2.5 py-1 rounded-full animate-pulse border border-accent/20">
              <span className="w-1.5 h-1.5 bg-accent rounded-full animate-ping" />
              Processing more...
            </span>
          )}
        </h2>
        <div className="flex gap-3 flex-wrap">
          <div className="font-mono text-[11px] bg-surface2 border border-border px-3 py-1.5 rounded-md color-muted">
            Bank: <span className="text-foreground">{bankInfo.bank}</span>
          </div>
          <div className="font-mono text-[11px] bg-surface2 border border-border px-3 py-1.5 rounded-md color-muted">
            Period: <span className="text-foreground">{bankInfo.period}</span>
          </div>
          <div className="flex items-center bg-surface2 border border-border rounded-md px-2 py-1">
            <select 
              className="bg-transparent border-none text-foreground font-mono text-[11px] outline-none cursor-pointer"
              value={bankInfo.currency}
              onChange={(e) => {
                const val = e.target.value;
                const symbols: any = { 'GBP': '£', 'USD': '$', 'EUR': '€' };
                onUpdateBankInfo?.({ currency: val, symbol: symbols[val] });
              }}
            >
              <option value="GBP">GBP (£)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div className="font-mono text-[11px] bg-surface2 border border-border px-3 py-1.5 rounded-md color-muted">
            Total out: <span className="text-foreground">{bankInfo.symbol}{bankInfo.totalOut.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <CategorySummary categories={categories} symbol={bankInfo.symbol} />
      
      <div className="mb-4 flex items-center justify-between">
        <div className="text-[11px] text-muted font-mono">
          Showing {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, transactions.length)} of {transactions.length}
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 px-3 rounded bg-surface2 border border-border text-[11px] hover:border-accent disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Prev
            </button>
            <span className="text-[11px] font-mono text-muted">page {currentPage} of {totalPages}</span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 px-3 rounded bg-surface2 border border-border text-[11px] hover:border-accent disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <TransactionTable 
        transactions={paginatedTransactions} 
        onUpdate={(idxOnPage, updates) => {
          const globalIdx = startIndex + idxOnPage;
          onUpdateTransaction?.(globalIdx, updates);
        }}
        symbol={bankInfo.symbol}
      />

      {totalPages > 1 && (
        <div className="mt-4 mb-6 flex items-center justify-center gap-2">
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 px-4 rounded-lg bg-surface2 border border-border text-[12px] hover:border-accent disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Previous Page
          </button>
          <div className="flex gap-1">
            {[...Array(totalPages)].map((_, i) => {
              const p = i + 1;
              // Only show a limited number of page buttons if many pages
              if (totalPages > 7 && Math.abs(p - currentPage) > 2 && p !== 1 && p !== totalPages) {
                if (Math.abs(p - currentPage) === 3) return <span key={p} className="text-muted text-[10px] self-end mb-1">...</span>;
                return null;
              }
              return (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-mono transition-all ${currentPage === p ? 'bg-accent text-background font-bold' : 'bg-surface2 border border-border hover:border-accent/50'}`}
                >
                  {p}
                </button>
              );
            })}
          </div>
          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 px-4 rounded-lg bg-surface2 border border-border text-[12px] hover:border-accent disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Next Page
          </button>
        </div>
      )}

      <div className="flex gap-3 flex-wrap mb-10">
        <button 
          onClick={onDownload}
          disabled={isProcessing}
          className="flex items-center gap-2 px-[22px] py-[13px] rounded-lg bg-accent text-background font-syne font-bold text-[13px] hover:bg-[#d8ff45] hover:-translate-y-px transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ⬇ {isProcessing ? 'Processing PDF...' : 'Download Excel'}
        </button>
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-[22px] py-[13px] rounded-lg bg-surface border border-border text-foreground font-syne font-bold text-[13px] hover:border-accent hover:text-accent transition-all"
        >
          ↩ Process another
        </button>
      </div>
    </div>
  );
}
