"use client";

import { Card, Checklist, Field, PageHeader, PhotoGallery, Stat } from "@/components/ui";
import { daysUntil, uid } from "@/lib/dates";
import { checklistProgress } from "@/lib/progress";
import { useLife } from "@/lib/store";

function money(value: number | null) {
  return value == null ? "" : String(value);
}

function parseMoney(value: string): number | null {
  if (value.trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export default function MarriagePage() {
  const { state, update } = useLife();
  const days = daysUntil(state.weddingDate);
  const planned = state.wedding.budgetLines.reduce((sum, line) => sum + (line.planned ?? 0), 0);
  const spent = state.wedding.budgetLines.reduce((sum, line) => sum + (line.spent ?? 0), 0);
  const hasBudget = state.wedding.budgetLines.some((line) => line.planned != null || line.spent != null);

  return (
    <div>
      <PageHeader kicker="Marriage & wedding" title="June 19, 2027" copy="A countdown, a plan, and a place to imagine the marriage that begins after the day." />
      <div className="grid-3" style={{ marginBottom: 16 }}>
        <Stat label="Wedding countdown" value={days > 0 ? `${days} days` : days === 0 ? "Today" : "Married"} hint="until June 19, 2027" />
        <Stat label="Checklist" value={`${checklistProgress(state.wedding.checklist)}%`} hint="from completed planning items" />
        <Stat label="Budget recorded" value={hasBudget ? `$${spent.toLocaleString()}` : "—"} hint={hasBudget ? `of $${planned.toLocaleString()} planned` : "Enter your own numbers"} />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="floral" src="/photos/rings.jpg" alt="Wedding rings among flowers" style={{ marginBottom: 16 }} />

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Wedding planning checklist</h2>
          <Checklist items={state.wedding.checklist} onChange={(items) => update((d) => { d.wedding.checklist = items; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Marriage preparation</h2>
          <Checklist items={state.wedding.marriageGoals} onChange={(items) => update((d) => { d.wedding.marriageGoals = items; })} />
          <h3 className="serif">Beyond the wedding day</h3>
          <p className="muted">The kind of marriage and home we want to build together.</p>
          <textarea className="area" style={{ minHeight: 150 }} value={state.wedding.beyond} onChange={(e) => update((d) => { d.wedding.beyond = e.target.value; })} />
        </Card>
      </div>

      <Card className="" >
        <h2 className="serif" style={{ marginTop: 0 }}>Budget tracker</h2>
        <p className="muted">Leave a number blank until you know it. No target is assumed.</p>
        {state.wedding.budgetLines.map((line) => (
          <div key={line.id} className="grid-3" style={{ marginBottom: 8 }}>
            <Field value={line.label} onChange={(e) => update((d) => { const row = d.wedding.budgetLines.find((item) => item.id === line.id); if (row) row.label = e.target.value; })} />
            <Field placeholder="Planned" value={money(line.planned)} onChange={(e) => update((d) => { const row = d.wedding.budgetLines.find((item) => item.id === line.id); if (row) row.planned = parseMoney(e.target.value); })} />
            <Field placeholder="Spent" value={money(line.spent)} onChange={(e) => update((d) => { const row = d.wedding.budgetLines.find((item) => item.id === line.id); if (row) row.spent = parseMoney(e.target.value); })} />
          </div>
        ))}
        <button className="btn soft" onClick={() => update((d) => { d.wedding.budgetLines.push({ id: uid(), label: "New line", planned: null, spent: null }); })}>Add budget line</button>
      </Card>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Vendor tracker</h2>
          {state.wedding.vendors.map((vendor) => (
            <div key={vendor.id} style={{ display: "grid", gap: 6, marginBottom: 12 }}>
              <Field placeholder="Vendor name" value={vendor.name} onChange={(e) => update((d) => { const row = d.wedding.vendors.find((item) => item.id === vendor.id); if (row) row.name = e.target.value; })} />
              <div className="grid-2">
                <Field placeholder="Role" value={vendor.role} onChange={(e) => update((d) => { const row = d.wedding.vendors.find((item) => item.id === vendor.id); if (row) row.role = e.target.value; })} />
                <Field placeholder="Status" value={vendor.status} onChange={(e) => update((d) => { const row = d.wedding.vendors.find((item) => item.id === vendor.id); if (row) row.status = e.target.value; })} />
              </div>
              <Field placeholder="Contact" value={vendor.contact} onChange={(e) => update((d) => { const row = d.wedding.vendors.find((item) => item.id === vendor.id); if (row) row.contact = e.target.value; })} />
              <button className="btn danger" onClick={() => update((d) => { d.wedding.vendors = d.wedding.vendors.filter((item) => item.id !== vendor.id); })}>Remove vendor</button>
            </div>
          ))}
          <button className="btn soft" onClick={() => update((d) => { d.wedding.vendors.push({ id: uid(), name: "", role: "", contact: "", status: "Researching", cost: null, paid: null }); })}>Add vendor</button>
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Payment deadlines</h2>
          {state.wedding.payments.map((payment) => (
            <div key={payment.id} className="row" style={{ marginBottom: 8, flexWrap: "wrap" }}>
              <button className={`check ${payment.paid ? "on" : ""}`} onClick={() => update((d) => { const row = d.wedding.payments.find((item) => item.id === payment.id); if (row) row.paid = !row.paid; })}>{payment.paid ? "✓" : ""}</button>
              <Field value={payment.label} onChange={(e) => update((d) => { const row = d.wedding.payments.find((item) => item.id === payment.id); if (row) row.label = e.target.value; })} />
              <Field type="date" value={payment.due} onChange={(e) => update((d) => { const row = d.wedding.payments.find((item) => item.id === payment.id); if (row) row.due = e.target.value; })} />
              <Field placeholder="Amount" value={money(payment.amount)} onChange={(e) => update((d) => { const row = d.wedding.payments.find((item) => item.id === payment.id); if (row) row.amount = parseMoney(e.target.value); })} />
            </div>
          ))}
          <button className="btn soft" onClick={() => update((d) => { d.wedding.payments.push({ id: uid(), label: "Payment", due: "2027-06-01", amount: null, paid: false }); })}>Add payment</button>
          <h3 className="serif">Guest list progress</h3>
          <div className="grid-2">
            {(["invited", "confirmed", "declined", "pending"] as const).map((key) => (
              <Field
                key={key}
                placeholder={key}
                value={state.wedding.guests[key] ?? ""}
                onChange={(e) => update((d) => { d.wedding.guests[key] = parseMoney(e.target.value); })}
              />
            ))}
          </div>
        </Card>
      </div>

      <Card className="">
        <div style={{ marginTop: 16 }}>
          <h2 className="serif" style={{ marginTop: 0 }}>Important appointments</h2>
          {state.wedding.appointments.map((appointment) => (
            <div key={appointment.id} className="grid-2" style={{ marginBottom: 8 }}>
              <Field value={appointment.title} onChange={(e) => update((d) => { const row = d.wedding.appointments.find((item) => item.id === appointment.id); if (row) row.title = e.target.value; })} />
              <Field type="date" value={appointment.date} onChange={(e) => update((d) => { const row = d.wedding.appointments.find((item) => item.id === appointment.id); if (row) row.date = e.target.value; })} />
              <Field placeholder="Time" value={appointment.time} onChange={(e) => update((d) => { const row = d.wedding.appointments.find((item) => item.id === appointment.id); if (row) row.time = e.target.value; })} />
              <Field placeholder="Place" value={appointment.place} onChange={(e) => update((d) => { const row = d.wedding.appointments.find((item) => item.id === appointment.id); if (row) row.place = e.target.value; })} />
            </div>
          ))}
          <button className="btn soft" onClick={() => update((d) => { d.wedding.appointments.push({ id: uid(), title: "Appointment", date: "2027-02-01", time: "", place: "", notes: "" }); })}>Add appointment</button>
        </div>
      </Card>

      <div style={{ marginTop: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Wedding inspiration</h2>
          <PhotoGallery cards={state.wedding.inspiration} allowReorder onChange={(cards) => update((d) => { d.wedding.inspiration = cards; })} />
        </Card>
      </div>
    </div>
  );
}
