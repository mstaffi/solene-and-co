"use client";

import { Card, Checklist, Field, PageHeader, PhotoGallery, ProgressBar } from "@/components/ui";
import { monthKey, uid } from "@/lib/dates";
import { checklistProgress, savingsProgress } from "@/lib/progress";
import { useLife } from "@/lib/store";

function parseMoney(value: string): number | null {
  if (value.trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export default function HomePage() {
  const { state, update } = useLife();
  const savings = savingsProgress(state.home.saved, state.home.savingsGoal);
  const income = state.home.ledger.filter((line) => line.kind === "income").reduce((sum, line) => sum + line.amount, 0);
  const expense = state.home.ledger.filter((line) => line.kind === "expense").reduce((sum, line) => sum + line.amount, 0);

  return (
    <div>
      <PageHeader
        kicker="Home & financial freedom"
        title="A first home, built patiently."
        copy="Enter your own savings, income, and purchase numbers. This page does not assume a target for you."
      />
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Savings tracker</h2>
          <div className="grid-2">
            <label>
              <div className="muted">Saved so far</div>
              <Field value={state.home.saved ?? ""} onChange={(e) => update((d) => { d.home.saved = parseMoney(e.target.value); })} placeholder="Your number" />
            </label>
            <label>
              <div className="muted">Savings goal</div>
              <Field value={state.home.savingsGoal ?? ""} onChange={(e) => update((d) => { d.home.savingsGoal = parseMoney(e.target.value); })} placeholder="Your goal" />
            </label>
          </div>
          <div style={{ marginTop: 16 }}>
            {savings == null ? <p className="muted">Add both numbers to see progress.</p> : (
              <>
                <div className="serif" style={{ fontSize: 32 }}>{savings}%</div>
                <ProgressBar value={savings} />
              </>
            )}
          </div>
          <p className="muted" style={{ marginTop: 12 }}>Home-buying milestones: {checklistProgress(state.home.milestones)}%</p>
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>First-home ownership</h2>
          <Checklist items={state.home.milestones} onChange={(items) => update((d) => { d.home.milestones = items; })} />
        </Card>
      </div>
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Financial goals</h2>
          <Checklist items={state.home.financialGoals} onChange={(items) => update((d) => { d.home.financialGoals = items; })} />
          <h3 className="serif">Financial literacy</h3>
          <Checklist items={state.home.literacy} onChange={(items) => update((d) => { d.home.literacy = items; })} />
          <h3 className="serif">Additional income streams</h3>
          <Checklist items={state.home.incomeStreams} onChange={(items) => update((d) => { d.home.incomeStreams = items; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Income and expenses</h2>
          <p className="muted">Recorded income ${income.toLocaleString()} · expenses ${expense.toLocaleString()}</p>
          {state.home.ledger.map((line) => (
            <div key={line.id} className="grid-2" style={{ marginBottom: 8 }}>
              <Field value={line.label} onChange={(e) => update((d) => { const row = d.home.ledger.find((item) => item.id === line.id); if (row) row.label = e.target.value; })} />
              <Field value={String(line.amount)} onChange={(e) => update((d) => { const row = d.home.ledger.find((item) => item.id === line.id); if (row) row.amount = Number(e.target.value) || 0; })} />
              <select className="select" value={line.kind} onChange={(e) => update((d) => { const row = d.home.ledger.find((item) => item.id === line.id); if (row) row.kind = e.target.value as typeof line.kind; })}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
                <option value="saving">Saving</option>
              </select>
              <button className="btn danger" onClick={() => update((d) => { d.home.ledger = d.home.ledger.filter((item) => item.id !== line.id); })}>Remove</button>
            </div>
          ))}
          <button className="btn soft" onClick={() => update((d) => { d.home.ledger.push({ id: uid(), label: "Entry", amount: 0, kind: "expense", month: monthKey() }); })}>Add entry</button>
          <h3 className="serif">Monthly financial review</h3>
          <textarea className="area" value={state.home.monthlyReview} onChange={(e) => update((d) => { d.home.monthlyReview = e.target.value; })} />
        </Card>
      </div>
      <Card>
        <h2 className="serif" style={{ marginTop: 0 }}>Dream home inspiration</h2>
        <PhotoGallery cards={state.home.dreamHome} allowReorder onChange={(cards) => update((d) => { d.home.dreamHome = cards; })} />
        <h3 className="serif">Notes</h3>
        <textarea className="area" value={state.home.notes} onChange={(e) => update((d) => { d.home.notes = e.target.value; })} />
      </Card>
    </div>
  );
}
