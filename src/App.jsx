import { useEffect, useRef, useState } from "react";
import { api } from "./storage";
import { uid, LABELS, suggest, dueText } from "./utils";
import Board from "./components/Board";
import TaskModal from "./components/TaskModal";
import Analytics from "./components/Analytics";
import Focus from "./components/Focus";

const blank = (status = "todo") => ({ id: uid(), title: "", desc: "", status, priority: "medium", due: "", labels: [], subtasks: [], spent: 0, doneAt: null, createdAt: Date.now(), isNew: true });

export default function App() {
  const [data, setData] = useState(api.load);
  const [view, setView] = useState("board");
  const [theme, setTheme] = useState(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const [filters, setFilters] = useState({ q: "", priority: "all", label: "all" });
  const [editing, setEditing] = useState(null);
  const [focus, setFocus] = useState(null); // task id
  const [toast, setToast] = useState(null);
  const [newBoard, setNewBoard] = useState("");
  const prev = useRef(null);

  useEffect(() => api.save(data), [data]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 5000); return () => clearTimeout(id); }, [toast]);

  const board = data.boards.find((b) => b.id === data.activeId) || data.boards[0];
  const commit = (next, msg) => { prev.current = data; setData(next); if (msg) setToast(msg); };
  const undo = () => { if (prev.current) setData(prev.current); setToast(null); };
  const setTasks = (fn, msg) => commit({ ...data, boards: data.boards.map((b) => (b.id === board.id ? { ...b, tasks: fn(b.tasks) } : b)) }, msg);

  const saveTask = (task) => {
    const { isNew, ...clean } = task;
    if (clean.status === "done" && !clean.doneAt) clean.doneAt = Date.now();
    if (clean.status !== "done") clean.doneAt = null;
    setTasks((ts) => (ts.some((x) => x.id === clean.id) ? ts.map((x) => (x.id === clean.id ? clean : x)) : [...ts, clean]), "Task saved");
    setEditing(null);
  };
  const deleteTask = (id) => { setTasks((ts) => ts.filter((t) => t.id !== id), "Task deleted"); setEditing(null); };
  const moveTask = (id, status) => setTasks((ts) => ts.map((t) => (t.id === id && t.status !== status ? { ...t, status, doneAt: status === "done" ? Date.now() : null } : t)), "Task moved");

  const addTime = (id, secs) => setData((d) => ({ ...d, boards: d.boards.map((b) => ({ ...b, tasks: b.tasks.map((t) => (t.id === id ? { ...t, spent: t.spent + Math.round(secs) } : t)) })) }));
  const stopFocus = (secs) => { addTime(focus, secs); setFocus(null); setToast("Focus session saved"); };

  const addBoard = (e) => {
    e.preventDefault();
    if (!newBoard.trim()) return;
    const b = { id: uid(), name: newBoard.trim(), tasks: [] };
    commit({ boards: [...data.boards, b], activeId: b.id }, "Board created");
    setNewBoard("");
  };
  const deleteBoard = (id) => {
    if (data.boards.length < 2) return;
    const boards = data.boards.filter((b) => b.id !== id);
    commit({ boards, activeId: boards[0].id }, "Board deleted");
  };

  const next = suggest(board.tasks);
  const focusTask = board.tasks.find((t) => t.id === focus);

  return (
    <div className="app">
      <aside className="side">
        <h1 className="brand">Kairo</h1>
        <p className="side-title">Boards</p>
        <ul className="boards">
          {data.boards.map((b) => (
            <li key={b.id} className={b.id === board.id ? "on" : ""}>
              <button onClick={() => setData({ ...data, activeId: b.id })}>{b.name}<span>{b.tasks.length}</span></button>
              {data.boards.length > 1 && <button className="x" onClick={() => deleteBoard(b.id)} aria-label={`Delete ${b.name}`}>×</button>}
            </li>
          ))}
        </ul>
        <form onSubmit={addBoard} className="newboard">
          <input value={newBoard} onChange={(e) => setNewBoard(e.target.value)} placeholder="New board name" aria-label="New board name" />
          <button className="btn small">Add</button>
        </form>
        <nav className="views">
          <button className={view === "board" ? "on" : ""} onClick={() => setView("board")}>Board</button>
          <button className={view === "analytics" ? "on" : ""} onClick={() => setView("analytics")}>Analytics</button>
        </nav>
        <button className="btn ghost theme" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>{theme === "light" ? "Dark mode" : "Light mode"}</button>
      </aside>

      <main className="main">
        <header className="top">
          <h2>{board.name}</h2>
          {view === "board" && (
            <div className="filters">
              <input type="search" placeholder="Search tasks" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} aria-label="Search tasks" />
              <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })} aria-label="Filter by priority">
                <option value="all">Any priority</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
              </select>
              <select value={filters.label} onChange={(e) => setFilters({ ...filters, label: e.target.value })} aria-label="Filter by label">
                <option value="all">Any label</option>{Object.keys(LABELS).map((l) => <option key={l}>{l}</option>)}
              </select>
              <button className="btn" onClick={() => setEditing(blank())}>New task</button>
            </div>
          )}
        </header>

        {view === "board" ? (
          <>
            <section className="next" aria-live="polite">
              {next ? (
                <>
                  <div><span className="next-k">Do next</span><strong>{next.task.title}</strong><small>{next.reason}</small></div>
                  <div className="next-actions">
                    <button className="btn small" onClick={() => setFocus(next.task.id)} disabled={!!focus}>Start focus</button>
                    <button className="btn small ghost" onClick={() => setEditing(next.task)}>Open</button>
                  </div>
                </>
              ) : <div><span className="next-k">All clear</span><strong>No open tasks on this board.</strong><small>Add a task to get a suggestion.</small></div>}
            </section>
            <Board tasks={board.tasks} filters={filters} onOpen={setEditing} onAdd={(s) => setEditing(blank(s))} onMove={moveTask} onFocus={setFocus} focusing={focus} />
          </>
        ) : <Analytics tasks={board.tasks} />}
      </main>

      {editing && <TaskModal task={editing} onSave={saveTask} onDelete={deleteTask} onClose={() => setEditing(null)} />}
      {focusTask && <Focus key={focusTask.id} task={focusTask} onStop={stopFocus} />}
      {toast && (
        <div className="toast" role="status">
          {toast}{prev.current && !toast.startsWith("Focus") && <button onClick={undo}>Undo</button>}
        </div>
      )}
    </div>
  );
}
