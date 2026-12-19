import { useState } from "react";
import { uid, LABELS, STATUSES } from "../utils";

export default function TaskModal({ task, onSave, onDelete, onClose }) {
  const [t, setT] = useState(task);
  const [sub, setSub] = useState("");
  const [error, setError] = useState("");
  const set = (k, v) => setT({ ...t, [k]: v });

  const submit = (e) => {
    e.preventDefault();
    if (!t.title.trim()) return setError("Give the task a title.");
    onSave({ ...t, title: t.title.trim() });
  };
  const addSub = () => { if (sub.trim()) { set("subtasks", [...t.subtasks, { id: uid(), text: sub.trim(), done: false }]); setSub(""); } };
  const toggleLabel = (l) => set("labels", t.labels.includes(l) ? t.labels.filter((x) => x !== l) : [...t.labels, l]);

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-label="Task details">
        <h3>{task.isNew ? "New task" : "Edit task"}</h3>
        <label>Title
          <input autoFocus value={t.title} onChange={(e) => { set("title", e.target.value); setError(""); }} />
          {error && <small>{error}</small>}
        </label>
        <label>Description<textarea rows="2" value={t.desc} onChange={(e) => set("desc", e.target.value)} /></label>
        <div className="row3">
          <label>Status<select value={t.status} onChange={(e) => set("status", e.target.value)}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Priority<select value={t.priority} onChange={(e) => set("priority", e.target.value)}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>
          <label>Due date<input type="date" value={t.due || ""} onChange={(e) => set("due", e.target.value)} /></label>
        </div>
        <fieldset><legend>Labels</legend>
          <div className="lbls">{Object.keys(LABELS).map((l) => (
            <button type="button" key={l} className={`lbl pick${t.labels.includes(l) ? " on" : ""}`} style={{ "--c": LABELS[l] }} onClick={() => toggleLabel(l)}>{l}</button>
          ))}</div>
        </fieldset>
        <fieldset><legend>Subtasks</legend>
          {t.subtasks.map((s) => (
            <div key={s.id} className="subrow">
              <label className="chk"><input type="checkbox" checked={s.done} onChange={() => set("subtasks", t.subtasks.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)))} /> <span className={s.done ? "done" : ""}>{s.text}</span></label>
              <button type="button" className="x" aria-label="Remove subtask" onClick={() => set("subtasks", t.subtasks.filter((x) => x.id !== s.id))}>×</button>
            </div>
          ))}
          <div className="subadd">
            <input value={sub} placeholder="Add a subtask" onChange={(e) => setSub(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSub(); } }} />
            <button type="button" className="btn small ghost" onClick={addSub}>Add</button>
          </div>
        </fieldset>
        <div className="actions">
          {!task.isNew && <button type="button" className="btn danger" onClick={() => onDelete(t.id)}>Delete</button>}
          <span style={{ flex: 1 }} />
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn">Save task</button>
        </div>
      </form>
    </div>
  );
}
