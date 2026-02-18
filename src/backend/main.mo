import List "mo:core/List";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Map "mo:core/Map";

actor {
  type LedgerEntry = {
    openingStock : Nat;
    purchase : Nat;
    sales : Nat;
    price : Nat;
    totalQuantity : Nat;
    closingStock : Nat;
  };

  module LedgerEntry {
    public func computeTotals(entry : LedgerEntry) : LedgerEntry {
      let totalQuantity = entry.openingStock + entry.purchase;
      let closingStock = totalQuantity - entry.sales;
      {
        entry with
        totalQuantity;
        closingStock;
      };
    };
  };

  type Item = Text;
  type Day = Nat;
  type Month = Nat;
  type Year = Nat;

  type DayEntryMap = Map.Map<Day, LedgerEntry>;
  type MonthEntryMap = Map.Map<Month, DayEntryMap>;
  type YearEntryMap = Map.Map<Year, MonthEntryMap>;

  let dayMap = Map.empty<Day, LedgerEntry>();
  let monthMap = Map.empty<Month, DayEntryMap>();
  let yearMap = Map.empty<Year, MonthEntryMap>();
  let ledgerData = Map.empty<Item, YearEntryMap>();

  public shared ({ caller }) func addItem(itemName : Text) : async () {
    if (ledgerData.containsKey(itemName)) {
      return;
    };
    ledgerData.add(itemName, yearMap);
  };

  public shared ({ caller }) func editEntry(
    itemName : Text,
    year : Year,
    month : Month,
    day : Day,
    openingStock : Nat,
    purchase : Nat,
    sales : Nat,
    price : Nat,
  ) : async () {
    let entry : LedgerEntry = {
      openingStock;
      purchase;
      sales;
      price;
      totalQuantity = 0;
      closingStock = 0;
    };

    let updatedEntry = LedgerEntry.computeTotals(entry);

    switch (ledgerData.get(itemName)) {
      case (null) { return };
      case (?yearMap) {
        let currentMonthMap = switch (yearMap.get(year)) {
          case (null) { monthMap };
          case (?existingMonthMap) { existingMonthMap };
        };

        let currentDayMap = switch (currentMonthMap.get(month)) {
          case (null) { dayMap };
          case (?existingDayMap) { existingDayMap };
        };

        let updatedDayMap = currentDayMap.clone();
        updatedDayMap.add(day, updatedEntry);

        let updatedMonthMap = currentMonthMap.clone();
        updatedMonthMap.add(month, updatedDayMap);

        let updatedYearMap = yearMap.clone();
        updatedYearMap.add(year, updatedMonthMap);

        ledgerData.add(itemName, updatedYearMap);
      };
    };
  };

  public query ({ caller }) func getDayEntry(itemName : Text, year : Year, month : Month, day : Day) : async ?LedgerEntry {
    switch (ledgerData.get(itemName)) {
      case (null) { null };
      case (?yearMap) {
        switch (yearMap.get(year)) {
          case (null) { null };
          case (?monthMap) {
            switch (monthMap.get(month)) {
              case (null) { null };
              case (?dayMap) {
                switch (dayMap.get(day)) {
                  case (null) { null };
                  case (?entry) { ?entry };
                };
              };
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getAllEntriesForMonth(itemName : Text, year : Year, month : Month) : async [(Day, LedgerEntry)] {
    switch (ledgerData.get(itemName)) {
      case (null) { return [] };
      case (?yearMap) {
        switch (yearMap.get(year)) {
          case (null) { return [] };
          case (?monthMap) {
            switch (monthMap.get(month)) {
              case (null) { return [] };
              case (?dayMap) {
                let entries = List.empty<(Day, LedgerEntry)>();
                for ((day, entry) in dayMap.entries()) {
                  entries.add((day, entry));
                };
                entries.values().toArray();
              };
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getAllItems() : async [Text] {
    ledgerData.keys().toArray();
  };
};
