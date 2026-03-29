import React from 'react';
import { CATEGORY_COLORS } from './CategorySummary';
import { Transaction } from '@/lib/types';

interface TransactionTableProps {
  transactions: Transaction[];
  onUpdate?: (idx: number, updates: Partial<Transaction>) => void;
  symbol?: string;
}

export default function TransactionTable({ transactions, onUpdate, symbol = '£' }: TransactionTableProps) {
  const [editingIdx, setEditingIdx] = React.useState<number | null>(null);
  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden mb-5 overflow-x-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
      <table className="w-full border-collapse text-[12.5px]">
        <thead className="bg-surface2 border-b border-border">
          <tr>
            {['Date', 'Merchant / Description', 'Type', 'Amount', 'Balance', 'Category'].map(h => (
              <th key={h} className="font-mono font-medium text-[10px] tracking-[0.5px] text-muted p-[12px_14px] text-left uppercase whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.map((t, idx) => {
            const color = CATEGORY_COLORS[t.category] || '#666';
            const isDebit = t.type.toLowerCase() === 'debit';
            const isEditing = editingIdx === idx;
            
            return (
              <tr key={`${t.date}-${t.description}-${idx}`} className="hover:bg-white/[0.015] border-b border-border last:border-b-0 group/row">
                <td className="p-[11px_14px] font-mono text-[11px] text-muted whitespace-nowrap">{t.date || '—'}</td>
                
                {/* Description Column */}
                <td className="p-[11px_14px]">
                  {isEditing ? (
                    <input
                      className="w-full bg-surface2 border border-accent/30 rounded px-2 py-1 text-[13px] font-sans outline-none"
                      value={t.description}
                      onChange={(e) => onUpdate?.(idx, { description: e.target.value })}
                    />
                  ) : (
                    <div 
                      className="font-medium text-[13px] cursor-pointer hover:text-accent/80"
                      onClick={() => setEditingIdx(idx)}
                    >
                      {t.description || '—'}
                      {t.notes && <div className="text-[10px] text-muted mt-0.5">{t.notes}</div>}
                    </div>
                  )}
                </td>

                <td className="p-[11px_14px] font-mono text-[10px] text-muted whitespace-nowrap">{t.type || '—'}</td>
                
                {/* Amount Column */}
                <td className={`p-[11px_14px] font-mono ${isDebit ? 'text-[#ff6b6b]' : 'text-accent2'}`}>
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <span>{isDebit ? '−' : '+'}{symbol}</span>
                      <input
                        type="number"
                        step="0.01"
                        className="w-20 bg-surface2 border border-accent/30 rounded px-2 py-1 text-[11px] font-mono outline-none"
                        value={Math.abs(t.amount)}
                        onChange={(e) => onUpdate?.(idx, { amount: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  ) : (
                    <div 
                      className="cursor-pointer hover:text-accent/80"
                      onClick={() => setEditingIdx(idx)}
                    >
                      {isDebit ? '−' : '+'}{symbol}{Math.abs(t.amount).toFixed(2)}
                    </div>
                  )}
                </td>

                <td className="p-[11px_14px] font-mono text-[11px] text-muted whitespace-nowrap">
                  {t.balance ? `${symbol}${t.balance.toFixed(2)}` : '—'}
                </td>

                {/* Category Column */}
                <td className="p-[11px_14px]">
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <select
                        className="bg-surface2 border border-accent/30 rounded px-2 py-1 text-[11px] font-mono outline-none"
                        value={t.category}
                        onChange={(e) => {
                          onUpdate?.(idx, { category: e.target.value });
                        }}
                      >
                        {Object.keys(CATEGORY_COLORS).map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <button 
                        onClick={() => setEditingIdx(null)}
                        className="bg-accent/10 hover:bg-accent/20 text-accent text-[10px] px-2 py-1 rounded border border-accent/20"
                      >
                        Done
                      </button>
                    </div>
                  ) : (
                    <span 
                      onClick={() => setEditingIdx(idx)}
                      className="inline-block px-2 py-0.5 rounded font-mono text-[10px] whitespace-nowrap border cursor-pointer hover:border-accent/60 transition-colors"
                      style={{ 
                        background: `${color}18`, 
                        color: color, 
                        borderColor: `${color}30` 
                      }}
                    >
                      {t.category || 'Other'}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
