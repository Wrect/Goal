import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  FileText,
  Plus,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarModal } from './components/CalendarModal';
import { GoalsView } from './components/GoalsView';
import { GoalSheetModal, NoteSheetModal, TaskSheetModal } from './components/Modals';
import { NotesView } from './components/NotesView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ProgressRing } from './components/ProgressRing';
import { RecordsView } from './components/RecordsView';
import { TodayView } from './components/TodayView';
import { loadScheduleState, normalizeState, saveScheduleState } from './data/initialData';
import { CategoryName, Goal, ScheduleState, StandaloneNote, TabId, Task } from './types';
import {
  addDays,
  formatMonthYear,
  getTasksForDate,
  getTodayDateStr,
  haptic,
  isTaskCompletedOn,
  uid,
} from './utils/dateUtils';

const NAV_ITEMS: { id: TabId; label: string; icon: typeof CheckSquare }[] = [
  { id: 'today', label: 'Today', icon: CheckSquare },
  { id: 'goals', label: 'Goals', icon: Zap },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'records', label: 'Records', icon: BarChart3 },
];

export default function App() {
  const todayDate = getTodayDateStr();
  const [state, setState] = useState<ScheduleState>(() => loadScheduleState());
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedDate, setSelectedDate] = useState<string>(todayDate);
  const [weekStartDate, setWeekStartDate] = useState<string>(() => addDays(todayDate, -3));
  const [activeTimerTaskId, setActiveTimerTaskId] = useState<string | null>(null);

  // Modal states
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<StandaloneNote | null>(null);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  };

  // Persist to localStorage on state updates
  useEffect(() => {
    const ok = saveScheduleState(state);
    if (!ok) {
      showToast('Storage full — export JSON backup');
    }
  }, [state]);

  // Focus timer ticker
  useEffect(() => {
    if (!activeTimerTaskId) return;
    const id = window.setInterval(() => {
      setState((prev) => {
        const exists = prev.tasks.some((t) => t.id === activeTimerTaskId);
        if (!exists) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === activeTimerTaskId ? { ...t, elapsedSec: (t.elapsedSec || 0) + 1 } : t
          ),
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimerTaskId]);

  // Selected date progress stats
  const selectedDayTasks = getTasksForDate(state.tasks, selectedDate);
  const selectedDayDone = selectedDayTasks.filter((t) =>
    isTaskCompletedOn(state, t.id, selectedDate)
  ).length;

  const jumpToDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    setWeekStartDate(addDays(dateStr, -3));
    setActiveTab('today');
  };

  /* ---------- TASK HANDLERS ---------- */
  const handleToggleTask = (taskId: string) => {
    const nextVal = !isTaskCompletedOn(state, taskId, selectedDate);
    haptic(nextVal ? 20 : 10);
    setState((prev) => ({
      ...prev,
      completions: {
        ...prev.completions,
        [selectedDate]: {
          ...(prev.completions[selectedDate] || {}),
          [taskId]: nextVal,
        },
      },
    }));
  };

  const handleSaveTask = (payload: {
    id?: string;
    title: string;
    time: string;
    recurring: boolean;
    targetDate: string | null;
    category: CategoryName;
    note: string;
  }) => {
    if (payload.id) {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === payload.id
            ? {
                ...t,
                title: payload.title,
                time: payload.time,
                recurring: payload.recurring,
                targetDate: payload.targetDate,
                category: payload.category,
                note: payload.note,
              }
            : t
        ),
      }));
      showToast('Task updated');
    } else {
      const newTask: Task = {
        id: uid('t'),
        title: payload.title,
        time: payload.time,
        category: payload.category,
        recurring: payload.recurring,
        alert: true,
        createdDate: selectedDate,
        targetDate: payload.targetDate,
        note: payload.note,
        elapsedSec: 0,
      };
      setState((prev) => ({
        ...prev,
        tasks: [...prev.tasks, newTask],
      }));
      showToast('Task added');
    }

    if (!payload.recurring && payload.targetDate) {
      setSelectedDate(payload.targetDate);
      setWeekStartDate(addDays(payload.targetDate, -3));
    }
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    if (activeTimerTaskId === taskId) {
      setActiveTimerTaskId(null);
    }
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    showToast('Task removed');
  };

  const handleUpdateTaskNote = (taskId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, note } : t)),
    }));
  };

  const handleToggleTimer = (taskId: string) => {
    haptic(10);
    setActiveTimerTaskId((prev) => (prev === taskId ? null : taskId));
  };

  const handleResetTimer = (taskId: string) => {
    if (activeTimerTaskId === taskId) setActiveTimerTaskId(null);
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, elapsedSec: 0 } : t)),
    }));
  };

  const handleUpdateDailyLog = (dateStr: string, text: string) => {
    setState((prev) => ({
      ...prev,
      dailyLogs: {
        ...prev.dailyLogs,
        [dateStr]: text,
      },
    }));
  };

  /* ---------- GOAL HANDLERS ---------- */
  const handleSaveGoal = (payload: {
    id?: string;
    title: string;
    targetDate: string;
    category: CategoryName;
    progress: number;
    notes: string;
  }) => {
    if (payload.id) {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === payload.id
            ? {
                ...g,
                title: payload.title,
                targetDate: payload.targetDate,
                category: payload.category,
                progress: payload.progress,
                notes: payload.notes,
                completed: payload.progress === 100,
              }
            : g
        ),
      }));
      showToast('Goal updated');
    } else {
      const newGoal: Goal = {
        id: uid('g'),
        title: payload.title,
        targetDate: payload.targetDate,
        category: payload.category,
        progress: payload.progress,
        notes: payload.notes,
        completed: payload.progress === 100,
      };
      setState((prev) => ({
        ...prev,
        goals: [...prev.goals, newGoal],
      }));
      showToast('Goal added');
    }
    setGoalModalOpen(false);
    setEditingGoal(null);
  };

  const handleToggleGoal = (goalId: string) => {
    haptic(20);
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const completed = !g.completed;
        return {
          ...g,
          completed,
          progress: completed ? 100 : g.progress === 100 ? 50 : g.progress,
        };
      }),
    }));
  };

  const handleChangeGoalProgress = (goalId: string, progress: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId ? { ...g, progress, completed: progress === 100 } : g
      ),
    }));
  };

  const handleDeleteGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
    showToast('Goal removed');
  };

  /* ---------- NOTE HANDLERS ---------- */
  const handleSaveNote = (payload: {
    id?: string;
    title: string;
    tag: string;
    pinned: boolean;
    body: string;
  }) => {
    if (payload.id) {
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === payload.id
            ? {
                ...n,
                title: payload.title,
                tag: payload.tag,
                pinned: payload.pinned,
                body: payload.body,
                updatedAt: new Date().toISOString(),
              }
            : n
        ),
      }));
      showToast('Note updated');
    } else {
      const newNote: StandaloneNote = {
        id: uid('n'),
        title: payload.title,
        tag: payload.tag,
        pinned: payload.pinned,
        body: payload.body,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        notes: [newNote, ...prev.notes],
      }));
      showToast('Note created');
    }
    setNoteModalOpen(false);
    setEditingNote(null);
  };

  const handleDeleteNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
    showToast('Note deleted');
  };

  const handleTogglePinNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === noteId ? { ...n, pinned: !n.pinned } : n)),
    }));
  };

  /* ---------- EXPORT / SHARE / IMPORT ---------- */
  const handleExportJson = () => {
    const jsonStr = JSON.stringify(state, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schedule-check-${selectedDate}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported JSON backup');
  };

  const handleShareBackup = async () => {
    const jsonStr = JSON.stringify(state, null, 2);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Schedule Check Backup', text: jsonStr });
        showToast('Backup shared');
        return;
      }
    } catch {
      // Fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(jsonStr);
      showToast('Backup JSON copied to clipboard');
    } catch {
      showToast('Use Export JSON to download backup');
    }
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed.data || parsed;
        if (!Array.isArray(incoming.tasks)) throw new Error('Invalid schema');
        setState(normalizeState(incoming));
        showToast('Backup imported successfully');
      } catch {
        showToast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  const handleFabClick = () => {
    if (activeTab === 'goals') {
      setEditingGoal(null);
      setGoalModalOpen(true);
    } else if (activeTab === 'notes') {
      setEditingNote(null);
      setNoteModalOpen(true);
    } else {
      setEditingTask(null);
      setTaskModalOpen(true);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* Compact Sticky Top Bar (<= 56px on mobile) */}
      <header className="sticky top-0 z-30 night-panel-strong border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Brand + Calendar Picker */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-purple-500/25">
                <Check className="w-4 h-4 text-white stroke-[2.5]" />
              </span>
              <span className="text-base font-extrabold tracking-tight bg-gradient-to-r from-sky-300 via-blue-400 to-purple-400 bg-clip-text text-transparent whitespace-nowrap">
                Schedule Check
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCalendarOpen(true)}
              className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium text-slate-300 hover:text-sky-300 hover:bg-white/5 transition whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 text-sky-400" />
              <span>{formatMonthYear(selectedDate)}</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-sky-300 border-sky-400'
                      : 'text-slate-400 border-transparent hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Mobile Calendar Trigger + Install + Progress Ring */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCalendarOpen(true)}
              aria-label="Open full month calendar"
              className="sm:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 text-sky-300 hover:bg-white/10 transition"
            >
              <Calendar className="w-4 h-4" />
            </button>
            <PWAInstallButton />
            <ProgressRing done={selectedDayDone} total={selectedDayTasks.length} size={44} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-4 pb-28 md:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'today' && (
              <TodayView
                state={state}
                selectedDate={selectedDate}
                todayDate={todayDate}
                weekStartDate={weekStartDate}
                activeTimerTaskId={activeTimerTaskId}
                onSelectDate={(d) => setSelectedDate(d)}
                onShiftWeek={(delta) => setWeekStartDate((prev) => addDays(prev, delta))}
                onJumpToday={() => {
                  setSelectedDate(todayDate);
                  setWeekStartDate(addDays(todayDate, -3));
                }}
                onToggleTask={handleToggleTask}
                onEditTask={(t) => {
                  setEditingTask(t);
                  setTaskModalOpen(true);
                }}
                onDeleteTask={handleDeleteTask}
                onUpdateTaskNote={handleUpdateTaskNote}
                onToggleTimer={handleToggleTimer}
                onResetTimer={handleResetTimer}
                onUpdateDailyLog={handleUpdateDailyLog}
                onOpenGoalsTab={() => setActiveTab('goals')}
              />
            )}

            {activeTab === 'goals' && (
              <GoalsView
                goals={state.goals}
                todayDate={todayDate}
                onAddGoal={() => {
                  setEditingGoal(null);
                  setGoalModalOpen(true);
                }}
                onEditGoal={(g) => {
                  setEditingGoal(g);
                  setGoalModalOpen(true);
                }}
                onDeleteGoal={handleDeleteGoal}
                onToggleGoal={handleToggleGoal}
                onChangeProgress={handleChangeGoalProgress}
                onJumpToDate={jumpToDate}
              />
            )}

            {activeTab === 'notes' && (
              <NotesView
                state={state}
                onAddNote={() => {
                  setEditingNote(null);
                  setNoteModalOpen(true);
                }}
                onEditNote={(n) => {
                  setEditingNote(n);
                  setNoteModalOpen(true);
                }}
                onDeleteNote={handleDeleteNote}
                onTogglePinNote={handleTogglePinNote}
                onJumpToDate={jumpToDate}
              />
            )}

            {activeTab === 'records' && (
              <RecordsView
                state={state}
                todayDate={todayDate}
                onExportJson={handleExportJson}
                onShareBackup={handleShareBackup}
                onImportJson={handleImportJson}
                onJumpToDate={jumpToDate}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={handleFabClick}
        aria-label={
          activeTab === 'goals'
            ? 'Add New Goal'
            : activeTab === 'notes'
            ? 'Add New Note'
            : 'Add New Task'
        }
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-purple-600 text-white flex items-center justify-center glow-fab active:scale-95 transition-transform"
      >
        <Plus className="w-7 h-7 stroke-[2.5]" />
      </button>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 night-panel-strong border-t border-white/10 px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center py-1 rounded-xl transition ${
                  active
                    ? 'text-sky-400 bg-blue-500/10'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <CalendarModal
        isOpen={calendarOpen}
        selectedDate={selectedDate}
        todayDate={todayDate}
        state={state}
        onSelectDate={(d) => {
          setSelectedDate(d);
          setWeekStartDate(addDays(d, -3));
        }}
        onClose={() => setCalendarOpen(false)}
      />

      <TaskSheetModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        defaultDate={selectedDate}
        onSave={handleSaveTask}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
      />

      <GoalSheetModal
        isOpen={goalModalOpen}
        editingGoal={editingGoal}
        defaultDate={selectedDate}
        onSave={handleSaveGoal}
        onClose={() => {
          setGoalModalOpen(false);
          setEditingGoal(null);
        }}
      />

      <NoteSheetModal
        isOpen={noteModalOpen}
        editingNote={editingNote}
        onSave={handleSaveNote}
        onClose={() => {
          setNoteModalOpen(false);
          setEditingNote(null);
        }}
      />

      <OfflineIndicator />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl night-panel-strong border border-sky-400/40 text-xs font-semibold text-white shadow-xl shadow-blue-500/20 whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
