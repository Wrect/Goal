export type CategoryName =
  | 'Health & Grooming'
  | 'CAD & YouTube'
  | 'Productivity'
  | 'Finance & Trading'
  | 'Reading & Mind'
  | 'Anti-Scroll';

export interface CategoryConfig {
  name: CategoryName;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  time: string;
  category: CategoryName;
  recurring: boolean;
  alert?: boolean;
  createdDate?: string;
  targetDate: string | null;
  note?: string;
  elapsedSec?: number;
}

export interface Goal {
  id: string;
  title: string;
  targetDate: string;
  category: CategoryName;
  progress: number;
  completed: boolean;
  notes?: string;
}

export interface StandaloneNote {
  id: string;
  title: string;
  tag: string;
  body: string;
  pinned: boolean;
  updatedAt: string;
}

export interface ScheduleState {
  version: string;
  tasks: Task[];
  completions: Record<string, Record<string, boolean>>;
  dailyLogs: Record<string, string>;
  notes: StandaloneNote[];
  goals: Goal[];
  notifiedToday?: Record<string, boolean>;
  webhookConfig?: {
    url: string;
    autoSync: boolean;
  };
  theme?: string;
}

export type TabId = 'today' | 'goals' | 'notes' | 'records';
export type DayPhase = 'Morning' | 'Afternoon' | 'Evening / Night';
