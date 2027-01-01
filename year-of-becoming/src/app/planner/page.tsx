"use client";

import { useMemo, useState } from "react";
import { Card, Field, GrowArea, PageHeader } from "@/components/ui";
import { todayISO, uid, weekKey } from "@/lib/dates";
import { useDay, useLife } from "@/lib/store";
import type { Priority } from "@/lib/types";

export default function PlannerPage() {
  const { state, update } = useLife();
  const [date, setDate] = useState(todayISO());
  const { day, setDay } = useDay(date);
  const week = weekKey(new Date(`${date}T12:00:00`));
  const weekLog = state.weeks[week] ?? { key: week, goals: "", tasks: "", reflection: "", wins: "", improve: "" };
  const [title, setTitle] = useState("");
  const tasks = useMemo(() => state.tasks.filter((task) => task.date === date), [state.tasks, date]);
  const habitDays = state.habits.length === 0 ? 0 : Math.round(((state.habitLogs[date] ?? []).length / state.habits.length) * 100);

  function saveWeek(patch: Partial<typeof weekLog>) {
    update((draft) => {
      draft.weeks[week] = { ...weekLog, ...patch, key: week };
    });
  }

  return (
    <div>
      <PageHeader kicker="Daily & weekly planner" title="A day you can keep." copy="Priorities, tasks, habits, prayer, and the week around them." />
      <div className="row" style={{ marginBottom: 16 }}>
        <Field type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </div>
      <div className="grid-2">
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Today’s priorities</h2>
          {day.priorities.map((priority, index) => (
            <Field key={index} style={{ marginBottom: 8 }} value={priority} placeholder={`Priority ${index + 1}`} onChange={(e) => setDay((d) => { d.priorities[index] = e.target.value; })} />
          ))}
          <h3 className="serif">To-do list</h3>
          {tasks.map((task) => (
            <div key={task.id} className="row" style={{ marginBottom: 8 }}>
              <button className={`check ${task.done ? "on" : ""}`} onClick={() => update((d) => { const row = d.tasks.find((item) => item.id === task.id); if (row) row.done = !row.done; })}>{task.done ? "✓" : ""}</button>
              <div style={{ flex: "1 1 180px", minWidth: 0 }}>
                <GrowArea value={task.title} onChange={(title) => update((d) => { const row = d.tasks.find((item) => item.id === task.id); if (row) row.title = title; })} />
              </div>
              <button className="btn danger" onClick={() => update((d) => { d.tasks = d.tasks.filter((item) => item.id !== task.id); })}>Delete</button>
            </div>
          ))}
          <form className="row" onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim()) return;
            update((d) => { d.tasks.push({ id: uid(), title: title.trim(), done: false, date, category: "general", priority: "medium" as Priority }); });
            setTitle("");
          }}>
            <Field value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task" />
            <button className="btn soft" type="submit">Add</button>
          </form>
          <h3 className="serif" style={{ marginTop: 18 }}>Habit checklist · {habitDays}%</h3>
          {state.habits.map((habit) => {
            const done = (state.habitLogs[date] ?? []).includes(habit.id);
            return (
              <label key={habit.id} className="row" style={{ marginBottom: 6 }}>
                <button className={`check ${done ? "on" : ""}`} onClick={() => update((d) => {
                  const current = new Set(d.habitLogs[date] ?? []);
                  if (current.has(habit.id)) current.delete(habit.id); else current.add(habit.id);
                  d.habitLogs[date] = [...current];
                })}>{done ? "✓" : ""}</button>
                {habit.title}
              </label>
            );
          })}
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Prayer and scripture</h2>
          <textarea className="area" placeholder="Scripture" value={day.scripture} onChange={(e) => setDay((d) => { d.scripture = e.target.value; })} />
          <textarea className="area" style={{ marginTop: 8 }} placeholder="Prayer" value={day.prayer} onChange={(e) => setDay((d) => { d.prayer = e.target.value; })} />
          <h3 className="serif">Notes</h3>
          <textarea className="area" value={day.notes} onChange={(e) => setDay((d) => { d.notes = e.target.value; })} />
          <h3 className="serif">Daily gratitude</h3>
          <textarea className="area" value={day.gratitude} onChange={(e) => setDay((d) => { d.gratitude = e.target.value; })} />
        </Card>
      </div>
      <Card className="">
        <div style={{ marginTop: 16 }}>
          <h2 className="serif" style={{ marginTop: 0 }}>This week</h2>
          <p className="muted">Week of {week}</p>
          <div className="grid-2">
            <label>Weekly goals<textarea className="area" value={weekLog.goals} onChange={(e) => saveWeek({ goals: e.target.value })} /></label>
            <label>Important tasks<textarea className="area" value={weekLog.tasks} onChange={(e) => saveWeek({ tasks: e.target.value })} /></label>
            <label>Wins of the week<textarea className="area" value={weekLog.wins} onChange={(e) => saveWeek({ wins: e.target.value })} /></label>
            <label>What needs improvement<textarea className="area" value={weekLog.improve} onChange={(e) => saveWeek({ improve: e.target.value })} /></label>
          </div>
          <label>Weekly reflection<textarea className="area" value={weekLog.reflection} onChange={(e) => saveWeek({ reflection: e.target.value })} /></label>
          <p className="muted">Habit consistency today: {habitDays}%</p>
        </div>
      </Card>
    </div>
  );
}
