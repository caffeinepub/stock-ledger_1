import type { LedgerEntry } from '@/backend';
import { getMonthName } from './date';

interface MonthData {
  [itemName: string]: {
    [day: number]: LedgerEntry;
  };
}

export function exportLedgerToCSV(
  items: string[],
  monthData: MonthData,
  year: number,
  month: number,
  daysInMonth: number
) {
  const rows: string[][] = [];

  // Title row
  rows.push([`${getMonthName(month)} ${year}`]);
  rows.push([]);

  // Header row 1: Item names
  const headerRow1 = ['Day'];
  items.forEach((item) => {
    headerRow1.push(item, '', '', '', '', '');
  });
  rows.push(headerRow1);

  // Header row 2: Sub-columns
  const headerRow2 = [''];
  items.forEach(() => {
    headerRow2.push('Opening Stock', 'Purchase', 'Total Qty', 'Sales', 'Price', 'Closing Stock');
  });
  rows.push(headerRow2);

  // Data rows
  for (let day = 1; day <= daysInMonth; day++) {
    const row = [day.toString()];
    items.forEach((item) => {
      const entry = monthData[item]?.[day];
      const openingStock = entry?.openingStock?.toString() || '0';
      const purchase = entry?.purchase?.toString() || '0';
      const totalQty = entry?.totalQuantity?.toString() || '0';
      const sales = entry?.sales?.toString() || '0';
      const price = entry?.price?.toString() || '0';
      const closingStock = entry?.closingStock?.toString() || '0';

      row.push(openingStock, purchase, totalQty, sales, price, closingStock);
    });
    rows.push(row);
  }

  // Convert to CSV
  const csvContent = rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

  // Download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `ledger_${getMonthName(month)}_${year}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
