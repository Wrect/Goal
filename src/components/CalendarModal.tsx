import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Goal, ScheduleState } from '../types';
import { formatMonthYear, parseDateStr, toDateStr } from '../utils/dateUtils';

interface CalendarModalProps {
  isOpen: boolean;
  selectedDate: string;
  todayDate: string;
  state: ScheduleState;
  onSelectDate: (dateStr: string) => void;
  onClose: () => void;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
  isOpen,
  selectedDate,
  todayDate,
  state,
  onSelectDate,
  onClose,
}) => {
  const [viewDate, setViewDate] = useState(selectedDate);

  if (!isOpen) return null;

  const parsed = parseDateStr(viewDate);
  const year = parsed.getFullYear();
  const month = parsed.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const shiftMonth = (delta: number) => {
    const d = parseDateStr(viewDate);
    d.setMonth(d.getMonth() + delta);
    setViewDate(toDateStr(d));
  };

  const goalsByDate = new Map<string, Goal[]>();
  state.goals.forEach((g) => {
    const existing = goalsByDate.get(g.targetDate) || [];
    existing.push(g);
    goalsByDate.set(g.targetDate, existing);
  });

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push(<div key={`empty-${i}`} />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isSelected = dStr === selectedDate;
    const isToday = dStr === todayDate;
    const hasActivity =
      state.tasks.some((t) => !t.recurring && t.targetDate === dStr) ||
      Boolean(state.completions[dStr] && Object.values(state.completions[dStr]).some(Boolean));
    const dayGoals = goalsByDate.get(dStr) || [];
    const hasGoal = dayGoals.length > 0;

    cells.push(
      <button
        key={dStr}
        type="button"
        onClick={() => {
          onSelectDate(dStr);
          onClose();
        }}
        title={hasGoal ? dayGoals.map((g) => g.title).join(', ') : dStr}
        className={`min-h-[44px] rounded-xl flex flex-col items-center justify-center text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
          isSelected
            ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white glow-blue'
            : hasGoal
            ? 'bg-purple-500/20 border border-purple-400/55 text-purple-100 hover:bg-purple-500/30'
            : isToday
            ? 'border border-sky-400/60 text-sky-300 hover:bg-sky-500/10'
            : 'hover:bg-white/10 text-slate-300'
        }`}
      >
        <span className="tabular-nums">{day}</span>
        <div className="flex items-center gap-1 mt-1 h-1">
          {hasActivity && (
            <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-sky-400'}`} />
          )}
          {hasGoal && <span className="w-1 h-1 rounded-full bg-purple-300" />}
        </div>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm night-panel-strong rounded-3xl p-5 border border-white/15 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous Month"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h3 className="text-sm font-bold text-white tracking-tight">{formatMonthYear(viewDate)}</h3>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next Month"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400 mb-2">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        <div className="grid grid-cols-7 gap-1">{cells}</div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/10 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              Active
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              Goal Date
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold inline-flex items-center gap-1.5 transition"
          >
            <X className="w-3.5 h-3.5" />
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
