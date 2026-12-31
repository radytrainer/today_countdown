export interface DayTime {
  now: Date;
  hours: number;
  minutes: number;
  seconds: number;
  hh: string;
  mm: string;
  ss: string;
  /** Share of the local calendar day already spent, 0..1 */
  progress: number;
  remainingMs: number;
  weekday: string;
  yesterday: string;
  month: string;
  day: number;
  year: number;
  dayOfYear: number;
  dateLong: string;
  newYear: NewYear;
}

/** The big one. Change this once a year. */
export const TARGET_YEAR = 2027;

export interface NewYear { arrived: boolean; days: number; hh: string; mm: string; ss: string; hours: number; minutes: number }

/** Time until local midnight on 1 January of the target year. */
export function getNewYear(now: Date): NewYear {
  const target = new Date(TARGET_YEAR, 0, 1);
  // Whole calendar days first, so a daylight-saving change in between cannot shift the clock
  const end = getEndOfDay(now);
  const midnights = Math.round((Date.UTC(TARGET_YEAR, 0, 1) - Date.UTC(end.getFullYear(), end.getMonth(), end.getDate())) / 86_400_000);
  const arrived = now >= target;
  const left = arrived ? 0 : Math.ceil((end.getTime() - now.getTime()) / 1000);
  const days = arrived ? 0 : midnights + Math.floor(left / 86_400);
  const rest = left % 86_400;
  const hours = Math.floor(rest / 3600);
  const minutes = Math.floor((rest % 3600) / 60);
  return { arrived, days, hours, minutes, hh: pad(hours), mm: pad(minutes), ss: pad(rest % 60) };
}
const getEndOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Remaining time in the user's local day. The end of the day is built from calendar
 * parts instead of "+24h", so 23- and 25-hour daylight-saving days stay correct.
 */
export function getDayTime(now: Date): DayTime {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const start = new Date(y, m, d).getTime();
  const end = new Date(y, m, d + 1).getTime();
  const remainingMs = end - now.getTime();
  // Ceil so that 23:59:59.4 still reads 00:00:01 and midnight sharp reads 24:00:00.
  const total = Math.ceil(remainingMs / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const fmt = (o: Intl.DateTimeFormatOptions, date = now) => date.toLocaleDateString("en-US", o);
  return {
    now,
    hours,
    minutes,
    seconds,
    hh: pad(hours),
    mm: pad(minutes),
    ss: pad(seconds),
    progress: Math.min(1, Math.max(0, (now.getTime() - start) / (end - start))),
    remainingMs,
    weekday: fmt({ weekday: "long" }),
    yesterday: fmt({ weekday: "long" }, new Date(y, m, d - 1)),
    month: fmt({ month: "long" }),
    day: d,
    year: y,
    dayOfYear: Math.round((Date.UTC(y, m, d) - Date.UTC(y, 0, 1)) / 86_400_000) + 1,
    dateLong: fmt({ month: "long", day: "numeric", year: "numeric" }),
    newYear: getNewYear(now),
  };
}

export function formatClock(now: Date, hour12: boolean, withSeconds = true): string {
  return now.toLocaleTimeString("en-US", {
    hour: hour12 ? "numeric" : "2-digit",
    minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined,
    hourCycle: hour12 ? "h12" : "h23",
  });
}

export function localTimeZone(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local time";
    // Windows has one shared zone for Cambodia and Thailand and calls it Bangkok. Same clock, so only the name changes.
    return zone === "Asia/Bangkok" ? "Asia/Phnom_Penh" : zone;
  } catch {
    return "Local time";
  }
}

/** "Day 412 of us" for past dates, "12 days until graduation" for future ones. */
export function describeMilestone(dateIso: string | undefined, label: string | undefined, now: Date): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso ?? "");
  if (!match) return "";
  const target = Date.UTC(+match[1], +match[2] - 1, +match[3]);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((target - today) / 86_400_000);
  const name = label?.trim();
  if (days === 0) return name ? `Today: ${name}` : "Today is the day";
  if (days > 0) return `${days} ${days === 1 ? "day" : "days"} until ${name || "the day"}`;
  return `Day ${-days + 1}${name ? ` of ${name}` : ""}`;
}
