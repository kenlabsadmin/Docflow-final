import React from 'react';

export const CATEGORY_COLORS: Record<string, string> = {
  'Travel & Transportation': '#3df5a0',
  'Meals & Eating Out': '#f5a03d',
  'Shopping & Clothing': '#f53d8f',
  'Groceries & Supermarkets': '#3d9df5',
  'Utilities & Bills': '#703df5',
  'Entertainment & Leisure': '#f5573d',
  'Health & Wellbeing': '#3df5e8',
  'Financial & Bank': '#9df53d',
  'Income / Credit': '#cf3df5',
  'Property & Maintenance': '#f5d63d',
  'Business Expenses': '#ff9f43',
  'Other': '#666666'
};

interface CategorySummaryProps {
  categories: Record<string, { amount: number; count: number }>;
  symbol?: string;
}

export default function CategorySummary({ categories, symbol = '£' }: CategorySummaryProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 mb-7">
      {Object.entries(categories)
        .sort((a, b) => b[1].amount - a[1].amount)
        .map(([name, data]) => {
          const color = CATEGORY_COLORS[name] || '#666';
          return (
            <div key={name} className="bg-surface border border-border rounded-xl p-[14px_16px]">
              <div className="text-[11px] text-muted mb-1.5 flex items-center">
                <span className="w-1.5 h-1.5 rounded-full mr-1.5" style={{ background: color }} />
                {name}
              </div>
              <div className="font-syne font-bold text-lg mb-1" style={{ color }}>
                {symbol}{data.amount.toFixed(2)}
              </div>
              <div className="font-mono text-[10px] text-muted">
                {data.count} transaction{data.count !== 1 ? 's' : ''}
              </div>
            </div>
          );
        })}
    </div>
  );
}
