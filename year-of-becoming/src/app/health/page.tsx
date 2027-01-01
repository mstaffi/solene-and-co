"use client";

import { Card, Checklist, Field, Notes, PageHeader } from "@/components/ui";
import { useDay, useLife } from "@/lib/store";

export default function HealthPage() {
  const { state, update } = useLife();
  const { day, setDay } = useDay();
  const goal = state.health.waterGoal || 8;

  return (
    <div>
      <PageHeader
        kicker="Health & lifestyle"
        title="Care that can last."
        copy="Movement, meals, water, and sleep — tracked as sustainable habits, never as restriction."
      />
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Today</h2>
          <label className="row"><input type="checkbox" checked={day.movement} onChange={(e) => setDay((d) => { d.movement = e.target.checked; })} /> I moved today</label>
          <label className="row"><input type="checkbox" checked={day.eating} onChange={(e) => setDay((d) => { d.eating = e.target.checked; })} /> I ate in a balanced way</label>
          <p className="muted">Water · {day.water} of {goal}</p>
          <div className="row" style={{ flexWrap: "wrap" }}>
            {Array.from({ length: goal }).map((_, index) => (
              <button
                key={index}
                className={`check ${day.water > index ? "on" : ""}`}
                onClick={() => setDay((d) => { d.water = d.water === index + 1 ? index : index + 1; })}
              >
                {day.water > index ? "✓" : ""}
              </button>
            ))}
          </div>
          <label style={{ display: "block", marginTop: 12 }}>
            <div className="muted">Daily water goal</div>
            <Field value={String(goal)} onChange={(e) => update((d) => { d.health.waterGoal = Number(e.target.value) || 8; })} />
          </label>
          <label style={{ display: "block", marginTop: 12 }}>
            <div className="muted">Sleep, in hours</div>
            <Field value={day.sleep ?? ""} onChange={(e) => setDay((d) => { d.sleep = e.target.value === "" ? null : Number(e.target.value); })} />
          </label>
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Weekly wellness goals</h2>
          <Checklist items={state.health.weeklyGoals} onChange={(items) => update((d) => { d.health.weeklyGoals = items; })} />
          <h3 className="serif">Monthly lifestyle reflection</h3>
          <textarea className="area" value={state.health.monthlyReflection} onChange={(e) => update((d) => { d.health.monthlyReflection = e.target.value; })} />
        </Card>
      </div>
      <Card>
        <h2 className="serif" style={{ marginTop: 0 }}>Healthy recipe collection</h2>
        <Notes entries={state.health.recipes} titlePlaceholder="Recipe" onChange={(entries) => update((d) => { d.health.recipes = entries; })} />
      </Card>
    </div>
  );
}
