"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Card, PageHeader, ProgressBar, Stat } from "@/components/ui";
import { MonthBars, Ring } from "@/components/charts";
import { countdownParts, daysUntil, formatLong, todayISO } from "@/lib/dates";
import { goalsCompletion, habitStreak, monthPlanProgress, yearProgress } from "@/lib/progress";
import { MOTIVATIONS, scriptureFor } from "@/lib/scripture";
import { useDay, useLife } from "@/lib/store";
import { MONTHS } from "@/lib/types";

function subscribeClock(onStoreChange: () => void) {
  const id = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(id);
}

function clockSnapshot() {
  return Math.floor(Date.now() / 1000);
}

export default function DashboardPage() {
  const { state } = useLife();
  const { day, setDay } = useDay();
  const seconds = useSyncExternalStore(subscribeClock, clockSnapshot, () => 0);
  const now = seconds === 0 ? null : new Date(seconds * 1000);
  const [motivation, setMotivation] = useState(0);
  const clock = now ?? new Date(2027, 0, 1);
  const scripture = scriptureFor(clock);
  const year = countdownParts(state.yearEnd, clock);
  const weddingDays = daysUntil(state.weddingDate, clock);
  const completed = state.goals.filter((goal) => goal.status === "completed").length;
  const underway = state.goals.filter((goal) => goal.status === "in-progress").length;
  const monthValues = MONTHS.map((key, index) => ({
    label: key.slice(0, 3),
    value: monthPlanProgress(state, key),
    index,
  }));

  useEffect(() => {
    const rotate = window.setInterval(() => setMotivation((value) => (value + 1) % MOTIVATIONS.length), 8000);
    return () => window.clearInterval(rotate);
  }, []);

  return (
    <div>
      <PageHeader
        kicker="My 2027 personal life dashboard"
        title="Good morning, beautiful."
        copy="Welcome to 2027. A new year to grow, build, believe and become."
      />
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <Stat label="Today" value={now ? formatLong(now).split(",")[0] : "—"} hint={now ? formatLong(now) : "Loading the date"} />
        <Stat label="Until December 31" value={`${year.days}d`} hint={`${year.hours}h ${year.minutes}m ${year.seconds}s`} />
        <Stat
          label="Until the wedding"
          value={weddingDays > 0 ? `${weddingDays}` : weddingDays === 0 ? "Today" : "Married"}
          hint={weddingDays > 0 ? "days until June 19, 2027" : "June 19, 2027"}
        />
        <Stat label="Habit streak" value={`${habitStreak(state, todayISO(clock))}`} hint="days of kept habits" />
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <div className="progress-split">
            <div>
              <div className="brand-kicker">Year progress</div>
              <h2 className="serif" style={{ fontSize: 34, margin: "8px 0" }}>Becoming, measured honestly</h2>
              <p className="muted">Calculated from your goals and tasks. Nothing is filled in for show.</p>
              <div className="grid-2" style={{ marginTop: 16 }}>
                <div>
                  <div className="muted">Goals completed</div>
                  <div className="serif" style={{ fontSize: 32 }}>{completed}</div>
                </div>
                <div>
                  <div className="muted">In progress</div>
                  <div className="serif" style={{ fontSize: 32 }}>{underway}</div>
                </div>
              </div>
              <p className="muted">Goals completion: {goalsCompletion(state.goals)}%</p>
            </div>
            <Ring value={yearProgress(state)} label="of the year" />
          </div>
        </Card>
        <Card>
          <div className="brand-kicker">A word for today</div>
          <p className="serif" style={{ fontSize: 28, fontStyle: "italic", lineHeight: 1.25 }}>{MOTIVATIONS[motivation]}</p>
          <button className="btn ghost" onClick={() => setMotivation((value) => (value + 1) % MOTIVATIONS.length)}>Another word</button>
          <div style={{ marginTop: 18 }}>
            <div className="brand-kicker">Daily scripture</div>
            <p className="serif" style={{ fontSize: 22, lineHeight: 1.35 }}>{scripture.text}</p>
            <div className="muted">{scripture.ref} · World English Bible</div>
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2 className="serif" style={{ margin: 0, fontSize: 30 }}>Monthly progress</h2>
            <Link href="/year" className="muted">Open the year</Link>
          </div>
          <div style={{ marginTop: 16 }}>
            <MonthBars values={monthValues} />
          </div>
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0, fontSize: 30 }}>Today, gently</h2>
          <div style={{ display: "grid", gap: 8 }}>
            {day.priorities.map((priority, index) => (
              <input
                key={index}
                className="field"
                value={priority}
                placeholder={`Priority ${index + 1}`}
                onChange={(event) =>
                  setDay((draft) => {
                    draft.priorities[index] = event.target.value;
                  })
                }
              />
            ))}
          </div>
          <div style={{ marginTop: 14 }}>
            <div className="muted" style={{ marginBottom: 8 }}>Habits</div>
            {state.habits.map((habit) => {
              const done = (state.habitLogs[todayISO(clock)] ?? []).includes(habit.id);
              return (
                <label key={habit.id} className="row" style={{ marginBottom: 8 }}>
                  <HabitToggle id={habit.id} done={done} />
                  <span>{habit.title}</span>
                </label>
              );
            })}
          </div>
          <div style={{ marginTop: 8 }}>
            <ProgressBar value={yearProgress(state)} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function HabitToggle({ id, done }: { id: string; done: boolean }) {
  const { update } = useLife();
  const date = todayISO();
  return (
    <button
      className={`check ${done ? "on" : ""}`}
      onClick={() =>
        update((draft) => {
          const current = new Set(draft.habitLogs[date] ?? []);
          if (current.has(id)) current.delete(id);
          else current.add(id);
          draft.habitLogs[date] = [...current];
        })
      }
    >
      {done ? "✓" : ""}
    </button>
  );
}
