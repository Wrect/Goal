import React from 'react';
import { Calendar, Check, Edit3, Plus, Trash2 } from 'lucide-react';
import { getCategoryColor } from '../data/initialData';
import { Goal } from '../types';
import { daysBetween, formatReadableDate } from '../utils/dateUtils';

interface GoalsViewProps {
  goals: Goal[];
  todayDate: string;
  onAddGoal: () => void;
  onEditGoal: (goal: Goal) => void;
  onDeleteGoal: (goalId: string) => void;
  onToggleGoal: (goalId: string) => void;
  onChangeProgress: (goalId: string, progress: number) => void;
  onJumpToDate: (dateStr: string) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  todayDate,
  onAddGoal,
  onEditGoal,
  onDeleteGoal,
  onToggleGoal,
  onChangeProgress,
  onJumpToDate,
}) => {
  const sorted = [...goals].sort(
    (a, b) => Number(a.completed) - Number(b.completed) || a.targetDate.localeCompare(b.targetDate)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Long-Term Goals</h2>
          <p className="text-xs text-slate-400">
            Target dates are highlighted in purple across your calendar and schedule
          </p>
        </div>
        <button
          type="button"
          onClick={onAddGoal}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-xs font-semibold text-white shadow-lg shadow-purple-500/25 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:opacity-95 transition"
        >
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="night-panel rounded-2xl p-8 text-center">
          <p className="text-sm font-semibold text-slate-200">No long-term goals yet</p>
          <p className="text-xs text-slate-400 mt-1">
            Add milestones like &ldquo;Release video on 15 Dec 2026&rdquo; to highlight target dates.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {sorted.map((g) => {
            const diff = daysBetween(todayDate, g.targetDate);
            const timingText = g.completed
              ? 'Completed'
              : diff === 0
              ? 'Due Today'
              : diff > 0
              ? `T-${diff}d remaining`
              : `${Math.abs(diff)}d past target`;
            const catColor = getCategoryColor(g.category);

            return (
              <div
                key={g.id}
                className={`night-panel rounded-2xl p-4 space-y-3.5 transition-opacity ${
                  g.completed ? 'opacity-70' : 'border-purple-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span
                        className={`font-semibold ${
                          g.completed ? 'text-emerald-400' : 'text-purple-300'
                        }`}
                      >
                        {timingText}
                      </span>
                      <span className="text-slate-500" aria-hidden="true">
                        ·
                      </span>
                      <span style={{ color: catColor }} className="font-medium">
                        {g.category}
                      </span>
                    </div>

                    <h3
                      className={`text-sm font-bold mt-1.5 leading-snug ${
                        g.completed ? 'line-through text-slate-400' : 'text-white'
                      }`}
                    >
                      {g.title}
                    </h3>

                    <button
                      type="button"
                      onClick={() => onJumpToDate(g.targetDate)}
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-sky-300 hover:text-sky-200 transition font-medium"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {formatReadableDate(g.targetDate)}, {g.targetDate.slice(0, 4)}
                    </button>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleGoal(g.id)}
                      aria-label={`Mark goal "${g.title}" as ${g.completed ? 'active' : 'completed'}`}
                      title="Toggle Complete"
                      className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition ${
                        g.completed
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/[0.04] hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditGoal(g)}
                      aria-label={`Edit goal "${g.title}"`}
                      title="Edit Goal"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-blue-500/20 text-slate-300 hover:text-sky-300 transition"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(g.id)}
                      aria-label={`Delete goal "${g.title}"`}
                      title="Remove Goal"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">Progress</span>
                    <span className="font-bold text-sky-300 font-mono-num">{g.progress}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={g.progress}
                    onChange={(e) => onChangeProgress(g.id, Number(e.target.value))}
                    aria-label={`Progress for ${g.title}`}
                    className="w-full night-slider"
                  />
                </div>

                {g.notes && (
                  <p className="text-xs text-slate-300 bg-[#070912]/70 rounded-xl p-3 whitespace-pre-wrap leading-relaxed">
                    {g.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
