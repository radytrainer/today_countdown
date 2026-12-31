/** A year in Khmer numerals. */
export const KHMER_YEAR = (year: number) => String(year).replace(/\d/g, (n) => String.fromCharCode(0x17e0 + +n));
