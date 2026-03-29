import ExcelJS from 'exceljs';
import { BankInfo, Transaction } from '@/lib/types';

export async function downloadExcel(transactions: Transaction[], bankInfo: BankInfo) {
  const workbook = new ExcelJS.Workbook();
  const s = bankInfo.symbol;
  
  // Transactions Sheet
  const worksheet = workbook.addWorksheet('Transactions');
  worksheet.columns = [
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Description', key: 'description', width: 45 },
    { header: 'Type', key: 'type', width: 10 },
    { header: `Amount (${s})`, key: 'amount', width: 14 },
    { header: `Balance (${s})`, key: 'balance', width: 14 },
    { header: 'Category', key: 'category', width: 25 },
    { header: 'Notes', key: 'notes', width: 30 },
    { header: 'Bank', key: 'bank', width: 16 }
  ];

  // Styling header
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE9ECEF' }
  };

  transactions.forEach(t => {
    worksheet.addRow({
      date: t.date || '',
      description: t.description || '',
      type: t.type || '',
      amount: Number(t.amount.toFixed(2)),
      balance: t.balance ? Number(t.balance.toFixed(2)) : '',
      category: t.category || '',
      notes: t.notes || '',
      bank: bankInfo.bank || ''
    });
  });

  // Summary Sheet
  const summarySheet = workbook.addWorksheet('Summary');
  const categories: Record<string, { total: number; count: number }> = {};
  
  transactions.forEach(t => {
    if (!categories[t.category]) categories[t.category] = { total: 0, count: 0 };
    if (t.type.toLowerCase() === 'debit') categories[t.category].total += t.amount;
    categories[t.category].count++;
  });

  summarySheet.columns = [
    { header: 'Category', key: 'cat', width: 30 },
    { header: `Total Spent (${s})`, key: 'total', width: 18 },
    { header: 'Transactions', key: 'count', width: 14 }
  ];
  summarySheet.getRow(1).font = { bold: true };

  Object.entries(categories)
    .sort((a, b) => b[1].total - a[1].total)
    .forEach(([k, v]) => {
      summarySheet.addRow({
        cat: k,
        total: Number(v.total.toFixed(2)),
        count: v.count
      });
    });

  // Generate and Download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const fileName = `DocFlow_${bankInfo.bank.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.URL.revokeObjectURL(url);
}
