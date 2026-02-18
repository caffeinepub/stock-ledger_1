import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Day = bigint;
export type Year = bigint;
export type Month = bigint;
export interface LedgerEntry {
    sales: bigint;
    closingStock: bigint;
    price: bigint;
    purchase: bigint;
    totalQuantity: bigint;
    openingStock: bigint;
}
export interface backendInterface {
    addItem(itemName: string): Promise<void>;
    editEntry(itemName: string, year: Year, month: Month, day: Day, openingStock: bigint, purchase: bigint, sales: bigint, price: bigint): Promise<void>;
    getAllEntriesForMonth(itemName: string, year: Year, month: Month): Promise<Array<[Day, LedgerEntry]>>;
    getAllItems(): Promise<Array<string>>;
    getDayEntry(itemName: string, year: Year, month: Month, day: Day): Promise<LedgerEntry | null>;
}
