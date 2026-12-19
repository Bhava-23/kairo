import { useState } from "react";
import { STATUSES, LABELS, daysLeft, dueText, fmtTime } from "../utils";

function Card({ task, onOpen, onFocus, focusing }) {
  const d = daysLeft(task.due);
  const over = d !== null && d < 0 && task.status !== "done";
  const done = task.subtasks.filter((s) => s.done).length;
  return (
    <article className={`card p-${task.priority}`} draggable onClick={() => onOpen(task)}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}>
      {task.labels.length > 0 && <div className="lbls">{task.labels.map((l) => <span key={l} className="lbl" style={{ "--c": LABELS[l] }}>{l}</span>)}</div>}
      <h4>{task.title}</h4>
      {task.desc && <p>{task.desc}</p>}
      {task.subtasks.length > 0 && (
        <div className="prog" title={`${done} of ${task.subtasks.length} subtasks done`}>
          <i style={{ width: `${(done / task.subtasks.length) * 100}%` }} /><span>{done}/{task.subtasks.length}</span>
        </div>
      )}
      <footer>
        <span className={over ? "due over" : "due"}>{task.status === "done" ? "Completed" : task.due ? dueText(task.due) : "No due date"}</span>
        {task.spent > 0 && <span className="spent">{fmtTime(task.spent)} focused</span>}
        {task.status !== "done" && (
          <button className="focus-btn" disabled={!!focusing} onClick={(e) => { e.stopPropagation(); onFocus(task.id); }}>Focus</button>
        )}
      </footer>
    </article>
  );
}

export default function Board({ tasks, filters, onOpen, onAdd, onMove, onFocus, focusing }) {
  const [over, setOver] = useState(null);
  const q = filters.q.trim().toLowerCase();
  const shown = tasks.filter((t) =>
    (!q || (t.title + t.desc).toLowerCase().includes(q)) &&
    (filters.priority === "all" || t.priority === filters.priority) &&
    (filters.label === "all" || t.labels.includes(filters.label)));
  const overdue = tasks.filter((t) => t.status !== "done" && daysLeft(t.due) < 0 && t.due).length;

  return (
    <>
      <div className="stats">
        <span><b>{tasks.length}</b> total</span>
        <span><b>{tasks.filter((t) => t.status === "doing").length}</b> in progress</span>
        <span><b>{tasks.filter((t) => t.status === "done").length}</b> done</span>
        <span className={overdue ? "bad" : ""}><b>{overdue}</b> overdue</span>
      </div>
      <div className="cols">
        {STATUSES.map((s) => {
          const list = shown.filter((t) => t.status === s.id);
          return (
            <section key={s.id} className={`col s-${s.id}${over === s.id ? " over" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setOver(s.id); }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => { setOver(null); onMove(e.dataTransfer.getData("text/plain"), s.id); }}>
              <h3>{s.name}<span>{list.length}</span></h3>
              {list.map((t) => <Card key={t.id} task={t} onOpen={onOpen} onFocus={onFocus} focusing={focusing} />)}
              {list.length === 0 && <p className="empty">Drop a task here or add one.</p>}
              <button className="add" onClick={() => onAdd(s.id)}>+ Add task</button>
            </section>
          );
        })}
      </div>
    </>
  );
}
