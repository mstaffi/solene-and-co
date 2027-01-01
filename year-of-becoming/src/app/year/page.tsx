"use client";

import Link from "next/link";
import { Card, PageHeader, ProgressBar } from "@/components/ui";
import { monthPlanProgress } from "@/lib/progress";
import { useLife } from "@/lib/store";

export default function YearPage() {
  const { state } = useLife();
  const timeline = state.months.flatMap((month) =>
    month.milestones.filter((item) => item.done).map((item) => ({ month: month.name, title: item.title })),
  );
  const completedGoals = state.goals.filter((goal) => goal.status === "completed");

  return (
    <div>
      <PageHeader kicker="My year at a glance" title="Twelve months, held gently." copy="Open a month to plan its theme, goals, dates, tasks, milestones, and reflection." />
      <div className="grid-3">
        {state.months.map((month) => {
          const progress = monthPlanProgress(state, month.key);
          return (
            <Link key={month.key} href={`/year/${month.key}`} style={{ textDecoration: "none", color: "inherit" }}>
              <Card>
                <div className="brand-kicker">{month.name} 2027</div>
                <h2 className="serif" style={{ fontSize: 32, margin: "8px 0" }}>{month.theme || "Name this month"}</h2>
                <p className="muted">{month.goals[0]?.title || "Add a main goal"}</p>
                <ProgressBar value={progress} />
                <p className="muted" style={{ marginTop: 8 }}>{progress}% of this month’s plans</p>
              </Card>
            </Link>
          );
        })}
      </div>
      <Card className="">
        <div style={{ marginTop: 16 }}>
          <h2 className="serif" style={{ marginTop: 0 }}>Year-long timeline</h2>
          {timeline.length === 0 && completedGoals.length === 0 ? (
            <p className="muted">Completed milestones will appear here as you mark them.</p>
          ) : (
            <ol style={{ paddingLeft: 18, lineHeight: 1.8 }}>
              {completedGoals.map((goal) => (
                <li key={goal.id}>{goal.title}</li>
              ))}
              {timeline.map((item) => (
                <li key={`${item.month}-${item.title}`}>{item.month}: {item.title}</li>
              ))}
            </ol>
          )}
        </div>
      </Card>
    </div>
  );
}
