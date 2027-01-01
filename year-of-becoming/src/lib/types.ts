export type CategoryId =
  | "faith"
  | "marriage"
  | "home"
  | "business"
  | "beauty"
  | "health"
  | "growth";

export type Priority = "low" | "medium" | "high";
export type GoalStatus = "not-started" | "in-progress" | "completed";

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: CategoryId;
  deadline: string;
  priority: Priority;
  status: GoalStatus;
  progress: number;
  milestones: Milestone[];
  notes: string;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  date: string;
  category: CategoryId | "general";
  priority: Priority;
}

export interface Habit {
  id: string;
  title: string;
  category: CategoryId;
}

export interface ChecklistItem {
  id: string;
  title: string;
  done: boolean;
  detail?: string;
}

export interface NoteEntry {
  id: string;
  title: string;
  body: string;
  date: string;
  image?: string;
}

export interface PhotoCard {
  id: string;
  src: string;
  caption: string;
}

export interface MoneyLine {
  id: string;
  label: string;
  amount: number;
  kind: "income" | "expense" | "saving";
  month: string;
}

export interface Vendor {
  id: string;
  name: string;
  role: string;
  contact: string;
  status: string;
  cost: number | null;
  paid: number | null;
}

export interface PaymentDeadline {
  id: string;
  label: string;
  due: string;
  amount: number | null;
  paid: boolean;
}

export interface Appointment {
  id: string;
  title: string;
  date: string;
  time: string;
  place: string;
  notes: string;
}

export interface GuestProgress {
  invited: number | null;
  confirmed: number | null;
  declined: number | null;
  pending: number | null;
}

export interface Business {
  id: string;
  name: string;
  tagline: string;
  goals: ChecklistItem[];
  tasks: ChecklistItem[];
  milestones: ChecklistItem[];
  ideas: NoteEntry[];
  revenue: { id: string; label: string; amount: number; date: string }[];
  products: ChecklistItem[];
  marketing: ChecklistItem[];
}

export interface MonthPlan {
  key: string;
  name: string;
  theme: string;
  goals: ChecklistItem[];
  dates: { id: string; title: string; date: string }[];
  tasks: ChecklistItem[];
  milestones: ChecklistItem[];
  reflection: string;
}

export interface VisionCollection {
  id: string;
  name: string;
  cards: PhotoCard[];
}

export interface DayLog {
  date: string;
  priorities: string[];
  notes: string;
  gratitude: string;
  scripture: string;
  prayer: string;
  water: number;
  sleep: number | null;
  movement: boolean;
  eating: boolean;
  bible: boolean;
  prayed: boolean;
  devotional: boolean;
  hairRoutine: boolean;
  skincare: boolean;
}

export interface WeekLog {
  key: string;
  goals: string;
  tasks: string;
  reflection: string;
  wins: string;
  improve: string;
}

export interface HairLog {
  id: string;
  month: string;
  length: string;
  notes: string;
  photo?: string;
}

export interface AppState {
  version: 1;
  seenIntro: boolean;
  profileName: string;
  weddingDate: string;
  yearEnd: string;
  goals: Goal[];
  tasks: Task[];
  habits: Habit[];
  habitLogs: Record<string, string[]>;
  days: Record<string, DayLog>;
  weeks: Record<string, WeekLog>;
  faith: {
    readingPlan: string;
    weeklyReflection: string;
    prayers2027: string;
    prayerJournal: NoteEntry[];
    answered: NoteEntry[];
    scriptures: NoteEntry[];
    gratitude: NoteEntry[];
    monthlyGoals: ChecklistItem[];
    devotional: ChecklistItem[];
  };
  wedding: {
    checklist: ChecklistItem[];
    budgetLines: { id: string; label: string; planned: number | null; spent: number | null }[];
    vendors: Vendor[];
    payments: PaymentDeadline[];
    guests: GuestProgress;
    inspiration: PhotoCard[];
    appointments: Appointment[];
    marriageGoals: ChecklistItem[];
    beyond: string;
  };
  home: {
    milestones: ChecklistItem[];
    savingsGoal: number | null;
    saved: number | null;
    financialGoals: ChecklistItem[];
    monthlyReview: string;
    ledger: MoneyLine[];
    literacy: ChecklistItem[];
    incomeStreams: ChecklistItem[];
    dreamHome: PhotoCard[];
    notes: string;
  };
  businesses: Business[];
  beauty: {
    hairLogs: HairLog[];
    routine: ChecklistItem[];
    lengthGoals: ChecklistItem[];
    skincare: ChecklistItem[];
    grooming: ChecklistItem[];
    selfCareDays: NoteEntry[];
    inspiration: PhotoCard[];
    journey: string;
  };
  health: {
    recipes: NoteEntry[];
    weeklyGoals: ChecklistItem[];
    monthlyReflection: string;
    waterGoal: number;
  };
  growth: {
    reading: { id: string; title: string; author: string; status: "to-read" | "reading" | "finished"; notes: string }[];
    skills: ChecklistItem[];
    projects: ChecklistItem[];
    confidence: ChecklistItem[];
    challenges: ChecklistItem[];
    experiences: ChecklistItem[];
    reflections: NoteEntry[];
    becoming: string;
  };
  months: MonthPlan[];
  vision: VisionCollection[];
  journal: NoteEntry[];
  memories: NoteEntry[];
  letter: { body: string; sealed: boolean; opened: boolean };
  reviewNotes: {
    lessons: string;
    growth: string;
    business: string;
    favourites: string;
  };
  photos: PhotoCard[];
}

export const CATEGORIES: { id: CategoryId; label: string; short: string }[] = [
  { id: "faith", label: "Faith & spiritual growth", short: "Faith" },
  { id: "marriage", label: "Marriage & wedding", short: "Marriage" },
  { id: "home", label: "Home & financial freedom", short: "Home" },
  { id: "business", label: "Business & entrepreneurship", short: "Business" },
  { id: "beauty", label: "Beauty, hair & self-care", short: "Beauty" },
  { id: "health", label: "Health & lifestyle", short: "Health" },
  { id: "growth", label: "Personal development", short: "Growth" },
];

export const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
] as const;
