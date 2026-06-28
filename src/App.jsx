import { useState, useEffect, useCallback } from "react";
import {
  Users,
  ListChecks,
  CalendarCheck,
  Wallet,
  Plus,
  X,
  Check,
  Trash2,
  LayoutDashboard,
  Pencil,
  AlertCircle,
  TrendingUp,
  Award,
} from "lucide-react";

const STORAGE_KEY = "greatbridge-team-ledger-v1";

const ROLE_SUGGESTIONS = [
  "Application Agent",
  "Group/Content Poster",
  "Referral Rep",
  "Influencer Partner",
];
const PAYTYPE_SUGGESTIONS = ["Per Task", "Per Referral", "Per Enrollment", "Retainer"];
const TASKTYPE_SUGGESTIONS = [
  "HELB Application",
  "Inter-Institutional Transfer",
  "KRA PIN Registration",
  "Single Parent Certificate",
  "Sponsorship Document",
  "Admission Letter Download",
  "KMTC Intake Application",
  "Referral Bonus",
  "Course Enrollment (Influencer)",
];

const SERVICES = [
  { name: "HELB Application", target: 50000, price: 500 },
  { name: "Single Parent Certificate", target: 45000, price: 300 },
  { name: "KRA PIN Registration", target: 7500, price: 150 },
  { name: "Sponsorship Document", target: 20000, price: 200 },
  { name: "Inter-Institutional Transfer", target: 25000, price: 500 },
  { name: "KMTC Intake Application", target: 5000, price: 500 },
  { name: "Admission Letter Download", target: 5000, price: 100 },
  { name: "Computer Packages Course", target: 86913, price: 999 },
  { name: "Web Dev/Graphic Design/Cybersecurity", target: 45000, price: 3000 },
];
const TOTAL_TARGET = SERVICES.reduce((s, x) => s + x.target, 0);
const SPRINT_START = "2026-07-01";
const SPRINT_END = "2026-08-31";
const SOURCE_OPTIONS = ["Group", "Referral", "Influencer", "Direct", "Other"];
const GROUP_SUGGESTIONS = ["Group 1", "Group 2", "Group 3", "Group 4", "Group 5"];

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function todayStr() {
  return new Date().toISOString().slice(0, 10);
}
function formatKsh(n) {
  const v = Number(n) || 0;
  return `KSh ${v.toLocaleString()}`;
}
function formatDate(d) {
  if (!d) return "—";
  const dt = new Date(d + "T00:00:00");
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
}
function monthKey(d) {
  return (d || "").slice(0, 7);
}
function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
function computeSprintPace(actual) {
  const start = new Date(SPRINT_START + "T00:00:00");
  const end = new Date(SPRINT_END + "T00:00:00");
  const today = new Date(todayStr() + "T00:00:00");
  const totalDays = Math.round((end - start) / 86400000) + 1;
  let elapsed = Math.round((today - start) / 86400000) + 1;
  elapsed = clamp(elapsed, 0, totalDays);
  const daysRemaining = totalDays - elapsed;
  const expected = (elapsed / totalDays) * TOTAL_TARGET;
  const diff = actual - expected;
  const remainingToTarget = Math.max(TOTAL_TARGET - actual, 0);
  const perDayNeeded = daysRemaining > 0 ? remainingToTarget / daysRemaining : remainingToTarget;
  return { totalDays, elapsed, daysRemaining, expected, diff, perDayNeeded, remainingToTarget };
}

const STYLES = `
.gb-bg { background-color: #F3EEE1; background-image: repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(31,45,36,0.06) 32px); }
.gb-ink { color: #1F2D24; }
.gb-muted { color: #786F5C; }
.gb-rule-border { border-color: #E0D8C2; }
.gb-card { background-color: #FBF7EC; border: 1px solid #E4DCC3; }
.gb-card-shadow { box-shadow: 0 8px 24px -8px rgba(31,45,36,0.20); }
.gb-btn-primary { background-color: #1F2D24; color: #F5F1E6; }
.gb-btn-primary:hover { background-color: #16221A; }
.gb-sidebar { background-color: #1F2D24; }
.gb-sidebar-text { color: #ECE7D8; }
.gb-sidebar-muted { color: #9CA08C; }
.gb-sidebar-item { color: #ECE7D8; }
.gb-sidebar-item:hover { background-color: rgba(255,255,255,0.07); }
.gb-sidebar-item-active { background-color: rgba(255,255,255,0.10); color: #BCE3C9; }
.gb-sidebar-link { color: #9CA08C; }
.gb-sidebar-link:hover { color: #E0A45A; }
.gb-sidebar-warn { color: #E0A45A; }
.gb-sidebar-accent { color: #8FD1A6; }
.gb-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
.gb-accent-green { color: #3F7553; }
.gb-bg-green { background-color: #3F7553; }
.gb-accent-amber { color: #A8672E; }
.gb-track { background-color: #E9E1CB; }
.gb-badge-green { background-color: #E1EEE3; color: #2F5B41; }
.gb-badge-amber { background-color: #F3E4D3; color: #8A5323; }
.gb-badge-gray { background-color: #ECE4D0; color: #786F5C; }
.gb-notice { background-color: #FBF3E6; color: #8A5323; border: 1px solid #ECD9B8; }
.gb-input { border: 1px solid #DCD3BC; color: #1F2D24; }
.gb-input:focus { outline: none; border-color: #3F7553; box-shadow: 0 0 0 2px rgba(63,117,83,0.25); }
`;

function Badge({ children, tone = "gray" }) {
  const tones = {
    green: "gb-badge-green",
    amber: "gb-badge-amber",
    gray: "gb-badge-gray",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

function Field({ label, children, required }) {
  return (
    <label className="block mb-3">
      <span className="block text-xs font-medium gb-muted uppercase tracking-wide mb-1">
        {label} {required && <span className="gb-accent-amber">*</span>}
      </span>
      {children}
    </label>
  );
}

function TextInput(props) {
  return (
    <input
      {...props}
      className={`gb-input w-full rounded-md px-3 py-2 text-sm ${props.className || ""}`}
    />
  );
}

function SelectInput({ children, ...props }) {
  return (
    <select {...props} className="gb-input w-full rounded-md px-3 py-2 text-sm bg-white">
      {children}
    </select>
  );
}

function Modal({ title, onClose, children, onSubmit, submitLabel = "Save" }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
    >
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl gb-card gb-card-shadow p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold gb-ink">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-gray-100" aria-label="Close">
            <X size={18} className="gb-muted" />
          </button>
        </div>
        <form onSubmit={onSubmit}>
          {children}
          <div className="flex gap-2 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-md border gb-rule-border px-4 py-2 text-sm font-medium gb-ink hover:bg-gray-50"
            >
              Cancel
            </button>
            <button type="submit" className="flex-1 rounded-md gb-btn-primary px-4 py-2 text-sm font-medium">
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StatCard({ label, value, tone }) {
  return (
    <div className="gb-card rounded-xl p-4">
      <p className="text-xs uppercase tracking-wide gb-muted mb-1">{label}</p>
      <p className={`text-xl sm:text-2xl font-semibold gb-mono ${tone || ""}`}>{value}</p>
    </div>
  );
}

function EmptyState({ text }) {
  return <div className="gb-card rounded-xl p-6 text-center text-sm gb-muted">{text}</div>;
}

function BarList({ items, barClass = "gb-bg-green", valueFormatter }) {
  const maxValue = items.reduce((m, it) => Math.max(m, it.value), 0) || 1;
  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <div key={item.label + "-" + idx}>
          <div className="flex justify-between text-sm mb-1">
            <span>
              {item.rank ? <span className="gb-mono gb-muted mr-1">{item.rank}</span> : null}
              {item.label}
            </span>
            <span className="gb-mono gb-muted">{valueFormatter ? valueFormatter(item.value) : item.value}</span>
          </div>
          <div className="h-2 rounded-full gb-track">
            <div className={`h-2 rounded-full ${barClass}`} style={{ width: `${(item.value / maxValue) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function DashboardView({
  activeCount,
  payrollOwed,
  revenueCollected,
  topContributors,
  maxContributor,
  hasEmployees,
  onAddEmployee,
  pace,
}) {
  const aheadOrBehind = pace.diff >= 0;
  return (
    <div>
      <div className="mb-6">
        <p className="text-xs uppercase tracking-wide gb-muted">Page 01</p>
        <h2 className="text-xl font-semibold">Ledger overview</h2>
      </div>

      <div className="gb-card rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium">Sprint pace · Jul–Aug 2026</p>
          <span className="text-xs gb-muted gb-mono">
            Day {pace.elapsed} of {pace.totalDays}
          </span>
        </div>
        <p className={`text-lg font-semibold ${aheadOrBehind ? "gb-accent-green" : "gb-accent-amber"}`}>
          {aheadOrBehind ? `Ahead of pace by ${formatKsh(pace.diff)}` : `Behind pace by ${formatKsh(-pace.diff)}`}
        </p>
        <p className="text-xs gb-muted mt-1">
          {pace.daysRemaining > 0
            ? `Need ${formatKsh(pace.perDayNeeded)}/day for the rest of the sprint to hit ${formatKsh(TOTAL_TARGET)}.`
            : pace.remainingToTarget > 0
            ? `Sprint window closed — still ${formatKsh(pace.remainingToTarget)} short of target.`
            : "Target reached! 🎉"}
        </p>
      </div>

      {!hasEmployees && (
        <div className="gb-card rounded-xl p-6 mb-6 text-center">
          <p className="text-sm gb-muted mb-3">
            Your ledger is empty. Add your first team member to start tracking tasks, attendance and pay.
          </p>
          <button
            onClick={onAddEmployee}
            className="gb-btn-primary rounded-md px-4 py-2 text-sm font-medium inline-flex items-center gap-2"
          >
            <Plus size={16} /> Add team member
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatCard label="Revenue collected" value={formatKsh(revenueCollected)} tone="gb-accent-green" />
        <StatCard label="Target remaining" value={formatKsh(Math.max(TOTAL_TARGET - revenueCollected, 0))} tone="gb-accent-amber" />
        <StatCard label="Active team" value={activeCount} />
        <StatCard label="Owed to team" value={formatKsh(payrollOwed)} tone="gb-accent-amber" />
      </div>

      {topContributors.length > 0 && (
        <div className="gb-card rounded-xl p-5">
          <p className="text-sm font-medium mb-4">Top contributors this month</p>
          <div className="space-y-3">
            {topContributors.map(({ employee, count }) => (
              <div key={employee ? employee.id : Math.random()}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{employee ? employee.name : "Removed team member"}</span>
                  <span className="gb-mono gb-muted">
                    {count} task{count === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="h-2 rounded-full gb-track">
                  <div
                    className="h-2 rounded-full gb-bg-green"
                    style={{ width: `${(count / maxContributor) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RevenueView({ revenue, onAdd, onEdit, onDelete, onTogglePaid }) {
  const paid = revenue.filter((r) => r.status === "Paid");
  const totalCollected = paid.reduce((s, r) => s + Number(r.amount || 0), 0);
  const overallPct = clamp((totalCollected / TOTAL_TARGET) * 100, 0, 100);

  const serviceProgress = SERVICES.map((svc) => {
    const collected = paid.filter((r) => r.service === svc.name).reduce((s, r) => s + Number(r.amount || 0), 0);
    return { ...svc, collected, pct: clamp((collected / svc.target) * 100, 0, 100) };
  });

  const sourceTotals = SOURCE_OPTIONS.map((src) => ({
    label: src,
    value: paid.filter((r) => r.source === src).reduce((s, r) => s + Number(r.amount || 0), 0),
  })).filter((s) => s.value > 0);

  const influencerMap = {};
  paid
    .filter((r) => r.source === "Influencer")
    .forEach((r) => {
      const key = (r.sourceDetail || "Unspecified").trim() || "Unspecified";
      if (!influencerMap[key]) influencerMap[key] = { revenue: 0, count: 0 };
      influencerMap[key].revenue += Number(r.amount || 0);
      influencerMap[key].count += 1;
    });
  const influencerLeaderboard = Object.entries(influencerMap)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .map(([name, stats], idx) => ({
      label: name,
      value: stats.revenue,
      count: stats.count,
      rank: idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`,
    }));

  const sorted = [...revenue].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs uppercase tracking-wide gb-muted">Page 02</p>
          <h2 className="text-xl font-semibold">Revenue</h2>
        </div>
        <button
          onClick={onAdd}
          className="gb-btn-primary rounded-md px-3 py-2 text-sm font-medium inline-flex items-center gap-2"
        >
          <Plus size={16} /> Log payment
        </button>
      </div>

      <div className="gb-card rounded-xl p-5 mb-6">
        <div className="flex justify-between text-sm mb-1">
          <span className="font-medium">Overall target</span>
          <span className="gb-mono">
            {formatKsh(totalCollected)} / {formatKsh(TOTAL_TARGET)}
          </span>
        </div>
        <div className="h-3 rounded-full gb-track">
          <div className="h-3 rounded-full gb-bg-green" style={{ width: `${overallPct}%` }} />
        </div>
        <p className="text-xs gb-muted mt-2">{overallPct.toFixed(1)}% of target collected</p>
      </div>

      <div className="gb-card rounded-xl p-5 mb-6">
        <p className="text-sm font-medium mb-4">Progress by service</p>
        <div className="space-y-4">
          {serviceProgress.map((svc) => (
            <div key={svc.name}>
              <div className="flex justify-between text-sm mb-1">
                <span>{svc.name}</span>
                <span className="gb-mono gb-muted">
                  {formatKsh(svc.collected)} / {formatKsh(svc.target)}
                </span>
              </div>
              <div className="h-2 rounded-full gb-track">
                <div className="h-2 rounded-full gb-bg-green" style={{ width: `${svc.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {sourceTotals.length > 0 && (
          <div className="gb-card rounded-xl p-5">
            <p className="text-sm font-medium mb-4">Revenue by source</p>
            <BarList items={sourceTotals} valueFormatter={formatKsh} />
          </div>
        )}
        {influencerLeaderboard.length > 0 && (
          <div className="gb-card rounded-xl p-5">
            <p className="text-sm font-medium mb-4 flex items-center gap-2">
              <Award size={16} className="gb-accent-amber" /> Influencer leaderboard
            </p>
            <BarList
              items={influencerLeaderboard.map((i) => ({ label: i.label, value: i.value, rank: i.rank }))}
              valueFormatter={(v) => formatKsh(v)}
            />
            <div className="mt-3 space-y-1">
              {influencerLeaderboard.map((i) => (
                <p key={i.label} className="text-xs gb-muted">
                  {i.rank} {i.label} — {i.count} sign-up{i.count === 1 ? "" : "s"}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {sorted.length === 0 ? (
        <EmptyState text="No client payments logged yet. Log your first one to start tracking progress toward 289,413." />
      ) : (
        <div className="space-y-2">
          {sorted.map((r) => (
            <div key={r.id} className="gb-card rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium truncate">{r.clientName || "Unnamed client"}</p>
                  <Badge tone={r.status === "Paid" ? "green" : "amber"}>{r.status}</Badge>
                </div>
                <p className="text-sm gb-muted">
                  {r.service} · {formatDate(r.date)} · {r.source}
                  {r.sourceDetail ? ` (${r.sourceDetail})` : ""}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3 shrink-0">
                <span className="gb-mono text-sm font-medium">{formatKsh(r.amount)}</span>
                <button
                  onClick={() => onTogglePaid(r)}
                  className="text-xs underline gb-accent-green whitespace-nowrap"
                >
                  {r.status === "Paid" ? "Mark pending" : "Mark received"}
                </button>
                <button onClick={() => onEdit(r)} className="p-1 rounded-md hover:bg-gray-100" aria-label="Edit">
                  <Pencil size={14} className="gb-muted" />
                </button>
                <button onClick={() => onDelete(r.id)} className="p-1 rounded-md hover:bg-gray-100" aria-label="Delete">
                  <Trash2 size={14} className="gb-muted" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmployeesView({ employees, employeeStats, onAdd, onEdit, onDelete }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs uppercase tracking-wide gb-muted">Page 03</p>
          <h2 className="text-xl font-semibold">Team</h2>
        </div>
        <button
          onClick={onAdd}
          className="gb-btn-primary rounded-md px-3 py-2 text-sm font-medium inline-flex items-center gap-2"
        >
          <Plus size={16} /> Add
        </button>
      </div>

      {employees.length === 0 ? (
        <EmptyState text="No team members yet. Add agents, reps or influencers to start tracking their work." />
      ) : (
        <div className="space-y-2">
          {employees.map((emp) => {
            const stats = employeeStats(emp.id);
            return (
              <div key={emp.id} className="gb-card rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium truncate">{emp.name}</p>
                    <Badge tone={emp.status === "Inactive" ? "gray" : "green"}>{emp.status || "Active"}</Badge>
                  </div>
                  <p className="text-sm gb-muted">
                    {emp.role || "No role set"}
                    {emp.phone ? ` · ${emp.phone}` : ""}
                  </p>
                  {stats.owed > 0 && <p className="text-xs gb-accent-amber mt-1">Owed: {formatKsh(stats.owed)}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => onEdit(emp)} className="p-2 rounded-md hover:bg-gray-100" aria-label="Edit">
                    <Pencil size={16} className="gb-muted" />
                  </button>
                  <button onClick={() => onDelete(emp.id)} className="p-2 rounded-md hover:bg-gray-100" aria-label="Delete">
                    <Trash2 size={16} className="gb-muted" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TasksView({ tasks, employeeById, onAdd, onEdit, onDelete, onTogglePaid }) {
  const sorted = [...tasks].sort((a, b) => (a.date < b.date ? 1 : -1));
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs uppercase tracking-wide gb-muted">Page 04</p>
          <h2 className="text-xl font-semibold">Tasks</h2>
        </div>
        <button
          onClick={onAdd}
          className="gb-btn-primary rounded-md px-3 py-2 text-sm font-medium inline-flex items-center gap-2"
        >
          <Plus size={16} /> Log task
        </button>
      </div>

      {sorted.length === 0 ? (
        <EmptyState text="No tasks logged yet. Log a completed HELB application, referral, or other paid task." />
      ) : (
        <div className="space-y-2">
          {sorted.map((task) => {
            const emp = employeeById(task.employeeId);
            return (
              <div key={task.id} className="gb-card rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium truncate">{task.type}</p>
                    <Badge tone={task.status === "Paid" ? "green" : "amber"}>
                      {task.status === "Paid" ? <Check size={12} /> : null} {task.status}
                    </Badge>
                  </div>
                  <p className="text-sm gb-muted">
                    {emp ? emp.name : "Removed team member"} · {formatDate(task.date)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3 shrink-0">
                  <span className="gb-mono text-sm font-medium">{formatKsh(task.amount)}</span>
                  <button
                    onClick={() => onTogglePaid(task)}
                    className="text-xs underline gb-accent-green whitespace-nowrap"
                  >
                    {task.status === "Paid" ? "Mark pending" : "Mark paid"}
                  </button>
                  <button onClick={() => onEdit(task)} className="p-1 rounded-md hover:bg-gray-100" aria-label="Edit">
                    <Pencil size={14} className="gb-muted" />
                  </button>
                  <button onClick={() => onDelete(task.id)} className="p-1 rounded-md hover:bg-gray-100" aria-label="Delete">
                    <Trash2 size={14} className="gb-muted" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AttendanceView({ attendance, employees, employeeById, onAdd, onDelete }) {
  const sorted = [...attendance].sort((a, b) => (a.date < b.date ? 1 : -1));
  const thisMonth = monthKey(todayStr());

  const summary = employees.map((emp) => {
    const records = attendance.filter((a) => a.employeeId === emp.id && monthKey(a.date) === thisMonth);
    return {
      employee: emp,
      present: records.filter((r) => r.status === "Present").length,
      absent: records.filter((r) => r.status === "Absent").length,
      half: records.filter((r) => r.status === "Half Day").length,
    };
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs uppercase tracking-wide gb-muted">Page 05</p>
          <h2 className="text-xl font-semibold">Attendance</h2>
        </div>
        <button
          onClick={onAdd}
          className="gb-btn-primary rounded-md px-3 py-2 text-sm font-medium inline-flex items-center gap-2"
        >
          <Plus size={16} /> Log attendance
        </button>
      </div>

      {employees.length > 0 && (
        <div className="gb-card rounded-xl p-4 mb-6 overflow-x-auto">
          <p className="text-sm font-medium mb-3">This month</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left gb-muted text-xs uppercase tracking-wide">
                <th className="py-1 pr-4">Name</th>
                <th className="py-1 pr-4">Present</th>
                <th className="py-1 pr-4">Absent</th>
                <th className="py-1 pr-4">Half day</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row) => (
                <tr key={row.employee.id} className="border-t gb-rule-border">
                  <td className="py-2 pr-4">{row.employee.name}</td>
                  <td className="py-2 pr-4 gb-mono">{row.present}</td>
                  <td className="py-2 pr-4 gb-mono">{row.absent}</td>
                  <td className="py-2 pr-4 gb-mono">{row.half}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sorted.length === 0 ? (
        <EmptyState text="No attendance logged yet." />
      ) : (
        <div className="space-y-2">
          {sorted.map((rec) => {
            const emp = employeeById(rec.employeeId);
            return (
              <div key={rec.id} className="gb-card rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium">{emp ? emp.name : "Removed team member"}</p>
                    <Badge tone={rec.status === "Present" ? "green" : rec.status === "Absent" ? "amber" : "gray"}>
                      {rec.status}
                    </Badge>
                  </div>
                  <p className="text-sm gb-muted">
                    {formatDate(rec.date)}
                    {rec.notes ? ` · ${rec.notes}` : ""}
                  </p>
                </div>
                <button onClick={() => onDelete(rec.id)} className="p-1 rounded-md hover:bg-gray-100" aria-label="Delete">
                  <Trash2 size={14} className="gb-muted" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PayrollView({ employees, employeeStats, onPayAll, totalOwed, paidThisMonth }) {
  return (
    <div>
      <div className="mb-6">
        <p className="text-xs uppercase tracking-wide gb-muted">Page 06</p>
        <h2 className="text-xl font-semibold">Payroll</h2>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <StatCard label="Total owed" value={formatKsh(totalOwed)} tone="gb-accent-amber" />
        <StatCard label="Paid this month" value={formatKsh(paidThisMonth)} tone="gb-accent-green" />
      </div>

      {employees.length === 0 ? (
        <EmptyState text="Add team members and log tasks to see payroll here." />
      ) : (
        <div className="space-y-2">
          {employees.map((emp) => {
            const stats = employeeStats(emp.id);
            return (
              <div key={emp.id} className="gb-card rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="font-medium">{emp.name}</p>
                  <p className="text-sm gb-muted">
                    {stats.taskCount} task{stats.taskCount === 1 ? "" : "s"} logged · Earned {formatKsh(stats.total)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`gb-mono text-sm font-semibold ${stats.owed > 0 ? "gb-accent-amber" : "gb-accent-green"}`}>
                    {stats.owed > 0 ? `Owes ${formatKsh(stats.owed)}` : "Settled"}
                  </span>
                  {stats.owed > 0 && (
                    <button
                      onClick={() => onPayAll(emp.id)}
                      className="gb-btn-primary rounded-md px-3 py-1.5 text-xs font-medium"
                    >
                      Pay all
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function TeamLedger() {
  const [loaded, setLoaded] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [tab, setTab] = useState("dashboard");
  const [saveError, setSaveError] = useState(false);
  const [notice, setNotice] = useState("");

  const [empForm, setEmpForm] = useState(null);
  const [empFormError, setEmpFormError] = useState("");
  const [taskForm, setTaskForm] = useState(null);
  const [taskFormError, setTaskFormError] = useState("");
  const [attForm, setAttForm] = useState(null);
  const [attFormError, setAttFormError] = useState("");
  const [revForm, setRevForm] = useState(null);
  const [revFormError, setRevFormError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setEmployees(Array.isArray(data.employees) ? data.employees : []);
        setTasks(Array.isArray(data.tasks) ? data.tasks : []);
        setAttendance(Array.isArray(data.attendance) ? data.attendance : []);
        setRevenue(Array.isArray(data.revenue) ? data.revenue : []);
      }
    } catch (e) {
      // first run, or corrupted data - start fresh
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ employees, tasks, attendance, revenue }));
      setSaveError(false);
    } catch (e) {
      setSaveError(true);
    }
  }, [employees, tasks, attendance, revenue, loaded]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const employeeById = useCallback((id) => employees.find((e) => e.id === id), [employees]);

  function employeeStats(empId) {
    const empTasks = tasks.filter((t) => t.employeeId === empId);
    const owed = empTasks.filter((t) => t.status === "Pending").reduce((s, t) => s + Number(t.amount || 0), 0);
    const paid = empTasks.filter((t) => t.status === "Paid").reduce((s, t) => s + Number(t.amount || 0), 0);
    return { owed, paid, total: owed + paid, taskCount: empTasks.length };
  }

  function openNewEmployee() {
    setEmpFormError("");
    setEmpForm({ id: null, name: "", role: "", phone: "", mpesa: "", payType: "", rate: "", status: "Active", notes: "" });
  }
  function openEditEmployee(emp) {
    setEmpFormError("");
    setEmpForm({ ...emp });
  }
  function saveEmployee(e) {
    e.preventDefault();
    if (!empForm.name.trim()) {
      setEmpFormError("Name is required.");
      return;
    }
    setEmployees((prev) => {
      if (empForm.id) return prev.map((x) => (x.id === empForm.id ? { ...empForm } : x));
      return [...prev, { ...empForm, id: genId() }];
    });
    setEmpForm(null);
  }
  function deleteEmployee(id) {
    const emp = employeeById(id);
    if (
      !window.confirm(
        `Remove ${emp ? emp.name : "this team member"}? Their task and attendance history will stay in the ledger.`
      )
    )
      return;
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  }

  function openNewTask() {
    if (employees.length === 0) {
      setNotice("Add a team member first, then log tasks for them.");
      setTab("employees");
      return;
    }
    setTaskFormError("");
    setTaskForm({ id: null, employeeId: employees[0].id, type: "", date: todayStr(), amount: "", status: "Pending", notes: "" });
  }
  function openEditTask(task) {
    setTaskFormError("");
    setTaskForm({ ...task });
  }
  function saveTask(e) {
    e.preventDefault();
    if (!taskForm.employeeId || !taskForm.type.trim() || taskForm.amount === "") {
      setTaskFormError("Employee, task type and amount are required.");
      return;
    }
    const cleaned = { ...taskForm, amount: Number(taskForm.amount) || 0 };
    setTasks((prev) => {
      if (cleaned.id) return prev.map((x) => (x.id === cleaned.id ? cleaned : x));
      return [...prev, { ...cleaned, id: genId() }];
    });
    setTaskForm(null);
  }
  function toggleTaskPaid(task) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? { ...t, status: t.status === "Paid" ? "Pending" : "Paid", paidDate: t.status === "Paid" ? null : todayStr() }
          : t
      )
    );
  }
  function deleteTask(id) {
    if (!window.confirm("Delete this task entry? This cannot be undone.")) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function openNewAttendance() {
    if (employees.length === 0) {
      setNotice("Add a team member first, then log attendance for them.");
      setTab("employees");
      return;
    }
    setAttFormError("");
    setAttForm({ id: null, employeeId: employees[0].id, date: todayStr(), status: "Present", notes: "" });
  }
  function saveAttendance(e) {
    e.preventDefault();
    if (!attForm.employeeId || !attForm.date) {
      setAttFormError("Employee and date are required.");
      return;
    }
    setAttendance((prev) => {
      if (attForm.id) return prev.map((x) => (x.id === attForm.id ? { ...attForm } : x));
      return [...prev, { ...attForm, id: genId() }];
    });
    setAttForm(null);
  }
  function deleteAttendance(id) {
    if (!window.confirm("Delete this attendance entry?")) return;
    setAttendance((prev) => prev.filter((a) => a.id !== id));
  }

  function payAllPending(empId) {
    const emp = employeeById(empId);
    const owed = employeeStats(empId).owed;
    if (owed <= 0) return;
    if (!window.confirm(`Mark all pending tasks for ${emp ? emp.name : "this person"} as paid (${formatKsh(owed)})?`)) return;
    setTasks((prev) =>
      prev.map((t) => (t.employeeId === empId && t.status === "Pending" ? { ...t, status: "Paid", paidDate: todayStr() } : t))
    );
  }

  function openNewRevenue() {
    setRevFormError("");
    setRevForm({
      id: null,
      clientName: "",
      phone: "",
      service: SERVICES[0].name,
      amount: String(SERVICES[0].price),
      date: todayStr(),
      source: "Group",
      sourceDetail: "",
      status: "Pending",
      notes: "",
    });
  }
  function openEditRevenue(rec) {
    setRevFormError("");
    setRevForm({ ...rec });
  }
  function saveRevenue(e) {
    e.preventDefault();
    if (!revForm.service || revForm.amount === "" || !revForm.source) {
      setRevFormError("Service, amount and source are required.");
      return;
    }
    const cleaned = { ...revForm, amount: Number(revForm.amount) || 0 };
    setRevenue((prev) => {
      if (cleaned.id) return prev.map((x) => (x.id === cleaned.id ? cleaned : x));
      return [...prev, { ...cleaned, id: genId() }];
    });
    setRevForm(null);
  }
  function toggleRevenuePaid(rec) {
    setRevenue((prev) =>
      prev.map((r) =>
        r.id === rec.id
          ? { ...r, status: r.status === "Paid" ? "Pending" : "Paid", paidDate: r.status === "Paid" ? null : todayStr() }
          : r
      )
    );
  }
  function deleteRevenue(id) {
    if (!window.confirm("Delete this revenue entry? This cannot be undone.")) return;
    setRevenue((prev) => prev.filter((r) => r.id !== id));
  }

  function resetAll() {
    if (!window.confirm("This permanently deletes all employees, tasks, attendance and revenue records. Continue?")) return;
    setEmployees([]);
    setTasks([]);
    setAttendance([]);
    setRevenue([]);
  }

  const thisMonth = monthKey(todayStr());
  const activeEmployees = employees.filter((e) => e.status !== "Inactive");
  const tasksThisMonth = tasks.filter((t) => monthKey(t.date) === thisMonth);
  const totalOwed = tasks.filter((t) => t.status === "Pending").reduce((s, t) => s + Number(t.amount || 0), 0);
  const paidThisMonth = tasks
    .filter((t) => t.status === "Paid" && monthKey(t.paidDate) === thisMonth)
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  const revenuePaidList = revenue.filter((r) => r.status === "Paid");
  const revenueCollected = revenuePaidList.reduce((s, r) => s + Number(r.amount || 0), 0);
  const pace = computeSprintPace(revenueCollected);

  const influencerNameSuggestions = employees
    .filter((e) => (e.role || "").toLowerCase().includes("influencer"))
    .map((e) => e.name);
  const referralNameSuggestions = Array.from(
    new Set([
      ...employees.filter((e) => (e.role || "").toLowerCase().includes("referral")).map((e) => e.name),
      ...revenue.map((r) => r.clientName).filter(Boolean),
    ])
  );

  const contributorCounts = {};
  tasksThisMonth.forEach((t) => {
    contributorCounts[t.employeeId] = (contributorCounts[t.employeeId] || 0) + 1;
  });
  const topContributors = Object.entries(contributorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => ({ employee: employeeById(id), count }));
  const maxContributor = topContributors.length ? topContributors[0].count : 1;

  const NAV = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, page: "01" },
    { id: "revenue", label: "Revenue", icon: TrendingUp, page: "02" },
    { id: "employees", label: "Team", icon: Users, page: "03" },
    { id: "tasks", label: "Tasks", icon: ListChecks, page: "04" },
    { id: "attendance", label: "Attendance", icon: CalendarCheck, page: "05" },
    { id: "payroll", label: "Payroll", icon: Wallet, page: "06" },
  ];

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center gb-bg">
        <p className="text-sm gb-muted">Opening the ledger…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen gb-bg gb-ink font-sans flex flex-col md:flex-row">
      <style>{STYLES}</style>

      <aside className="hidden md:flex md:flex-col md:w-56 gb-sidebar px-4 py-6 gap-1">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-wide gb-sidebar-muted">Greatbridge Services</p>
          <h1 className="text-lg font-semibold gb-sidebar-text">Team Ledger</h1>
        </div>
        {NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-left gb-sidebar-item ${
              tab === item.id ? "gb-sidebar-item-active" : ""
            }`}
          >
            <span className="text-xs gb-sidebar-muted gb-mono w-5">{item.page}</span>
            <item.icon size={16} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={resetAll} className="text-xs gb-sidebar-link text-left underline">
          Clear all data
        </button>
        {saveError && (
          <p className="flex items-center gap-1 text-xs gb-sidebar-warn mt-2">
            <AlertCircle size={12} /> Save failed — kept for this session
          </p>
        )}
      </aside>

      <header className="md:hidden gb-sidebar px-4 pt-5 pb-3">
        <p className="text-xs uppercase tracking-wide gb-sidebar-muted">Greatbridge Services</p>
        <h1 className="text-lg font-semibold gb-sidebar-text">Team Ledger</h1>
      </header>

      <main className="flex-1 px-4 py-6 md:px-8 md:py-8 pb-24 md:pb-8">
        {notice && <div className="mb-4 rounded-lg gb-notice px-4 py-2 text-sm">{notice}</div>}

        {tab === "dashboard" && (
          <DashboardView
            activeCount={activeEmployees.length}
            payrollOwed={totalOwed}
            revenueCollected={revenueCollected}
            topContributors={topContributors}
            maxContributor={maxContributor}
            hasEmployees={employees.length > 0}
            onAddEmployee={openNewEmployee}
            pace={pace}
          />
        )}

        {tab === "revenue" && (
          <RevenueView
            revenue={revenue}
            onAdd={openNewRevenue}
            onEdit={openEditRevenue}
            onDelete={deleteRevenue}
            onTogglePaid={toggleRevenuePaid}
          />
        )}

        {tab === "employees" && (
          <EmployeesView
            employees={employees}
            employeeStats={employeeStats}
            onAdd={openNewEmployee}
            onEdit={openEditEmployee}
            onDelete={deleteEmployee}
          />
        )}

        {tab === "tasks" && (
          <TasksView
            tasks={tasks}
            employeeById={employeeById}
            onAdd={openNewTask}
            onEdit={openEditTask}
            onDelete={deleteTask}
            onTogglePaid={toggleTaskPaid}
          />
        )}

        {tab === "attendance" && (
          <AttendanceView
            attendance={attendance}
            employees={employees}
            employeeById={employeeById}
            onAdd={openNewAttendance}
            onDelete={deleteAttendance}
          />
        )}

        {tab === "payroll" && (
          <PayrollView
            employees={employees}
            employeeStats={employeeStats}
            onPayAll={payAllPending}
            totalOwed={totalOwed}
            paidThisMonth={paidThisMonth}
          />
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 gb-sidebar flex">
        {NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-xs ${
              tab === item.id ? "gb-sidebar-accent" : "gb-sidebar-muted"
            }`}
          >
            <item.icon size={16} />
            {item.label}
          </button>
        ))}
      </nav>

      {empForm && (
        <Modal
          title={empForm.id ? "Edit team member" : "Add team member"}
          onClose={() => setEmpForm(null)}
          onSubmit={saveEmployee}
          submitLabel={empForm.id ? "Save changes" : "Add"}
        >
          <Field label="Name" required>
            <TextInput
              value={empForm.name}
              onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
              placeholder="e.g. Faith Wanjiru"
            />
          </Field>
          <Field label="Role">
            <TextInput
              list="role-options"
              value={empForm.role}
              onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })}
              placeholder="e.g. Application Agent"
            />
            <datalist id="role-options">
              {ROLE_SUGGESTIONS.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone">
              <TextInput
                value={empForm.phone}
                onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                placeholder="07XX XXX XXX"
              />
            </Field>
            <Field label="M-Pesa number">
              <TextInput
                value={empForm.mpesa}
                onChange={(e) => setEmpForm({ ...empForm, mpesa: e.target.value })}
                placeholder="If different"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Pay type">
              <TextInput
                list="paytype-options"
                value={empForm.payType}
                onChange={(e) => setEmpForm({ ...empForm, payType: e.target.value })}
                placeholder="e.g. Per Task"
              />
              <datalist id="paytype-options">
                {PAYTYPE_SUGGESTIONS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </Field>
            <Field label="Standard rate (KSh)">
              <TextInput
                type="number"
                min="0"
                value={empForm.rate}
                onChange={(e) => setEmpForm({ ...empForm, rate: e.target.value })}
                placeholder="e.g. 100"
              />
            </Field>
          </div>
          <Field label="Status">
            <SelectInput value={empForm.status} onChange={(e) => setEmpForm({ ...empForm, status: e.target.value })}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </SelectInput>
          </Field>
          <Field label="Notes">
            <TextInput
              value={empForm.notes}
              onChange={(e) => setEmpForm({ ...empForm, notes: e.target.value })}
              placeholder="Optional"
            />
          </Field>
          {empFormError && <p className="text-sm gb-accent-amber">{empFormError}</p>}
        </Modal>
      )}

      {taskForm && (
        <Modal
          title={taskForm.id ? "Edit task" : "Log task"}
          onClose={() => setTaskForm(null)}
          onSubmit={saveTask}
          submitLabel={taskForm.id ? "Save changes" : "Log task"}
        >
          <Field label="Team member" required>
            <SelectInput value={taskForm.employeeId} onChange={(e) => setTaskForm({ ...taskForm, employeeId: e.target.value })}>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Task type" required>
            <TextInput
              list="tasktype-options"
              value={taskForm.type}
              onChange={(e) => setTaskForm({ ...taskForm, type: e.target.value })}
              placeholder="e.g. HELB Application"
            />
            <datalist id="tasktype-options">
              {TASKTYPE_SUGGESTIONS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <TextInput type="date" value={taskForm.date} onChange={(e) => setTaskForm({ ...taskForm, date: e.target.value })} />
            </Field>
            <Field label="Amount (KSh)" required>
              <TextInput
                type="number"
                min="0"
                value={taskForm.amount}
                onChange={(e) => setTaskForm({ ...taskForm, amount: e.target.value })}
                placeholder="e.g. 500"
              />
            </Field>
          </div>
          <Field label="Status">
            <SelectInput value={taskForm.status} onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}>
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
            </SelectInput>
          </Field>
          <Field label="Notes">
            <TextInput
              value={taskForm.notes}
              onChange={(e) => setTaskForm({ ...taskForm, notes: e.target.value })}
              placeholder="Optional — client name, etc."
            />
          </Field>
          {taskFormError && <p className="text-sm gb-accent-amber">{taskFormError}</p>}
        </Modal>
      )}

      {attForm && (
        <Modal title="Log attendance" onClose={() => setAttForm(null)} onSubmit={saveAttendance} submitLabel="Log">
          <Field label="Team member" required>
            <SelectInput value={attForm.employeeId} onChange={(e) => setAttForm({ ...attForm, employeeId: e.target.value })}>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date" required>
              <TextInput type="date" value={attForm.date} onChange={(e) => setAttForm({ ...attForm, date: e.target.value })} />
            </Field>
            <Field label="Status">
              <SelectInput value={attForm.status} onChange={(e) => setAttForm({ ...attForm, status: e.target.value })}>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Half Day">Half Day</option>
              </SelectInput>
            </Field>
          </div>
          <Field label="Note">
            <TextInput
              value={attForm.notes}
              onChange={(e) => setAttForm({ ...attForm, notes: e.target.value })}
              placeholder="Optional"
            />
          </Field>
          {attFormError && <p className="text-sm gb-accent-amber">{attFormError}</p>}
        </Modal>
      )}

      {revForm && (
        <Modal
          title={revForm.id ? "Edit payment" : "Log client payment"}
          onClose={() => setRevForm(null)}
          onSubmit={saveRevenue}
          submitLabel={revForm.id ? "Save changes" : "Log payment"}
        >
          <Field label="Client name">
            <TextInput
              value={revForm.clientName}
              onChange={(e) => setRevForm({ ...revForm, clientName: e.target.value })}
              placeholder="Optional"
            />
          </Field>
          <Field label="Phone">
            <TextInput
              value={revForm.phone}
              onChange={(e) => setRevForm({ ...revForm, phone: e.target.value })}
              placeholder="Optional"
            />
          </Field>
          <Field label="Service" required>
            <SelectInput
              value={revForm.service}
              onChange={(e) => {
                const val = e.target.value;
                const svc = SERVICES.find((s) => s.name === val);
                setRevForm((prev) => ({ ...prev, service: val, amount: svc ? String(svc.price) : prev.amount }));
              }}
            >
              {SERVICES.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount (KSh)" required>
              <TextInput
                type="number"
                min="0"
                value={revForm.amount}
                onChange={(e) => setRevForm({ ...revForm, amount: e.target.value })}
              />
            </Field>
            <Field label="Date">
              <TextInput type="date" value={revForm.date} onChange={(e) => setRevForm({ ...revForm, date: e.target.value })} />
            </Field>
          </div>
          <Field label="Source" required>
            <SelectInput
              value={revForm.source}
              onChange={(e) => setRevForm({ ...revForm, source: e.target.value, sourceDetail: "" })}
            >
              {SOURCE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field
            label={
              revForm.source === "Group"
                ? "Which group"
                : revForm.source === "Influencer"
                ? "Influencer name"
                : revForm.source === "Referral"
                ? "Referred by"
                : "Source detail"
            }
          >
            <TextInput
              list={
                revForm.source === "Group"
                  ? "group-options"
                  : revForm.source === "Influencer"
                  ? "influencer-options"
                  : revForm.source === "Referral"
                  ? "referral-options"
                  : undefined
              }
              value={revForm.sourceDetail}
              onChange={(e) => setRevForm({ ...revForm, sourceDetail: e.target.value })}
              placeholder={
                revForm.source === "Group"
                  ? "e.g. Group 3"
                  : revForm.source === "Influencer"
                  ? "e.g. Faith K."
                  : revForm.source === "Referral"
                  ? "Name of the person who referred them"
                  : "Optional"
              }
            />
            {revForm.source === "Group" && (
              <datalist id="group-options">
                {GROUP_SUGGESTIONS.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            )}
            {revForm.source === "Influencer" && (
              <datalist id="influencer-options">
                {influencerNameSuggestions.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            )}
            {revForm.source === "Referral" && (
              <datalist id="referral-options">
                {referralNameSuggestions.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            )}
          </Field>
          <Field label="Payment status">
            <SelectInput value={revForm.status} onChange={(e) => setRevForm({ ...revForm, status: e.target.value })}>
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
            </SelectInput>
          </Field>
          <Field label="Notes">
            <TextInput
              value={revForm.notes}
              onChange={(e) => setRevForm({ ...revForm, notes: e.target.value })}
              placeholder="Optional"
            />
          </Field>
          {revFormError && <p className="text-sm gb-accent-amber">{revFormError}</p>}
        </Modal>
      )}
    </div>
  );
}
