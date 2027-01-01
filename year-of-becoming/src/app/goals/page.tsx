"use client";

import { useState } from "react";
import { Card, Field, PageHeader, ProgressBar } from "@/components/ui";
import { Radar } from "@/components/charts";
import { uid } from "@/lib/dates";
import { goalProgress, goalsCompletion, lifeBalance } from "@/lib/progress";
import { useLife } from "@/lib/store";
import { CATEGORIES, type CategoryId, type GoalStatus, type Priority } from "@/lib/types";

export default function GoalsPage() {
  const { state, update } = useLife();
  const balance = lifeBalance(state);
  const attention = [...balance].sort((a, b) => a.value - b.value)[0];
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategoryId>("faith");

  return (
    <div>
      <PageHeader kicker="Goals & progress" title="Intention, made visible." copy="Percentages come from completed goals, milestones, and tasks. Nothing is inflated." />
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Life balance</h2>
          <Radar values={balance.map((item) => ({ label: item.short, value: item.value }))} />
          <p className="muted">Goals completion: {goalsCompletion(state.goals)}%</p>
          {attention ? <p>The area asking for more attention is {attention.label.toLowerCase()}, at {attention.value}%.</p> : null}
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Add a goal</h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!title.trim()) return;
              update((draft) => {
                draft.goals.push({
                  id: uid(),
                  title: title.trim(),
                  category,
                  deadline: "2027-12-31",
                  priority: "medium",
                  status: "not-started",
                  progress: 0,
                  milestones: [],
                  notes: "",
                });
              });
              setTitle("");
            }}
            style={{ display: "grid", gap: 8 }}
          >
            <Field value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Goal" />
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
              {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
            <button className="btn" type="submit">Save goal</button>
          </form>
        </Card>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {state.goals.map((goal) => {
          const progress = goalProgress(goal);
          return (
            <Card key={goal.id}>
              <div className="grid-2">
                <Field value={goal.title} onChange={(e) => update((d) => { const row = d.goals.find((item) => item.id === goal.id); if (row) row.title = e.target.value; })} />
                <select className="select" value={goal.category} onChange={(e) => update((d) => { const row = d.goals.find((item) => item.id === goal.id); if (row) row.category = e.target.value as CategoryId; })}>
                  {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
                <Field type="date" value={goal.deadline} onChange={(e) => update((d) => { const row = d.goals.find((item) => item.id === goal.id); if (row) row.deadline = e.target.value; })} />
                <select className="select" value={goal.priority} onChange={(e) => update((d) => { const row = d.goals.find((item) => item.id === goal.id); if (row) row.priority = e.target.value as Priority; })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <select className="select" value={goal.status} onChange={(e) => update((d) => { const row = d.goals.find((item) => item.id === goal.id); if (row) row.status = e.target.value as GoalStatus; })}>
                  <option value="not-started">Not started</option>
                  <option value="in-progress">In progress</option>
                  <option value="completed">Completed</option>
                </select>
                {goal.milestones.length === 0 ? (
                  <Field value={String(goal.progress)} onChange={(e) => update((d) => { const row = d.goals.find((item) => item.id === goal.id); if (row) row.progress = Number(e.target.value) || 0; })} />
                ) : <div className="muted">Progress follows milestones</div>}
              </div>
              <div style={{ margin: "12px 0" }}>
                <ProgressBar value={progress} />
                <div className="muted">{progress}%</div>
              </div>
              {goal.milestones.map((milestone) => (
                <div key={milestone.id} className="row" style={{ marginBottom: 6 }}>
                  <button className={`check ${milestone.done ? "on" : ""}`} onClick={() => update((d) => { const row = d.goals.find((item) => item.id === goal.id)?.milestones.find((item) => item.id === milestone.id); if (row) row.done = !row.done; })}>{milestone.done ? "✓" : ""}</button>
                  <Field value={milestone.title} onChange={(e) => update((d) => { const row = d.goals.find((item) => item.id === goal.id)?.milestones.find((item) => item.id === milestone.id); if (row) row.title = e.target.value; })} />
                </div>
              ))}
              <button className="btn ghost" onClick={() => update((d) => { d.goals.find((item) => item.id === goal.id)?.milestones.push({ id: uid(), title: "Milestone", done: false }); })}>Add milestone</button>
              <textarea className="area" style={{ marginTop: 8 }} value={goal.notes} onChange={(e) => update((d) => { const row = d.goals.find((item) => item.id === goal.id); if (row) row.notes = e.target.value; })} />
              <button className="btn danger" style={{ marginTop: 8 }} onClick={() => update((d) => { d.goals = d.goals.filter((item) => item.id !== goal.id); })}>Delete goal</button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
