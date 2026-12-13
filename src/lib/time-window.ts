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
  status: "OPEN";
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

  const dayStartDate = nptWallToUtcDate(
    parts.year,
    parts.monthZeroBased,
    parts.day,
    0,
    0,
    0
  );
  const nextDayStartDate = nptWallToUtcDate(
    parts.year,
    parts.monthZeroBased,
    parts.day + 1,
    0,
    0,
    0
  );

  const nowMs = now.getTime();
  const secondsUntilNextDay = Math.max(
    0,
    Math.floor((nextDayStartDate.getTime() - nowMs) / 1000)
  );

  return {
    nowIso: now.toISOString(),
    examDate: parts.examDate,
    nptClock: parts.nptClock,
    nptDateDisplay: parts.nptDateDisplay,
    isOpen: true,
    isTestBypass: false,
    status: "OPEN",
    windowOpenAtIso: dayStartDate.toISOString(),
    windowCloseAtIso: nextDayStartDate.toISOString(),
    nextOpenAtIso: dayStartDate.toISOString(),
    secondsUntilOpen: 0,
    secondsUntilClose: secondsUntilNextDay,
  };
}

export function computeAttemptDeadline(startedAt: Date): Date {
  const durationMs = EXAM_METADATA.durationMinutes * 60 * 1000;
  return new Date(startedAt.getTime() + durationMs);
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
