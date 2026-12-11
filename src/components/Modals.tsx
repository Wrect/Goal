import React, { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { CATEGORIES } from '../data/initialData';
import { CategoryName, Goal, StandaloneNote, Task } from '../types';
import { addDays } from '../utils/dateUtils';

/* ==================== TASK SHEET MODAL ==================== */
interface TaskSheetModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultDate: string;
  onSave: (payload: {
    id?: string;
    title: string;
    time: string;
    recurring: boolean;
    targetDate: string | null;
    category: CategoryName;
    note: string;
  }) => void;
  onClose: () => void;
}

export const TaskSheetModal: React.FC<TaskSheetModalProps> = ({
  isOpen,
  editingTask,
  defaultDate,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [recurring, setRecurring] = useState(false);
  const [targetDate, setTargetDate] = useState(defaultDate);
  const [category, setCategory] = useState<CategoryName>('Productivity');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setTime(editingTask.time || '09:00');
      setRecurring(Boolean(editingTask.recurring));
      setTargetDate(editingTask.targetDate || defaultDate);
      setCategory(editingTask.category);
      setNote(editingTask.note || '');
    } else {
      setTitle('');
      setTime('09:00');
      setRecurring(false);
      setTargetDate(defaultDate);
      setCategory(CATEGORIES[0].name);
      setNote('');
    }
  }, [isOpen, editingTask, defaultDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      id: editingTask?.id,
      title: trimmed,
      time: time || '09:00',
      recurring,
      targetDate: recurring ? null : targetDate || defaultDate,
      category,
      note: note.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md night-panel-strong rounded-t-3xl sm:rounded-3xl p-5 pb-7 sm:pb-6 border-t sm:border border-white/15 max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">
            {editingTask ? 'Edit Task' : 'New Task'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Task Title
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 30 min SolidWorks assembly"
              className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Time (HH:MM)
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Schedule Type
              </label>
              <select
                value={String(recurring)}
                onChange={(e) => setRecurring(e.target.value === 'true')}
                className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
              >
                <option value="false">Specific Date</option>
                <option value="true">Daily Recurring</option>
              </select>
            </div>
          </div>

          {!recurring && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Target Date
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Category</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setCategory(cat.name)}
                    className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold border text-left transition flex items-center gap-2 ${
                      active
                        ? 'text-white'
                        : 'text-slate-300 bg-[#0b0f1e] border-white/10 hover:bg-white/5'
                    }`}
                    style={
                      active
                        ? { backgroundColor: `${cat.color}28`, borderColor: cat.color }
                        : undefined
                    }
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Task Note (Optional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add personal notes or reminders for this task..."
              className="w-full rounded-xl bg-[#0b0f1e] border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-sm font-bold text-white shadow-lg shadow-purple-500/30 hover:opacity-95 active:scale-[0.99] transition"
          >
            Save Task
          </button>
        </form>
      </div>
    </div>
  );
};

/* ==================== GOAL SHEET MODAL ==================== */
interface GoalSheetModalProps {
  isOpen: boolean;
  editingGoal: Goal | null;
  defaultDate: string;
  onSave: (payload: {
    id?: string;
    title: string;
    targetDate: string;
    category: CategoryName;
    progress: number;
    notes: string;
  }) => void;
  onClose: () => void;
}

export const GoalSheetModal: React.FC<GoalSheetModalProps> = ({
  isOpen,
  editingGoal,
  defaultDate,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState(addDays(defaultDate, 14));
  const [category, setCategory] = useState<CategoryName>('CAD & YouTube');
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingGoal) {
      setTitle(editingGoal.title);
      setTargetDate(editingGoal.targetDate);
      setCategory(editingGoal.category);
      setProgress(editingGoal.progress);
      setNotes(editingGoal.notes || '');
    } else {
      setTitle('');
      setTargetDate(addDays(defaultDate, 14));
      setCategory('CAD & YouTube');
      setProgress(0);
      setNotes('');
    }
  }, [isOpen, editingGoal, defaultDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      id: editingGoal?.id,
      title: trimmed,
      targetDate,
      category,
      progress,
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md night-panel-strong rounded-t-3xl sm:rounded-3xl p-5 pb-7 sm:pb-6 border-t sm:border border-white/15 max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">
            {editingGoal ? 'Edit Long-Term Goal' : 'New Long-Term Goal'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close goal modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Goal Title
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Release video on 15 Dec 2026"
              className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Target Date
              </label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryName)}
                className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300">Progress</label>
              <span className="text-xs font-bold text-purple-300 font-mono-num">{progress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full night-slider"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Notes / Milestones
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key steps or target metrics..."
              className="w-full rounded-xl bg-[#0b0f1e] border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-sm font-bold text-white shadow-lg shadow-purple-500/30 hover:opacity-95 transition"
          >
            Save Goal
          </button>
        </form>
      </div>
    </div>
  );
};

/* ==================== NOTE SHEET MODAL ==================== */
interface NoteSheetModalProps {
  isOpen: boolean;
  editingNote: StandaloneNote | null;
  onSave: (payload: {
    id?: string;
    title: string;
    tag: string;
    pinned: boolean;
    body: string;
  }) => void;
  onClose: () => void;
}

export const NoteSheetModal: React.FC<NoteSheetModalProps> = ({
  isOpen,
  editingNote,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Daily Reflection');
  const [pinned, setPinned] = useState(false);
  const [body, setBody] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingNote) {
      setTitle(editingNote.title);
      setTag(editingNote.tag || 'Daily Reflection');
      setPinned(Boolean(editingNote.pinned));
      setBody(editingNote.body);
    } else {
      setTitle('');
      setTag('Daily Reflection');
      setPinned(false);
      setBody('');
    }
  }, [isOpen, editingNote]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onSave({
      id: editingNote?.id,
      title: title.trim(),
      tag: tag.trim() || 'General',
      pinned,
      body: body.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md night-panel-strong rounded-t-3xl sm:rounded-3xl p-5 pb-7 sm:pb-6 border-t sm:border border-white/15 max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">
            {editingNote ? 'Edit Note' : 'New Note'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close note modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Title</label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., SolidWorks Video Ideas"
              className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Tag</label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="e.g., YouTube Video Ideas"
                className="w-full min-h-[44px] rounded-xl bg-[#0b0f1e] border border-white/10 px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
            <label className="min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0b0f1e] border border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="accent-purple-500 w-4 h-4"
              />
              <span className="text-xs font-semibold text-slate-200">Pin to top</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Note Content
            </label>
            <textarea
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your note..."
              className="w-full rounded-xl bg-[#0b0f1e] border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-sm font-bold text-white shadow-lg shadow-purple-500/30 hover:opacity-95 transition"
          >
            Save Note
          </button>
        </form>
      </div>
    </div>
  );
};

/* ==================== INSTALL MOBILE APP MODAL ==================== */
interface InstallGuideModalProps {
  isOpen: boolean;
  isIOS: boolean;
  isInstallable: boolean;
  onTriggerInstall: () => Promise<boolean>;
  onClose: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  isOpen,
  isIOS,
  isInstallable,
  onTriggerInstall,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md night-panel-strong rounded-t-3xl sm:rounded-3xl p-5 pb-7 sm:pb-6 border-t sm:border border-white/15 max-h-[90dvh] overflow-y-auto space-y-4">
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto sm:hidden" />
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Install on Your Phone</h3>
            <p className="text-xs text-slate-400">
              Run Schedule Check offline as a fullscreen mobile app
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install dialog"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col items-center justify-center py-4 px-3 rounded-2xl bg-[#0b0f1e] border border-white/10">
          <div className="p-1 rounded-[24px] bg-gradient-to-br from-sky-400/30 via-blue-500/20 to-purple-500/40 shadow-[0_0_24px_rgba(139,92,246,0.35)]">
            <img
              src="./pwa-192x192.png"
              alt="Schedule Check mobile app icon"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-[20px] block bg-[#070912]"
            />
          </div>
          <span className="mt-2.5 text-xs font-bold text-white">Schedule Check</span>
          <span className="text-[11px] text-slate-400 mt-0.5">
            Offline-capable Progressive Web App
          </span>
        </div>

        {isInstallable && (
          <button
            type="button"
            onClick={async () => {
              const ok = await onTriggerInstall();
              if (ok) onClose();
            }}
            className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-purple-600 text-xs font-bold text-white shadow-lg shadow-purple-500/30 hover:opacity-95 transition flex items-center justify-center gap-2"
          >
            <Smartphone className="w-4 h-4" />
            Install App Now
          </button>
        )}

        <div className="space-y-2.5">
          <p className="text-xs font-bold text-slate-300">
            {isIOS ? 'Install on iPhone / iPad (Safari)' : 'Install on Android & Desktop'}
          </p>
          {isIOS ? (
            <div className="space-y-2 text-xs text-slate-200">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                1. Open your GitHub Pages URL in <strong>Safari</strong>.
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                2. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                3. Scroll down and tap <strong>Add to Home Screen</strong>.
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-xs text-slate-200">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <strong>Android (Chrome):</strong> Open your GitHub Pages URL, tap the <strong>⋮</strong> menu, and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <strong>Desktop (Chrome / Edge):</strong> Open your GitHub Pages URL in its own browser tab (not an embedded preview) and click the <strong>Install</strong> icon in the right side of the address bar.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
