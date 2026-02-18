import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Download, Plus } from 'lucide-react';
import LedgerTable from '@/components/LedgerTable';
import AddItemDialog from '@/components/AddItemDialog';
import { useItems, useMonthData } from '@/hooks/useLedgerData';
import { exportLedgerToCSV } from '@/lib/exportLedger';
import { getDaysInMonth, getMonthName } from '@/lib/date';

export default function LedgerPage() {
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);

  const { data: items = [], refetch: refetchItems } = useItems();
  const { data: monthData = {}, refetch: refetchMonthData } = useMonthData(selectedYear, selectedMonth, items);

  const years = Array.from({ length: 10 }, (_, i) => currentDate.getFullYear() - 5 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    exportLedgerToCSV(items, monthData, selectedYear, selectedMonth, daysInMonth);
  };

  const handleItemAdded = () => {
    refetchItems();
    refetchMonthData();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card print:hidden">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Stock Ledger</h1>
            <div className="flex items-center gap-3">
              <Button onClick={() => setIsAddItemOpen(true)} size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
              <Button onClick={handleExport} variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
              <Button onClick={handlePrint} variant="outline" size="sm" className="gap-2">
                <Printer className="h-4 w-4" />
                Print
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="mb-6 flex items-center justify-between print:mb-4">
          <div className="flex items-center gap-4 print:hidden">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-foreground">Year:</label>
              <Select value={selectedYear.toString()} onValueChange={(val) => setSelectedYear(Number(val))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-foreground">Month:</label>
              <Select value={selectedMonth.toString()} onValueChange={(val) => setSelectedMonth(Number(val))}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month} value={month.toString()}>
                      {getMonthName(month)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <h2 className="hidden text-xl font-bold text-foreground print:block">
            {getMonthName(selectedMonth)} {selectedYear}
          </h2>
        </div>

        <LedgerTable
          items={items}
          monthData={monthData}
          year={selectedYear}
          month={selectedMonth}
          daysInMonth={daysInMonth}
          onDataChange={refetchMonthData}
        />
      </main>

      <footer className="mt-12 border-t border-border bg-card py-6 print:hidden">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Stock Ledger. Built with love using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== 'undefined' ? window.location.hostname : 'stock-ledger'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground hover:underline"
          >
            caffeine.ai
          </a>
        </div>
      </footer>

      <AddItemDialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen} onItemAdded={handleItemAdded} />
    </div>
  );
}
