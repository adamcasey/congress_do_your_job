import type { Bill } from "@/types/congress";

export function billHeadline(bill: Pick<Bill, "title" | "shortTitles">): string {
  const titles = bill.shortTitles?.filter((title) => title.trim());
  return titles?.length
    ? titles.reduce((shortest, title) => title.length < shortest.length ? title : shortest)
    : bill.title ?? "";
}

export function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
