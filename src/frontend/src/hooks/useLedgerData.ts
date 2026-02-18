import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { LedgerEntry, Year, Month, Day } from '@/backend';

export function useItems() {
  const { actor, isFetching } = useActor();

  return useQuery<string[]>({
    queryKey: ['items'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemName: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addItem(itemName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}

export function useMonthData(year: number, month: number, items: string[]) {
  const { actor, isFetching } = useActor();

  return useQuery<{ [itemName: string]: { [day: number]: LedgerEntry } }>({
    queryKey: ['monthData', year, month, items],
    queryFn: async () => {
      if (!actor || items.length === 0) return {};

      const monthData: { [itemName: string]: { [day: number]: LedgerEntry } } = {};

      await Promise.all(
        items.map(async (item) => {
          const entries = await actor.getAllEntriesForMonth(item, BigInt(year), BigInt(month));
          monthData[item] = {};
          entries.forEach(([day, entry]) => {
            monthData[item][Number(day)] = entry;
          });
        })
      );

      return monthData;
    },
    enabled: !!actor && !isFetching && items.length > 0,
  });
}

export function useSaveEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      itemName,
      year,
      month,
      day,
      openingStock,
      purchase,
      sales,
      price,
    }: {
      itemName: string;
      year: Year;
      month: Month;
      day: Day;
      openingStock: bigint;
      purchase: bigint;
      sales: bigint;
      price: bigint;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.editEntry(itemName, year, month, day, openingStock, purchase, sales, price);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['monthData', Number(variables.year), Number(variables.month)],
      });
    },
  });
}
