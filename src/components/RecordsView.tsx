import React, { useRef, useState } from 'react';
import { Download, Search, Share2, Upload } from 'lucide-react';
import { CATEGORIES, getCategoryColor } from '../data/initialData';
import { ScheduleState } from '../types';
import { addDays, getTasksForDate, isTaskCompletedOn, parseDateStr } from '../utils/dateUtils';

interface RecordsViewProps {
  state: ScheduleState;
  todayDate: string;
  onExportJson: () => void;
  onShareBackup: () => void;
  onImportJson: (file: File) => void;
  onJumpToDate: (dateStr: string) => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({
  state,
  todayDate,
  onExportJson,
  onShareBackup,
  onImportJson,
  onJumpToDate,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Completed' | 'Pending'>('All');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Aggregate stats
  let totalCheckoffs = 0;
  const activeDates = new Set<string>();
  Object.entries(state.completions).forEach(([date, map]) => {
    const doneCount = Object.values(map || {}).filter(Boolean).length;
    totalCheckoffs += doneCount;
    if (doneCount > 0) activeDates.add(date);
  });

  let streak = 0;
  let checkDate = todayDate;
  if (!activeDates.has(checkDate)) checkDate = addDays(todayDate, -1);
  while (activeDates.has(checkDate)) {
    streak++;
    checkDate = addDays(checkDate, -1);
  }

  // Historical task & completion log
  const recordDates = new Set<string>([
    ...Object.keys(state.completions),
    ...state.tasks.filter((t) => !t.recurring && t.targetDate).map((t) => t.targetDate as string),
  ]);
  const sortedDates = [...recordDates].sort((a, b) => b.localeCompare(a));

  const rows = sortedDates.flatMap((date) =>
    getTasksForDate(state.tasks, date).map((task) => ({
      date,
      task,
      completed: isTaskCompletedOn(state, task.id, date),
    }))
  );

  const q = search.trim().toLowerCase();
  const filteredRows = rows
    .filter((r) => categoryFilter === 'All' || r.task.category === categoryFilter)
    .filter(
      (r) =>
        statusFilter === 'All' ||
        (statusFilter === 'Completed' ? r.completed : !r.completed)
    )
    .filter(
      (r) =>
        !q ||
        r.task.title.toLowerCase().includes(q) ||
        r.date.includes(q) ||
        r.task.category.toLowerCase().includes(q)
    );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-white">Records &amp; Analytics</h2>
        <p className="text-xs text-slate-400">
          28-day activity heatmap, category history, and local JSON backup
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="night-panel rounded-2xl p-3.5 text-center">
          <p className="text-[11px] text-slate-400 font-medium">Check-offs</p>
          <p className="text-xl font-extrabold text-sky-300 mt-1 font-mono-num">
            {totalCheckoffs}
          </p>
        </div>
        <div className="night-panel rounded-2xl p-3.5 text-center">
          <p className="text-[11px] text-slate-400 font-medium">Active Days</p>
          <p className="text-xl font-extrabold text-purple-300 mt-1 font-mono-num">
            {activeDates.size}
          </p>
        </div>
        <div className="night-panel rounded-2xl p-3.5 text-center">
          <p className="text-[11px] text-slate-400 font-medium">Streak</p>
          <p className="text-xl font-extrabold text-emerald-300 mt-1 font-mono-num">
            {streak}d
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Analytics Column */}
        <div className="lg:col-span-5 space-y-4">
          {/* 28-Day Heatmap */}
          <div className="night-panel rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-200">28-Day Activity Heatmap</h3>
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <span>Less</span>
                <span className="w-2.5 h-2.5 rounded-sm bg-white/5 border border-white/10" />
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/40" />
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/80" />
                <span className="w-2.5 h-2.5 rounded-sm bg-purple-500" />
                <span>More</span>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 28 }).map((_, idx) => {
                const dStr = addDays(todayDate, idx - 27);
                const count = Object.values(state.completions[dStr] || {}).filter(Boolean).length;
                let bg = 'bg-white/[0.05] border-white/10';
                if (count >= 1 && count <= 2) bg = 'bg-blue-500/35 border-blue-400/30';
                else if (count >= 3 && count <= 4) bg = 'bg-blue-500/75 border-sky-400/50';
                else if (count >= 5)
                  bg = 'bg-purple-500 border-purple-300/60 shadow-[0_0_8px_rgba(168,85,247,0.45)]';

                return (
                  <button
                    key={dStr}
                    type="button"
                    onClick={() => onJumpToDate(dStr)}
                    title={`${dStr}: ${count} completed`}
                    className={`aspect-square rounded-lg border ${bg} flex items-center justify-center text-[10px] font-semibold text-white/85 hover:scale-105 transition font-mono-num`}
                  >
                    {parseDateStr(dStr).getDate()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="night-panel rounded-2xl p-4">
            <h3 className="text-xs font-bold text-slate-200 mb-3">Category Breakdown</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {CATEGORIES.map((cat) => {
                const catTasks = state.tasks.filter((t) => t.category === cat.name);
                const catTaskIds = new Set(catTasks.map((t) => t.id));
                let doneCount = 0;
                Object.values(state.completions).forEach((map) => {
                  Object.entries(map || {}).forEach(([tid, val]) => {
                    if (val && catTaskIds.has(tid)) doneCount++;
                  });
                });
                return (
                  <div
                    key={cat.name}
                    className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate" style={{ color: cat.color }}>
                        {cat.name}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono-num mt-0.5">
                        {catTasks.length} tasks · {doneCount} done
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Data Backup & Restore */}
          <div className="night-panel rounded-2xl p-4 space-y-3">
            <div>
              <h3 className="text-xs font-bold text-slate-200">Data Backup &amp; Restore</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Stored locally in your browser cache
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="min-h-[56px] flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-blue-500/15 border border-blue-400/30 text-sky-300 hover:bg-blue-500/25 transition text-xs font-semibold"
              >
                <Download className="w-4 h-4" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={onShareBackup}
                className="min-h-[56px] flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-purple-500/15 border border-purple-400/30 text-purple-300 hover:bg-purple-500/25 transition text-xs font-semibold"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[56px] flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25 transition text-xs font-semibold"
              >
                <Upload className="w-4 h-4" />
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportJson(f);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
        </div>

        {/* Right History Column */}
        <div className="lg:col-span-7 space-y-3">
          <div className="space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search task history or dates..."
                className="w-full min-h-[44px] rounded-xl night-panel pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-400/60"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter records by category"
                className="flex-1 min-h-[44px] rounded-xl night-panel px-3 py-2 text-xs text-slate-200 bg-[#0b0f1e] focus:outline-none focus:border-sky-400/60"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'All' | 'Completed' | 'Pending')
                }
                aria-label="Filter records by status"
                className="w-36 min-h-[44px] rounded-xl night-panel px-3 py-2 text-xs text-slate-200 bg-[#0b0f1e] focus:outline-none focus:border-sky-400/60"
              >
                <option value="All">All Status</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          {filteredRows.length === 0 ? (
            <div className="night-panel rounded-2xl p-6 text-center text-xs text-slate-400">
              No records match your filters.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredRows.slice(0, 60).map((r) => {
                const color = getCategoryColor(r.task.category);
                return (
                  <div
                    key={`${r.date}-${r.task.id}`}
                    className="night-panel rounded-2xl p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                        <span
                          className={`font-bold ${
                            r.completed ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {r.completed ? 'Completed' : 'Pending'}
                        </span>
                        <span className="text-slate-500" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-400 font-mono-num">
                          {r.date} {r.task.time ? `at ${r.task.time}` : ''}
                        </span>
                        <span className="text-slate-500" aria-hidden="true">
                          ·
                        </span>
                        <span style={{ color }} className="font-medium">
                          {r.task.category}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-white truncate mt-1">
                        {r.task.title}
                      </p>
                      {r.task.note && (
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          Note: {r.task.note}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToDate(r.date)}
                      className="min-h-[40px] shrink-0 px-3.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-blue-500/20 text-xs font-semibold text-sky-300 transition"
                    >
                      View
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
