# Specification

## Summary
**Goal:** Provide a year/month-based, Excel-style daily stock ledger that supports adding items as columns, daily data entry with computed totals, persistence, printing, and Excel-compatible export.

**Planned changes:**
- Create a ledger screen with Year and Month selectors that generates a full-month table with one row per day.
- Render an Excel-like grid where each item is a column group with sub-columns: Opening Stock, Purchase, Total Quantity, Sales, Price, Closing Stock.
- Add an “Add Item” action to create a new item (name) and immediately show it as a new column group, persisted across refresh.
- Enable editing of Opening Stock, Purchase, Sales, and Price per day/item; auto-calculate Total Quantity and Closing Stock as non-editable computed fields.
- Implement backend persistence to save/load items and daily records scoped by year/month/day.
- Add a print-ready view with a “Print” button, month/year heading, spreadsheet-like styling, and print CSS that hides non-essential UI and improves pagination/header repetition where possible.
- Add an “Export” button to download the current month ledger in an Excel-compatible file format matching the on-screen table.
- Apply a consistent “accounting/ledger” visual theme using warm neutrals and high-contrast gridlines (no blue/purple as primary colors), with all UI text in English.

**User-visible outcome:** Users can select a month/year to view a daily ledger, add items as new column groups, enter daily stock/sales/price values with automatic calculations, return later to the same saved data, print a clean month ledger, and export the month to an Excel-compatible file.
