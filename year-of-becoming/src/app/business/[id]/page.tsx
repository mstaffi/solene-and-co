"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Card, Checklist, Field, Notes, PageHeader } from "@/components/ui";
import { MonthBars } from "@/components/charts";
import { uid } from "@/lib/dates";
import { checklistProgress } from "@/lib/progress";
import { useLife } from "@/lib/store";

export default function BusinessWorkspacePage() {
  const params = useParams<{ id: string }>();
  const { state, update } = useLife();
  const business = state.businesses.find((item) => item.id === params.id);

  if (!business) {
    return (
      <Card>
        <p>This business workspace is not here.</p>
        <Link href="/business">Back to businesses</Link>
      </Card>
    );
  }

  const sections = [
    ["goals", "Business goals"],
    ["tasks", "Tasks and projects"],
    ["milestones", "Monthly milestones"],
    ["products", "Product development"],
    ["marketing", "Marketing goals"],
  ] as const;

  const revenue = business.revenue.reduce((sum, item) => sum + item.amount, 0);
  const chart = business.revenue.slice(-6).map((item) => ({ label: item.date.slice(5), value: Math.min(100, item.amount) }));

  return (
    <div>
      <PageHeader kicker="Business workspace" title={business.name} copy={business.tagline} />
      <Field
        value={business.tagline}
        onChange={(event) => update((draft) => { const row = draft.businesses.find((item) => item.id === business.id); if (row) row.tagline = event.target.value; })}
      />
      <div className="grid-2" style={{ marginTop: 16 }}>
        {sections.map(([key, label]) => (
          <Card key={key}>
            <h2 className="serif" style={{ marginTop: 0 }}>{label}</h2>
            <p className="muted">{checklistProgress(business[key])}%</p>
            <Checklist
              items={business[key]}
              onChange={(items) => update((draft) => { const row = draft.businesses.find((item) => item.id === business.id); if (row) row[key] = items; })}
            />
          </Card>
        ))}
      </div>
      <div className="grid-2" style={{ marginTop: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Ideas and notes</h2>
          <Notes entries={business.ideas} titlePlaceholder="An idea" onChange={(entries) => update((draft) => { const row = draft.businesses.find((item) => item.id === business.id); if (row) row.ideas = entries; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Revenue tracker</h2>
          <p className="serif" style={{ fontSize: 32 }}>${revenue.toLocaleString()}</p>
          {chart.length > 0 ? <MonthBars values={chart} /> : <p className="muted">Add revenue when it arrives. Nothing is assumed.</p>}
          {business.revenue.map((entry) => (
            <div key={entry.id} className="grid-2" style={{ marginBottom: 8 }}>
              <Field value={entry.label} onChange={(e) => update((draft) => { const row = draft.businesses.find((item) => item.id === business.id)?.revenue.find((item) => item.id === entry.id); if (row) row.label = e.target.value; })} />
              <Field value={String(entry.amount)} onChange={(e) => update((draft) => { const row = draft.businesses.find((item) => item.id === business.id)?.revenue.find((item) => item.id === entry.id); if (row) row.amount = Number(e.target.value) || 0; })} />
            </div>
          ))}
          <button className="btn soft" onClick={() => update((draft) => { const row = draft.businesses.find((item) => item.id === business.id); row?.revenue.push({ id: uid(), label: "Revenue", amount: 0, date: new Date().toISOString().slice(0, 10) }); })}>Add revenue</button>
        </Card>
      </div>
    </div>
  );
}
