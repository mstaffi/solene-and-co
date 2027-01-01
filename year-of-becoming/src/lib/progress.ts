import type { AppState, CategoryId, ChecklistItem, Goal } from "./types";
import { CATEGORIES } from "./types";
import { addDays, todayISO } from "./dates";

export function goalProgress(goal: Goal): number {
  if (goal.status === "completed") return 100;
  if (goal.milestones.length > 0) {
    const done = goal.milestones.filter((item) => item.done).length;
    return Math.round((done / goal.milestones.length) * 100);
  }
  return Math.max(0, Math.min(100, Math.round(goal.progress)));
}

export function checklistProgress(items: ChecklistItem[]): number {
  if (items.length === 0) return 0;
  return Math.round((items.filter((item) => item.done).length / items.length) * 100);
}

export function goalsCompletion(goals: Goal[]): number {
  if (goals.length === 0) return 0;
  return Math.round((goals.filter((goal) => goal.status === "completed").length / goals.length) * 100);
}

export function yearProgress(state: AppState): number {
  const goalScores = state.goals.map(goalProgress);
  const taskScores = state.tasks.map((task) => (task.done ? 100 : 0));
  const all = [...goalScores, ...taskScores];
  if (all.length === 0) return 0;
  return Math.round(all.reduce((sum, value) => sum + value, 0) / all.length);
}

export function categoryProgress(state: AppState, category: CategoryId): number {
  const goals = state.goals.filter((goal) => goal.category === category);
  if (goals.length === 0) return 0;
  return Math.round(goals.reduce((sum, goal) => sum + goalProgress(goal), 0) / goals.length);
}

export function lifeBalance(state: AppState) {
  return CATEGORIES.map((category) => ({
    ...category,
    value: categoryProgress(state, category.id),
    goals: state.goals.filter((goal) => goal.category === category.id).length,
    completed: state.goals.filter((goal) => goal.category === category.id && goal.status === "completed").length,
  }));
}

export function habitStreak(state: AppState, today = todayISO()): number {
  if (state.habits.length === 0) return 0;
  const complete = (date: string) => {
    const logged = new Set(state.habitLogs[date] ?? []);
    return state.habits.every((habit) => logged.has(habit.id));
  };
  let cursor = complete(today) ? today : addDays(today, -1);
  let streak = 0;
  while (complete(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
    if (streak > 400) break;
  }
  return streak;
}

export function monthHabitRate(state: AppState, month: string): number {
  const days = Object.keys(state.habitLogs).filter((date) => date.startsWith(month));
  if (days.length === 0 || state.habits.length === 0) return 0;
  const possible = days.length * state.habits.length;
  const done = days.reduce((sum, date) => sum + (state.habitLogs[date]?.length ?? 0), 0);
  return Math.round((done / possible) * 100);
}

export function savingsProgress(saved: number | null, goal: number | null): number | null {
  if (goal == null || goal <= 0 || saved == null) return null;
  return Math.max(0, Math.min(100, Math.round((saved / goal) * 100)));
}

export function monthPlanProgress(state: AppState, key: string): number {
  const plan = state.months.find((month) => month.key === key);
  if (!plan) return 0;
  const items = [...plan.goals, ...plan.tasks, ...plan.milestones];
  return checklistProgress(items);
}
