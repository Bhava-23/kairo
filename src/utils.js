export const uid = () => Math.random().toString(36).slice(2, 9);
export const STATUSES = [
  { id: "todo", name: "To Do" },
  { id: "doing", name: "In Progress" },
  { id: "done", name: "Done" },
];
export const PRIORITY = { high: 3, medium: 2, low: 1 };
export const LABELS = { Study: "#2b6cb0", Project: "#2f855a", Placement: "#c05621", Personal: "#b83280", Urgent: "#c53030" };

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export const daysLeft = (due) => (due ? Math.round((startOfDay(due + "T00:00:00") - startOfDay(new Date())) / 864e5) : null);
export const isoDay = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };

export function dueText(due) {
  const d = daysLeft(due);
  if (d === null) return "No due date";
  if (d < 0) return `${-d} day${d === -1 ? "" : "s"} overdue`;
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `Due in ${d} days`;
}
export const fmtTime = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : `${Math.floor(s / 60)}m`);

// "Do Next" engine: ranks open tasks by priority, due date and progress.
export function suggest(tasks) {
  const open = tasks.filter((t) => t.status !== "done");
  if (!open.length) return null;
  const score = (t) => {
    const d = daysLeft(t.due);
    let s = PRIORITY[t.priority] * 10;
    if (d !== null) s += d < 0 ? 30 : d === 0 ? 25 : d <= 2 ? 15 : d <= 7 ? 5 : 0;
    return s + (t.status === "doing" ? 3 : 0);
  };
  const task = [...open].sort((a, b) => score(b) - score(a))[0];
  const why = [`${task.priority} priority`];
  if (task.due) why.push(dueText(task.due).toLowerCase());
  if (task.status === "doing") why.push("already in progress");
  return { task, reason: why.join(", ") };
}
