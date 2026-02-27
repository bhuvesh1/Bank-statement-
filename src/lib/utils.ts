import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import * as XLSX from 'xlsx';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = "USD") {
  // Handle common currency symbols/codes
  const currencyCode = currency?.toUpperCase() || "USD";
  
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (e) {
    // Fallback if currency code is invalid
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}

export function exportToExcel(data: any, fileName: string = "financial_statement") {
  if (!data || !data.transactions) return;

  const worksheet = XLSX.utils.json_to_sheet(data.transactions);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");

  // Add Summary sheet
  const summaryData = [
    ["Bank Name", data.bankName],
    ["Account Number", data.accountNumber],
    ["Period", data.period],
    ["Currency", data.currency],
    [""],
    ["Total Income", data.summary.totalIncome],
    ["Total Expense", data.summary.totalExpense],
    ["Net Cash Flow", data.summary.netCashFlow],
    ["Opening Balance", data.summary.openingBalance],
    ["Closing Balance", data.summary.closingBalance],
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

  XLSX.writeFile(workbook, `${fileName}.xlsx`);
}
