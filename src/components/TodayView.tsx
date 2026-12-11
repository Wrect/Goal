import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FileText,
  Pause,
  Play,
  RotateCcw,
  Target,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, getCategoryColor } from '../data/initialData';
import { DayPhase, ScheduleState, Task } from '../types';
import {
  addDays,
  daysBetween,
  formatReadableDate,
  formatTimer,
  getPhaseFromTime,
  getTasksForDate,
  isTaskCompletedOn,
  parseDateStr,
} from '../utils/dateUtils';

interface TodayViewProps {
  state: ScheduleState;
  selectedDate: string;
  todayDate: string;
  weekStartDate: string;
  activeTimerTaskId: string | null;
  onSelectDate: (dateStr: string) => void;
  onShiftWeek: (deltaDays: number) => void;
  onJumpToday: () => void;
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTaskNote: (taskId: string, note: string) => void;
  onToggleTimer: (taskId: string) => void;
  onResetTimer: (taskId: string) => void;
  onUpdateDailyLog: (dateStr: string, text: string) => void;
  onOpenGoalsTab: () => void;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PHASES: DayPhase[] = ['Morning', 'Afternoon', 'Evening / Night'];

export const TodayView: React.FC<TodayViewProps> = ({
  state,
  selectedDate,
  todayDate,
  weekStartDate,
  activeTimerTaskId,
  onSelectDate,
  onShiftWeek,
  onJumpToday,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onUpdateTaskNote,
  onToggleTimer,
  onResetTimer,
  onUpdateDailyLog,
  onOpenGoalsTab,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [logSavedVisible, setLogSavedVisible] = useState(false);

  useEffect(() => {
    if (!logSavedVisible) return;
    const t = setTimeout(() => setLogSavedVisible(false), 1400);
    return () => clearTimeout(t);
  }, [logSavedVisible]);

  const upcomingGoals = state.goals
    .filter((g) => !g.completed)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));
  const nextGoal = upcomingGoals[0];

  const goalsToday = state.goals.filter((g) => g.targetDate === selectedDate);

  const dayTasksAll = getTasksForDate(state.tasks, selectedDate);
  const filteredTasks =
    categoryFilter === 'All'
      ? dayTasksAll
      : dayTasksAll.filter((t) => t.category === categoryFilter);

  const toggleNoteOpen = (taskId: string) => {
    setExpandedNotes((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  return (
    <div className="space-y-4">
      {/* Next Goal Countdown Strip */}
      {nextGoal && (
        <button
          type="button"
          onClick={onOpenGoalsTab}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-600/20 via-indigo-600/15 to-blue-600/20 border border-purple-400/30 text-left hover:border-purple-400/55 transition-colors min-h-[48px]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Target className="w-4 h-4 text-purple-300 shrink-0" />
            <span className="text-xs font-semibold text-purple-100 truncate">
              Next Milestone: {nextGoal.title}
            </span>
          </div>
          <span className="text-xs font-semibold text-sky-300 font-mono-num shrink-0 whitespace-nowrap">
            {(() => {
              const diff = daysBetween(todayDate, nextGoal.targetDate);
              if (diff === 0) return 'Due Today';
              if (diff > 0) return `T-${diff}d`;
              return `${Math.abs(diff)}d past`;
            })()}
          </span>
        </button>
      )}

      {/* Responsive Desktop Split / Mobile Single Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right Sidebar on Desktop (Top on Mobile): Date Strip + Goal Banner + Daily Log */}
        <div className="lg:col-span-5 lg:order-2 space-y-4">
          {/* 7-Day Date Strip */}
          <div className="night-panel rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3 gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onShiftWeek(-7)}
                  aria-label="Previous Week"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onShiftWeek(7)}
                  aria-label="Next Week"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs font-semibold text-slate-200 truncate">
                {selectedDate === todayDate
                  ? `Today · ${formatReadableDate(selectedDate)}`
                  : formatReadableDate(selectedDate)}
              </span>
              <button
                type="button"
                onClick={onJumpToday}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-500/20 text-sky-300 border border-blue-400/30 hover:bg-blue-500/30 transition whitespace-nowrap shrink-0"
              >
                Today
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 7 }).map((_, i) => {
                const dStr = addDays(weekStartDate, i);
                const dObj = parseDateStr(dStr);
                const isSelected = dStr === selectedDate;
                const isToday = dStr === todayDate;
                const hasActivity =
                  state.tasks.some((t) => !t.recurring && t.targetDate === dStr) ||
                  Boolean(state.dailyLogs[dStr]?.trim()) ||
                  Boolean(state.completions[dStr] && Object.values(state.completions[dStr]).some(Boolean));
                const hasGoal = state.goals.some((g) => g.targetDate === dStr);

                return (
                  <button
                    key={dStr}
                    type="button"
                    onClick={() => onSelectDate(dStr)}
                    className={`min-h-[54px] flex flex-col items-center justify-center py-2 rounded-xl transition-all ${
                      isSelected
                        ? 'bg-gradient-to-b from-blue-600 to-purple-600 text-white glow-blue'
                        : isToday
                        ? 'bg-blue-500/15 border border-sky-400/40 text-sky-200'
                        : 'bg-white/[0.03] hover:bg-white/[0.08] text-slate-300'
                    }`}
                  >
                    <span className="text-[10px] font-medium opacity-80">{DAY_NAMES[dObj.getDay()]}</span>
                    <span className="text-sm font-bold mt-0.5 tabular-nums">{dObj.getDate()}</span>
                    <div className="flex items-center gap-1 mt-1 h-1.5">
                      {hasActivity && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-sky-400'}`}
                        />
                      )}
                      {hasGoal && <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Goal Banner for Selected Date */}
          {goalsToday.length > 0 && (
            <div className="rounded-2xl p-4 bg-gradient-to-r from-purple-600/25 via-indigo-600/15 to-blue-600/20 border border-purple-400/45 glow-purple space-y-2.5">
              {goalsToday.map((g, idx) => (
                <div
                  key={g.id}
                  className={idx > 0 ? 'pt-2.5 border-t border-white/10' : ''}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-purple-300">Goal Target Date</p>
                      <p className="text-sm font-bold text-white truncate">{g.title}</p>
                    </div>
                    <span className="text-xs font-bold text-sky-300 font-mono-num shrink-0">
                      {g.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Daily Log & Wrap-Up Card (shown below tasks on mobile via order, sidebar on desktop) */}
          <div className="hidden lg:block night-panel rounded-2xl overflow-hidden">
            <DailyLogCard
              selectedDate={selectedDate}
              value={state.dailyLogs[selectedDate] || ''}
              savedVisible={logSavedVisible}
              onChange={(val) => {
                onUpdateDailyLog(selectedDate, val);
                setLogSavedVisible(true);
              }}
            />
          </div>
        </div>

        {/* Left / Main Schedule Feed */}
        <div className="lg:col-span-7 lg:order-1 space-y-4">
          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {['All', ...CATEGORIES.map((c) => c.name)].map((cat) => {
              const active = categoryFilter === cat;
              const color = cat === 'All' ? '#38BDF8' : getCategoryColor(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[40px] shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border whitespace-nowrap ${
                    active
                      ? 'text-white'
                      : 'text-slate-300 bg-white/[0.03] border-white/10 hover:bg-white/[0.08]'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: `${color}28`,
                          borderColor: color,
                          boxShadow: `0 0 12px ${color}33`,
                        }
                      : undefined
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Tasks Grouped by Phase */}
          {filteredTasks.length === 0 ? (
            <div className="night-panel rounded-2xl p-8 text-center">
              <p className="text-sm font-semibold text-slate-200">No tasks scheduled for this view</p>
              <p className="text-xs text-slate-400 mt-1">
                Tap the Add Task button to schedule an item for {formatReadableDate(selectedDate)}.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {PHASES.map((phase) => {
                const phaseTasks = filteredTasks.filter((t) => getPhaseFromTime(t.time) === phase);
                if (phaseTasks.length === 0) return null;
                const doneCount = phaseTasks.filter((t) =>
                  isTaskCompletedOn(state, t.id, selectedDate)
                ).length;

                return (
                  <div key={phase} className="space-y-2.5">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-xs font-bold tracking-wide text-slate-300">{phase}</h3>
                      <span className="text-xs text-slate-400 font-mono-num">
                        {doneCount}/{phaseTasks.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {phaseTasks.map((task) => {
                        const completed = isTaskCompletedOn(state, task.id, selectedDate);
                        const catColor = getCategoryColor(task.category);
                        const isRunning = activeTimerTaskId === task.id;
                        const hasNote = Boolean(task.note?.trim());
                        const isNoteOpen = Boolean(expandedNotes[task.id]);

                        return (
                          <div
                            key={task.id}
                            className={`night-panel rounded-2xl p-4 transition-opacity ${
                              completed ? 'opacity-70' : ''
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              {/* 44px Touch Checkbox */}
                              <button
                                type="button"
                                onClick={() => onToggleTask(task.id)}
                                aria-label={`Mark "${task.title}" as ${completed ? 'incomplete' : 'complete'}`}
                                className="-ml-1 -mt-1 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
                              >
                                <span
                                  className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                    completed
                                      ? 'bg-gradient-to-br from-sky-400 to-purple-500 border-transparent shadow-[0_0_12px_rgba(139,92,246,0.45)]'
                                      : 'border-slate-500 hover:border-sky-400 bg-white/[0.02]'
                                  }`}
                                >
                                  {completed && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                                </span>
                              </button>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <p
                                  className={`text-sm font-semibold leading-snug ${
                                    completed ? 'line-through text-slate-400' : 'text-slate-100'
                                  }`}
                                >
                                  {task.title}
                                </p>

                                {/* Clean Unboxed Metadata Row */}
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5 text-xs text-slate-400">
                                  <span className="font-mono-num text-sky-300 font-medium">
                                    {task.time || '--:--'}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span style={{ color: catColor }} className="font-medium">
                                    {task.category}
                                  </span>
                                  {task.recurring && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-purple-300">Daily</span>
                                    </>
                                  )}
                                </div>

                                {/* Interactive Action Controls Row (Timer + Note) */}
                                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                                  <div
                                    className={`inline-flex items-center rounded-xl border overflow-hidden ${
                                      isRunning
                                        ? 'bg-purple-500/20 border-purple-400/60 text-purple-200'
                                        : 'bg-white/[0.04] border-white/10 text-slate-300'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => onToggleTimer(task.id)}
                                      className="min-h-[36px] px-2.5 py-1 text-xs font-medium hover:bg-white/10 transition inline-flex items-center gap-1.5 font-mono-num"
                                    >
                                      {isRunning ? (
                                        <Pause className="w-3 h-3" />
                                      ) : (
                                        <Play className="w-3 h-3" />
                                      )}
                                      {formatTimer(task.elapsedSec)}
                                    </button>
                                    {(task.elapsedSec || 0) > 0 && (
                                      <button
                                        type="button"
                                        onClick={() => onResetTimer(task.id)}
                                        aria-label="Reset timer"
                                        className="min-h-[36px] px-2 py-1 border-l border-white/10 hover:bg-white/10 text-slate-400 hover:text-white transition"
                                      >
                                        <RotateCcw className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => toggleNoteOpen(task.id)}
                                    className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium border transition inline-flex items-center gap-1.5 ${
                                      hasNote || isNoteOpen
                                        ? 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                                    }`}
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    {hasNote ? 'Note' : 'Add Note'}
                                  </button>
                                </div>
                              </div>

                              {/* Dedicated Edit & Remove Buttons */}
                              <div className="flex items-center gap-1 shrink-0 -mr-1">
                                <button
                                  type="button"
                                  onClick={() => onEditTask(task)}
                                  aria-label={`Edit ${task.title}`}
                                  title="Edit Task"
                                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-blue-500/20 text-slate-300 hover:text-sky-300 transition"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteTask(task.id)}
                                  aria-label={`Remove ${task.title}`}
                                  title="Remove Task"
                                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Task-Specific Personal Note */}
                            {isNoteOpen && (
                              <div className="mt-3 pt-3 border-t border-white/10">
                                <textarea
                                  rows={2}
                                  value={task.note || ''}
                                  onChange={(e) => onUpdateTaskNote(task.id, e.target.value)}
                                  placeholder="Personal notes for this task (auto-saves)..."
                                  className="w-full rounded-xl bg-[#070912]/90 border border-white/10 px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-400/60"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Mobile Daily Log & Wrap-Up Card */}
          <div className="lg:hidden night-panel rounded-2xl overflow-hidden">
            <DailyLogCard
              selectedDate={selectedDate}
              value={state.dailyLogs[selectedDate] || ''}
              savedVisible={logSavedVisible}
              onChange={(val) => {
                onUpdateDailyLog(selectedDate, val);
                setLogSavedVisible(true);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

interface DailyLogCardProps {
  selectedDate: string;
  value: string;
  savedVisible: boolean;
  onChange: (val: string) => void;
}

const DailyLogCard: React.FC<DailyLogCardProps> = ({
  selectedDate,
  value,
  savedVisible,
  onChange,
}) => (
  <>
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
          <FileText className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-xs font-bold text-slate-100">Daily Log &amp; Wrap-Up</h3>
          <p className="text-[11px] text-slate-400">
            {formatReadableDate(selectedDate)} · Auto-saves
          </p>
        </div>
      </div>
      {savedVisible && (
        <span className="text-xs font-semibold text-emerald-400 transition-opacity">Saved</span>
      )}
    </div>
    <div className="p-4">
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your daily log, wins, blockers, or reflections for this date..."
        className="w-full rounded-xl bg-[#070912]/90 border border-white/10 px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 leading-relaxed focus:outline-none focus:border-purple-400/60"
      />
    </div>
  </>
);
