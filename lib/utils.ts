// ============================================================
// Cybertrunk Investment – Utility Functions
// ============================================================

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes intelligently */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as USD currency
 * @example formatCurrency(1234.56) → "$1,234.56"
 */
export function formatCurrency(
  amount: number,
  currency = "USD",
  compact = false
): string {
  if (compact && Math.abs(amount) >= 1000) {
    if (Math.abs(amount) >= 1_000_000) {
      return `$${(amount / 1_000_000).toFixed(1)}M`;
    }
    return `$${(amount / 1000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format a countdown in ms → "23h 14m 05s"
 */
export function formatCountdown(ms: number): string {
  if (ms <= 0) return "00h 00m 00s";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
}

/**
 * Format a date as a human-readable string
 */
export function formatDate(
  date: Date | string,
  opts: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  }
): string {
  return new Intl.DateTimeFormat("en-US", opts).format(new Date(date));
}

/**
 * Format a date relative to now (e.g. "2 hours ago")
 */
export function formatRelative(date: Date | string): string {
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const diff = new Date(date).getTime() - Date.now();
  const absDiff = Math.abs(diff);

  if (absDiff < 60_000) return "just now";
  if (absDiff < 3_600_000)
    return rtf.format(Math.round(diff / 60_000), "minute");
  if (absDiff < 86_400_000)
    return rtf.format(Math.round(diff / 3_600_000), "hour");
  return rtf.format(Math.round(diff / 86_400_000), "day");
}

/**
 * Generate a unique reference ID
 */
export function generateReference(prefix: string): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Clamp a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Calculate projected earnings
 */
export function calculateProjectedEarnings(
  principal: number,
  ratePerCycle: number,
  cycles: number,
  compounding = false
): { profit: number; total: number; roi: number } {
  let total = principal;

  if (compounding) {
    for (let i = 0; i < cycles; i++) {
      total = total * (1 + ratePerCycle / 100);
    }
  } else {
    const profitPerCycle = principal * (ratePerCycle / 100);
    total = principal + profitPerCycle * cycles;
  }

  const profit = parseFloat((total - principal).toFixed(2));
  const roi = parseFloat(((profit / principal) * 100).toFixed(2));

  return { profit, total: parseFloat(total.toFixed(2)), roi };
}

/**
 * Truncate a string with ellipsis
 */
export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return `${str.substring(0, length)}...`;
}

/**
 * Get transaction type color class
 */
export function getTransactionColor(type: string): string {
  switch (type) {
    case "profit":
      return "text-emerald-400";
    case "deposit":
      return "text-blue-400";
    case "withdrawal":
      return "text-red-400";
    case "referral":
      return "text-purple-400";
    default:
      return "text-gray-400";
  }
}

/**
 * Get transaction type icon name
 */
export function getTransactionIcon(type: string): string {
  switch (type) {
    case "profit":
      return "TrendingUp";
    case "deposit":
      return "ArrowDownLeft";
    case "withdrawal":
      return "ArrowUpRight";
    case "referral":
      return "Users";
    default:
      return "CreditCard";
  }
}
