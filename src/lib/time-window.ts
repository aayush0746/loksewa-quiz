import { EXAM_METADATA } from "./syllabus";

const NPT_OFFSET_MINUTES = 5 * 60 + 45; // UTC+05:45 (Asia/Kathmandu)
const NPT_OFFSET_MS = NPT_OFFSET_MINUTES * 60 * 1000;

export interface ExamWindowState {
  nowIso: string;
  examDate: string; // YYYY-MM-DD in NPT
  nptClock: string; // HH:MM:SS in NPT
  nptDateDisplay: string;
  isOpen: boolean;
  isTestBypass: boolean;
  status: "BEFORE_OPEN" | "OPEN" | "CLOSED_FOR_TODAY";
  windowOpenAtIso: string;
  windowCloseAtIso: string;
  nextOpenAtIso: string;
  secondsUntilOpen: number;
  secondsUntilClose: number;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function nptWallToUtcDate(
  year: number,
  monthZeroBased: number,
  day: number,
  hour: number,
  minute = 0,
  second = 0
): Date {
  return new Date(
    Date.UTC(year, monthZeroBased, day, hour, minute, second, 0) - NPT_OFFSET_MS
  );
}

export function getNptParts(date: Date = new Date()) {
  const shifted = new Date(date.getTime() + NPT_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const monthZeroBased = shifted.getUTCMonth();
  const day = shifted.getUTCDate();
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  const second = shifted.getUTCSeconds();

  const examDate = `${year}-${pad2(monthZeroBased + 1)}-${pad2(day)}`;
  const nptClock = `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;
  const nptDateDisplay = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);

  return {
    year,
    monthZeroBased,
    day,
    hour,
    minute,
    second,
    examDate,
    nptClock,
    nptDateDisplay,
  };
}

export function getExamWindowState(now: Date = new Date()): ExamWindowState {
  const parts = getNptParts(now);

  const openDate = nptWallToUtcDate(
    parts.year,
    parts.monthZeroBased,
    parts.day,
    EXAM_METADATA.windowOpenHourNpt,
    0,
    0
  );
  const closeDate = nptWallToUtcDate(
    parts.year,
    parts.monthZeroBased,
    parts.day,
    EXAM_METADATA.windowCloseHourNpt,
    0,
    0
  );

  const nowMs = now.getTime();
  const openMs = openDate.getTime();
  const closeMs = closeDate.getTime();

  const naturalOpen = nowMs >= openMs && nowMs < closeMs;
  const allowOutsideForDev =
    process.env.ALLOW_OUTSIDE_WINDOW_FOR_DEV === "true";
  const isOpen = naturalOpen || allowOutsideForDev;

  let status: ExamWindowState["status"] = "OPEN";
  let nextOpenDate = openDate;

  if (!naturalOpen) {
    if (nowMs < openMs) {
      status = "BEFORE_OPEN";
      nextOpenDate = openDate;
    } else {
      status = "CLOSED_FOR_TODAY";
      nextOpenDate = nptWallToUtcDate(
        parts.year,
        parts.monthZeroBased,
        parts.day + 1,
        EXAM_METADATA.windowOpenHourNpt,
        0,
        0
      );
    }
  }

  // When dev override is active outside 6-9 PM, expose a synthetic close time 45m+ ahead
  const effectiveCloseDate =
    !naturalOpen && allowOutsideForDev
      ? new Date(nowMs + 3 * 60 * 60 * 1000)
      : closeDate;

  const secondsUntilOpen = isOpen
    ? 0
    : Math.max(0, Math.ceil((nextOpenDate.getTime() - nowMs) / 1000));
  const secondsUntilClose = isOpen
    ? Math.max(0, Math.floor((effectiveCloseDate.getTime() - nowMs) / 1000))
    : 0;

  return {
    nowIso: now.toISOString(),
    examDate: parts.examDate,
    nptClock: parts.nptClock,
    nptDateDisplay: parts.nptDateDisplay,
    isOpen,
    isTestBypass: !naturalOpen && allowOutsideForDev,
    status: isOpen ? "OPEN" : status,
    windowOpenAtIso: openDate.toISOString(),
    windowCloseAtIso: effectiveCloseDate.toISOString(),
    nextOpenAtIso: nextOpenDate.toISOString(),
    secondsUntilOpen,
    secondsUntilClose,
  };
}

export function computeAttemptDeadline(
  startedAt: Date,
  windowCloseAt: Date
): Date {
  const durationMs = EXAM_METADATA.durationMinutes * 60 * 1000;
  const maxByDuration = startedAt.getTime() + durationMs;
  return new Date(Math.min(maxByDuration, windowCloseAt.getTime()));
}

export function formatNptDateTime(date: Date): string {
  return (
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kathmandu",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date) + " NPT"
  );
}
