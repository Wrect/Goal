import { DayPhase, ScheduleState, Task } from '../types';

export function toDateStr(d: Date): string {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const dy = String(d.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${dy}`;
}

export function getTodayDateStr(): string {
  return toDateStr(new Date());
}

export function parseDateStr(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDateStr(dateStr);
  d.setDate(d.getDate() + days);
  return toDateStr(d);
}

export function formatReadableDate(dateStr: string): string {
  const d = parseDateStr(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatMonthYear(dateStr: string): string {
  const d = parseDateStr(dateStr);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function daysBetween(fromStr: string, toStr: string): number {
  return Math.round((parseDateStr(toStr).getTime() - parseDateStr(fromStr).getTime()) / (1000 * 60 * 60 * 24));
}

export function formatTimer(sec?: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function getPhaseFromTime(timeStr?: string): DayPhase {
  const hr = parseInt((timeStr || '09:00').split(':')[0], 10);
  if (Number.isNaN(hr)) return 'Morning';
  if (hr < 12) return 'Morning';
  if (hr < 17) return 'Afternoon';
  return 'Evening / Night';
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function haptic(ms = 15): void {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported haptic errors
  }
}

export function getTasksForDate(tasks: Task[], dateStr: string): Task[] {
  return tasks
    .filter((t) => {
      if (t.recurring) {
        return !t.createdDate || t.createdDate <= dateStr;
      }
      return t.targetDate === dateStr;
    })
    .sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59'));
}

export function isTaskCompletedOn(state: ScheduleState, taskId: string, dateStr: string): boolean {
  return Boolean(state.completions[dateStr]?.[taskId] === true);
}
