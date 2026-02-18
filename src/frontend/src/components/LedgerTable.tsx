import { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useSaveEntry } from '@/hooks/useLedgerData';
import type { LedgerEntry } from '@/backend';

interface MonthData {
  [itemName: string]: {
    [day: number]: LedgerEntry;
  };
}

interface LedgerTableProps {
  items: string[];
  monthData: MonthData;
  year: number;
  month: number;
  daysInMonth: number;
  onDataChange: () => void;
}

interface CellData {
  openingStock: string;
  purchase: string;
  sales: string;
  price: string;
}

export default function LedgerTable({ items, monthData, year, month, daysInMonth, onDataChange }: LedgerTableProps) {
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [cellValues, setCellValues] = useState<{ [key: string]: CellData }>({});
  const saveEntry = useSaveEntry();

  useEffect(() => {
    const newCellValues: { [key: string]: CellData } = {};
    items.forEach((item) => {
      for (let day = 1; day <= daysInMonth; day++) {
        const key = `${item}-${day}`;
        const entry = monthData[item]?.[day];
        newCellValues[key] = {
          openingStock: entry?.openingStock?.toString() || '',
          purchase: entry?.purchase?.toString() || '',
          sales: entry?.sales?.toString() || '',
          price: entry?.price?.toString() || '',
        };
      }
    });
    setCellValues(newCellValues);
  }, [items, monthData, daysInMonth]);

  const getCellKey = (item: string, day: number) => `${item}-${day}`;

  const handleCellChange = (item: string, day: number, field: keyof CellData, value: string) => {
    const key = getCellKey(item, day);
    setCellValues((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  const handleCellBlur = async (item: string, day: number) => {
    const key = getCellKey(item, day);
    const values = cellValues[key];

    const openingStock = BigInt(values.openingStock || '0');
    const purchase = BigInt(values.purchase || '0');
    const sales = BigInt(values.sales || '0');
    const price = BigInt(values.price || '0');

    await saveEntry.mutateAsync({
      itemName: item,
      year: BigInt(year),
      month: BigInt(month),
      day: BigInt(day),
      openingStock,
      purchase,
      sales,
      price,
    });

    onDataChange();
    setEditingCell(null);
  };

  const computeTotalQuantity = (item: string, day: number): number => {
    const key = getCellKey(item, day);
    const values = cellValues[key];
    const openingStock = Number(values?.openingStock || 0);
    const purchase = Number(values?.purchase || 0);
    return openingStock + purchase;
  };

  const computeClosingStock = (item: string, day: number): number => {
    const total = computeTotalQuantity(item, day);
    const key = getCellKey(item, day);
    const values = cellValues[key];
    const sales = Number(values?.sales || 0);
    return total - sales;
  };

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-12 text-center">
        <p className="text-muted-foreground">No items added yet. Click "Add Item" to get started.</p>
      </div>
    );
  }

  return (
    <div className="ledger-container overflow-x-auto rounded-lg border border-border bg-card">
      <Table className="ledger-table">
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="sticky left-0 z-20 bg-muted/50 font-bold">Day</TableHead>
            {items.map((item) => (
              <TableHead key={item} colSpan={6} className="border-l-2 border-border text-center font-bold">
                {item}
              </TableHead>
            ))}
          </TableRow>
          <TableRow className="bg-muted/30">
            <TableHead className="sticky left-0 z-20 bg-muted/30"></TableHead>
            {items.map((item) => (
              <>
                <TableHead key={`${item}-os`} className="border-l-2 border-border text-xs">
                  Opening Stock
                </TableHead>
                <TableHead key={`${item}-pur`} className="text-xs">
                  Purchase
                </TableHead>
                <TableHead key={`${item}-tot`} className="text-xs">
                  Total Qty
                </TableHead>
                <TableHead key={`${item}-sal`} className="text-xs">
                  Sales
                </TableHead>
                <TableHead key={`${item}-pri`} className="text-xs">
                  Price
                </TableHead>
                <TableHead key={`${item}-cs`} className="text-xs">
                  Closing Stock
                </TableHead>
              </>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => (
            <TableRow key={day} className="hover:bg-muted/20">
              <TableCell className="sticky left-0 z-10 bg-card font-medium">{day}</TableCell>
              {items.map((item) => {
                const key = getCellKey(item, day);
                const values = cellValues[key] || {
                  openingStock: '',
                  purchase: '',
                  sales: '',
                  price: '',
                };
                const totalQty = computeTotalQuantity(item, day);
                const closingStock = computeClosingStock(item, day);

                return (
                  <>
                    <TableCell key={`${item}-${day}-os`} className="border-l-2 border-border p-1">
                      <Input
                        type="number"
                        min="0"
                        value={values.openingStock}
                        onChange={(e) => handleCellChange(item, day, 'openingStock', e.target.value)}
                        onFocus={() => setEditingCell(`${key}-os`)}
                        onBlur={() => handleCellBlur(item, day)}
                        className="h-8 border-0 text-right focus-visible:ring-1"
                      />
                    </TableCell>
                    <TableCell key={`${item}-${day}-pur`} className="p-1">
                      <Input
                        type="number"
                        min="0"
                        value={values.purchase}
                        onChange={(e) => handleCellChange(item, day, 'purchase', e.target.value)}
                        onFocus={() => setEditingCell(`${key}-pur`)}
                        onBlur={() => handleCellBlur(item, day)}
                        className="h-8 border-0 text-right focus-visible:ring-1"
                      />
                    </TableCell>
                    <TableCell key={`${item}-${day}-tot`} className="bg-muted/10 p-1 text-right font-medium">
                      {totalQty}
                    </TableCell>
                    <TableCell key={`${item}-${day}-sal`} className="p-1">
                      <Input
                        type="number"
                        min="0"
                        value={values.sales}
                        onChange={(e) => handleCellChange(item, day, 'sales', e.target.value)}
                        onFocus={() => setEditingCell(`${key}-sal`)}
                        onBlur={() => handleCellBlur(item, day)}
                        className="h-8 border-0 text-right focus-visible:ring-1"
                      />
                    </TableCell>
                    <TableCell key={`${item}-${day}-pri`} className="p-1">
                      <Input
                        type="number"
                        min="0"
                        value={values.price}
                        onChange={(e) => handleCellChange(item, day, 'price', e.target.value)}
                        onFocus={() => setEditingCell(`${key}-pri`)}
                        onBlur={() => handleCellBlur(item, day)}
                        className="h-8 border-0 text-right focus-visible:ring-1"
                      />
                    </TableCell>
                    <TableCell key={`${item}-${day}-cs`} className="bg-muted/10 p-1 text-right font-medium">
                      {closingStock}
                    </TableCell>
                  </>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
