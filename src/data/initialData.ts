import { CategoryConfig, CategoryName, ScheduleState } from '../types';

export const STORAGE_KEY = 'schedule_check_v2_0_fresh';

export const CATEGORIES: CategoryConfig[] = [
  { name: 'Health & Grooming', color: '#10B981' },
  { name: 'CAD & YouTube', color: '#06B6D4' },
  { name: 'Productivity', color: '#3B82F6' },
  { name: 'Finance & Trading', color: '#F59E0B' },
  { name: 'Reading & Mind', color: '#A855F7' },
  { name: 'Anti-Scroll', color: '#EC4899' },
];

export function getCategoryColor(name: string): string {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#3B82F6';
}

export function isValidCategory(name: string): name is CategoryName {
  return CATEGORIES.some((c) => c.name === name);
}

export const INITIAL_DATA: ScheduleState = {
  version: '2.0.0-fresh',
  tasks: [
    {
      id: 't1',
      title: '15-min Indoor Workout & Anti-Pollution Skincare Wash',
      time: '06:00',
      category: 'Health & Grooming',
      recurring: true,
      alert: true,
      createdDate: '2026-01-01',
      targetDate: null,
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't3',
      title: 'Lunch Break — 10-min Puzzle Solving or Card Sleights',
      time: '13:00',
      category: 'Reading & Mind',
      recurring: true,
      alert: true,
      createdDate: '2026-01-01',
      targetDate: null,
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't4',
      title: 'Evening Metro Commute — Watch CAD/Modeling Tutorial or Finance Lesson',
      time: '17:30',
      category: 'Finance & Trading',
      recurring: true,
      alert: true,
      createdDate: '2026-01-01',
      targetDate: null,
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't6',
      title: 'Deep Work — CAD/3D Modeling for YouTube (Dec 10 Launch) or Chart Study',
      time: '20:00',
      category: 'CAD & YouTube',
      recurring: true,
      alert: true,
      createdDate: '2026-01-01',
      targetDate: null,
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't7',
      title: 'Wind Down — Novel Reading in Bed (No Screens)',
      time: '21:30',
      category: 'Reading & Mind',
      recurring: true,
      alert: true,
      createdDate: '2026-01-01',
      targetDate: null,
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796657833510',
      title: 'Guidance for CAD software (RVM CAD)',
      time: '18:06',
      category: 'CAD & YouTube',
      recurring: false,
      alert: true,
      targetDate: '2026-12-08',
      createdDate: '2026-12-08',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796660396118',
      title: 'Open a demat account (Groww)',
      time: '19:10',
      category: 'Finance & Trading',
      recurring: false,
      alert: true,
      targetDate: '2026-12-08',
      createdDate: '2026-12-08',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796703220564',
      title: 'Audit discussion',
      time: '11:30',
      category: 'Health & Grooming',
      recurring: false,
      alert: true,
      targetDate: '2026-12-08',
      createdDate: '2026-12-08',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_dec09_yt',
      title: 'Model & Record Video #1: SolidWorks Universal Joint Assembly (Dec 10 Launch)',
      time: '20:00',
      category: 'CAD & YouTube',
      recurring: false,
      alert: true,
      targetDate: '2026-12-09',
      createdDate: '2026-12-09',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_dec10_pub',
      title: 'Publish Video #1 (Universal Joint) on YouTube + Pick First Novel',
      time: '20:30',
      category: 'CAD & YouTube',
      recurring: false,
      alert: true,
      targetDate: '2026-12-10',
      createdDate: '2026-12-09',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_dec15_trade',
      title: 'Start Live Trading on Groww (Post-Paper Trading & Risk Check)',
      time: '09:15',
      category: 'Finance & Trading',
      recurring: false,
      alert: true,
      targetDate: '2026-12-15',
      createdDate: '2026-12-09',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796956054760',
      title: 'Update resume',
      time: '10:00',
      category: 'CAD & YouTube',
      recurring: false,
      alert: true,
      targetDate: '2026-12-11',
      createdDate: '2026-12-11',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796956082078',
      title: 'Update linkedin',
      time: '19:00',
      category: 'CAD & YouTube',
      recurring: false,
      alert: true,
      targetDate: '2026-12-11',
      createdDate: '2026-12-11',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796956284437',
      title: 'Debugging ansys errors',
      time: '20:01',
      category: 'CAD & YouTube',
      recurring: false,
      alert: true,
      targetDate: '2026-12-11',
      createdDate: '2026-12-11',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796956405899',
      title: 'Finance note making',
      time: '18:00',
      category: 'Finance & Trading',
      recurring: false,
      alert: true,
      targetDate: '2026-12-11',
      createdDate: '2026-12-11',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796961254290',
      title: 'Searching for cad modellers free',
      time: '17:23',
      category: 'CAD & YouTube',
      recurring: false,
      alert: true,
      targetDate: '2026-12-11',
      createdDate: '2026-12-11',
      note: '',
      elapsedSec: 0,
    },
    {
      id: 't_1796975396726',
      title: 'Update the checklist app',
      time: '13:20',
      category: 'Anti-Scroll',
      recurring: false,
      alert: true,
      targetDate: '2026-12-11',
      createdDate: '2026-12-11',
      note: '',
      elapsedSec: 0,
    },
  ],
  completions: {
    '2026-12-07': { t1: true, t3: true, t4: true, t6: true, t7: false },
    '2026-12-08': {
      t1: true,
      t_1796703220564: true,
      t3: true,
      t4: true,
      t_1796657833510: true,
      t_1796660396118: true,
      t6: true,
    },
    '2026-12-09': { t1: true, t3: true, t4: true, t6: true },
    '2026-12-10': { t1: true, t3: true, t4: true, t6: true, t_dec10_pub: true },
    '2026-12-11': { t_1796956082078: false, t_1796956054760: true },
  },
  dailyLogs: {
    '2026-12-07':
      "1. Setup for SolidWorks - Done\n2. Still couldn't find any particular novel and book to read.\n3. Basics of finance covered (Good YouTube channel has been found)",
    '2026-12-08':
      "Okay okay day couldn't get the 25 min exercise so did only 15 min after waking up late.\nIn my internship I have to organise the time appropriately as well.\nIn RVM CAD got admission in NX CAD software starting from 4 Jan 2027.\nStill couldn't find any good novel.\nSolidWorks topics selected: 1. Universal joints. 2. Bench vise.\nIn finance learned about liquidity, long term finance, short selling trading and investments and so on. Opened a demat account on Groww (Plan to start trading around 15 December).",
    '2026-12-09':
      "Installing ansys and solidworks is having licensing issues couldn't make the video because installation and official documentation took till 12 pm",
    '2026-12-10':
      "First time learning ansys.\nTook a lot couldn't grasp everything, i learned basics and everything but most of the time was spent on debugging software errors and all.\n\nStill the error where solutions or analysis calculations give error remains.\nSo made a small spaceclaim modelling video with assembly and uploaded it today at 11:50.",
  },
  notes: [
    {
      id: 'n_1796749526768',
      title: 'YouTube video topics.',
      tag: 'YouTube Video Ideas',
      body: 'Solidworks topics selected\n1. Universal joints.\n2. Bench vise.',
      pinned: true,
      updatedAt: '2026-12-08T17:06:10.000Z',
    },
    {
      id: 'n1',
      title: 'YouTube Launch Plan (Dec 10)',
      tag: 'YouTube Video Ideas',
      body: '1. Modeling a precision sheet-metal punch & die block in SolidWorks.\n2. Designing a knurled shaft with CNC groove profile.\nKeep videos crisp (5–8 mins), record voiceover after 8 PM.',
      pinned: true,
      updatedAt: '2026-12-07T15:18:12.201Z',
    },
    {
      id: 'n_dec09_milestones',
      title: 'Key December & January Milestones',
      tag: 'Finance & Trading Notes',
      body: '• Dec 10, 2026: YouTube Channel Launch (Video 1: Universal Joint -> Video 2: Bench Vise)\n• Dec 15, 2026: Begin active trading on Groww (Liquidity, long-term investing, short-selling mechanics)\n• Jan 4, 2027: NX CAD training starts at RVM CAD\n• Book queue: Project Hail Mary / Mistborn / The Psychology of Money',
      pinned: true,
      updatedAt: '2026-12-09T13:58:00.000Z',
    },
    {
      id: 'n2',
      title: 'Note for 8-12-26',
      tag: 'Daily Reflection',
      body: '(7-12-26)\n1. Goals for next day - complete the structure and topic for youtube video.\n2. Making the audit preparation in the internship.\n3. Try to find a good novel or book.',
      pinned: false,
      updatedAt: '2026-12-07T15:35:09.894Z',
    },
  ],
  goals: [
    {
      id: 'g_yt_launch',
      title: 'YouTube Channel Launch (Video 1: Universal Joint -> Video 2: Bench Vise)',
      targetDate: '2026-12-10',
      category: 'CAD & YouTube',
      progress: 100,
      completed: true,
      notes: 'Uploaded SpaceClaim modeling assembly video; SolidWorks Universal Joint & Bench Vise next.',
    },
    {
      id: 'g_groww_trade',
      title: 'Release video & Start Live Trading on Groww (15 Dec 2026)',
      targetDate: '2026-12-15',
      category: 'Finance & Trading',
      progress: 45,
      completed: false,
      notes: 'Demat account opened on Groww. Focus on liquidity, long-term investing & risk management.',
    },
    {
      id: 'g_nx_cad',
      title: 'NX CAD Training Starts at RVM CAD',
      targetDate: '2027-01-04',
      category: 'CAD & YouTube',
      progress: 20,
      completed: false,
      notes: 'Admission confirmed at RVM CAD starting 4 Jan 2027.',
    },
  ],
  notifiedToday: {},
  webhookConfig: { url: '', autoSync: false },
  theme: 'dark',
};

export function normalizeState(raw: Partial<ScheduleState> | null | undefined): ScheduleState {
  if (!raw || typeof raw !== 'object') {
    return JSON.parse(JSON.stringify(INITIAL_DATA)) as ScheduleState;
  }

  return {
    version: raw.version || '2.0.0-fresh',
    tasks: Array.isArray(raw.tasks)
      ? raw.tasks.map((t) => ({
          ...t,
          category: isValidCategory(t.category) ? t.category : 'Productivity',
          note: t.note ?? '',
          elapsedSec: typeof t.elapsedSec === 'number' ? t.elapsedSec : 0,
        }))
      : [],
    completions: raw.completions && typeof raw.completions === 'object' ? raw.completions : {},
    dailyLogs: raw.dailyLogs && typeof raw.dailyLogs === 'object' ? raw.dailyLogs : {},
    notes: Array.isArray(raw.notes) ? raw.notes : [],
    goals: Array.isArray(raw.goals)
      ? raw.goals.map((g) => ({
          ...g,
          category: isValidCategory(g.category) ? g.category : 'Productivity',
        }))
      : JSON.parse(JSON.stringify(INITIAL_DATA.goals)),
    notifiedToday: raw.notifiedToday && typeof raw.notifiedToday === 'object' ? raw.notifiedToday : {},
    webhookConfig:
      raw.webhookConfig && typeof raw.webhookConfig === 'object'
        ? raw.webhookConfig
        : { url: '', autoSync: false },
    theme: raw.theme || 'dark',
  };
}

export function loadScheduleState(): ScheduleState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return normalizeState(JSON.parse(raw) as Partial<ScheduleState>);
    }
  } catch (err) {
    console.error('Failed to read Schedule Check data from localStorage:', err);
  }
  const fresh = JSON.parse(JSON.stringify(INITIAL_DATA)) as ScheduleState;
  saveScheduleState(fresh);
  return fresh;
}

export function saveScheduleState(next: ScheduleState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch (err) {
    console.error('Failed to persist Schedule Check data to localStorage:', err);
    return false;
  }
}
