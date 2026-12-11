import React, { useState } from 'react';
import { Calendar, Edit3, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { getCategoryColor } from '../data/initialData';
import { ScheduleState, StandaloneNote } from '../types';
import { formatReadableDate } from '../utils/dateUtils';

interface NotesViewProps {
  state: ScheduleState;
  onAddNote: () => void;
  onEditNote: (note: StandaloneNote) => void;
  onDeleteNote: (noteId: string) => void;
  onTogglePinNote: (noteId: string) => void;
  onJumpToDate: (dateStr: string) => void;
}

type NotesFilter = 'All' | 'Standalone Notes' | 'Daily Logs' | 'Task Notes';

const NOTE_FILTERS: NotesFilter[] = ['All', 'Standalone Notes', 'Daily Logs', 'Task Notes'];

export const NotesView: React.FC<NotesViewProps> = ({
  state,
  onAddNote,
  onEditNote,
  onDeleteNote,
  onTogglePinNote,
  onJumpToDate,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<NotesFilter>('All');

  const q = search.trim().toLowerCase();

  const standaloneNotes =
    filter === 'All' || filter === 'Standalone Notes'
      ? [...state.notes]
          .sort(
            (a, b) =>
              Number(b.pinned) - Number(a.pinned) ||
              (b.updatedAt || '').localeCompare(a.updatedAt || '')
          )
          .filter(
            (n) =>
              !q ||
              n.title.toLowerCase().includes(q) ||
              n.body.toLowerCase().includes(q) ||
              (n.tag || '').toLowerCase().includes(q)
          )
      : [];

  const dailyLogEntries =
    filter === 'All' || filter === 'Daily Logs'
      ? Object.entries(state.dailyLogs)
          .filter(([, body]) => Boolean(body?.trim()))
          .sort((a, b) => b[0].localeCompare(a[0]))
          .filter(
            ([date, body]) => !q || date.includes(q) || body.toLowerCase().includes(q)
          )
      : [];

  const taskNoteEntries =
    filter === 'All' || filter === 'Task Notes'
      ? state.tasks
          .filter((t) => Boolean(t.note?.trim()))
          .filter(
            (t) =>
              !q ||
              t.title.toLowerCase().includes(q) ||
              (t.note || '').toLowerCase().includes(q) ||
              t.category.toLowerCase().includes(q)
          )
      : [];

  const totalCount =
    standaloneNotes.length + dailyLogEntries.length + taskNoteEntries.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Combined Notes</h2>
          <p className="text-xs text-slate-400">
            Standalone notes, daily wrap-up logs, and task-specific notes in one view
          </p>
        </div>
        <button
          type="button"
          onClick={onAddNote}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-xs font-semibold text-white shadow-lg shadow-purple-500/25 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:opacity-95 transition"
        >
          <Plus className="w-4 h-4" />
          New Note
        </button>
      </div>

      {/* Search + Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes, daily logs, tags..."
            className="w-full min-h-[44px] rounded-xl night-panel pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-400/60"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {NOTE_FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[44px] shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition border whitespace-nowrap ${
                  active
                    ? 'bg-blue-500/25 border-sky-400 text-white'
                    : 'text-slate-300 bg-white/[0.03] border-white/10 hover:bg-white/[0.08]'
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {totalCount === 0 ? (
        <div className="night-panel rounded-2xl p-8 text-center text-xs text-slate-400">
          No matching notes found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {standaloneNotes.map((n) => (
            <div
              key={n.id}
              className={`night-panel rounded-2xl p-4 space-y-2.5 ${
                n.pinned ? 'border-purple-400/40' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-purple-300 font-medium">
                    {n.pinned && <Pin className="w-3.5 h-3.5 shrink-0" />}
                    <span>{n.tag || 'Note'}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">{n.title}</h4>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTogglePinNote(n.id)}
                    aria-label={n.pinned ? 'Unpin note' : 'Pin note'}
                    title={n.pinned ? 'Unpin' : 'Pin to top'}
                    className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl transition ${
                      n.pinned
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'bg-white/[0.04] hover:bg-purple-500/20 text-slate-400 hover:text-purple-300'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditNote(n)}
                    aria-label={`Edit note ${n.title}`}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-blue-500/20 text-slate-300 hover:text-sky-300 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(n.id)}
                    aria-label={`Delete note ${n.title}`}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">{n.body}</p>
            </div>
          ))}

          {dailyLogEntries.map(([date, body]) => (
            <div key={`log-${date}`} className="night-panel rounded-2xl p-4 space-y-2 border-sky-400/25">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-sky-300">Daily Log</span>
                <button
                  type="button"
                  onClick={() => onJumpToDate(date)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:underline font-mono-num"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  {formatReadableDate(date)} ({date})
                </button>
              </div>
              <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">{body}</p>
            </div>
          ))}

          {taskNoteEntries.map((t) => {
            const color = getCategoryColor(t.category);
            return (
              <div key={`tnote-${t.id}`} className="night-panel rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span style={{ color }} className="font-semibold">
                    {t.category}
                  </span>
                  <span className="text-slate-400 font-mono-num">
                    {t.recurring ? 'Daily Task' : t.targetDate}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">{t.title}</h4>
                <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {t.note}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
