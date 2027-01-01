"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Card, Checklist, Field, PageHeader } from "@/components/ui";
import { uid } from "@/lib/dates";
import { useLife } from "@/lib/store";

export default function MonthPage() {
  const params = useParams<{ month: string }>();
  const { state, update } = useLife();
  const month = state.months.find((item) => item.key === params.month);

  if (!month) {
    return (
      <Card>
        <p>That month is not part of 2027.</p>
        <Link href="/year">Back to the year</Link>
      </Card>
    );
  }

  const index = state.months.findIndex((item) => item.key === month.key);

  return (
    <div>
      <PageHeader kicker={`${month.name} 2027`} title={month.theme || month.name} copy="Plan this month, then return whenever the days change." />
      <Card>
        <div className="muted">Monthly theme</div>
        <Field value={month.theme} onChange={(e) => update((d) => { d.months[index].theme = e.target.value; })} />
        <h2 className="serif">Main goals</h2>
        <Checklist items={month.goals} onChange={(items) => update((d) => { d.months[index].goals = items; })} />
        <h2 className="serif">Tasks</h2>
        <Checklist items={month.tasks} onChange={(items) => update((d) => { d.months[index].tasks = items; })} />
        <h2 className="serif">Milestones</h2>
        <Checklist items={month.milestones} onChange={(items) => update((d) => { d.months[index].milestones = items; })} />
        <h2 className="serif">Important dates</h2>
        {month.dates.map((item) => (
          <div key={item.id} className="grid-2" style={{ marginBottom: 8 }}>
            <Field value={item.title} onChange={(e) => update((d) => { const row = d.months[index].dates.find((entry) => entry.id === item.id); if (row) row.title = e.target.value; })} />
            <Field type="date" value={item.date} onChange={(e) => update((d) => { const row = d.months[index].dates.find((entry) => entry.id === item.id); if (row) row.date = e.target.value; })} />
          </div>
        ))}
        <button className="btn soft" onClick={() => update((d) => { d.months[index].dates.push({ id: uid(), title: "Important date", date: `2027-${String(index + 1).padStart(2, "0")}-01` }); })}>Add a date</button>
        <h2 className="serif">Monthly reflection</h2>
        <textarea className="area" value={month.reflection} onChange={(e) => update((d) => { d.months[index].reflection = e.target.value; })} />
      </Card>
    </div>
  );
}
