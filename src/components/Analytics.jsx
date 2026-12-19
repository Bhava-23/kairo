import { STATUSES, fmtTime } from "../utils";

const dayKey = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };

export default function Analytics({ tasks }) {
  const done = tasks.filter((t) => t.status === "done");
  const rate = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;
  const focus = tasks.reduce((n, t) => n + t.spent, 0);

  const days = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i));
    return { label: d.toLocaleDateString("en-IN", { weekday: "short" }), key: d.getTime(), n: done.filter((t) => t.doneAt && dayKey(t.doneAt) === d.getTime()).length };
  });
  const doneDays = new Set(done.filter((t) => t.doneAt).map((t) => dayKey(t.doneAt)));
  let streak = 0;
  const cur = new Date(); cur.setHours(0, 0, 0, 0);
  if (!doneDays.has(cur.getTime())) cur.setDate(cur.getDate() - 1);
  while (doneDays.has(cur.getTime())) { streak++; cur.setDate(cur.getDate() - 1); }
  const maxDay = Math.max(1, ...days.map((d) => d.n));
  const maxStatus = Math.max(1, ...STATUSES.map((s) => tasks.filter((t) => t.status === s.id).length));

  return (
    <div className="analytics">
      <div className="kpis">
        <div><b>{rate}%</b><span>Completion rate</span></div>
        <div><b>{streak}</b><span>Day streak</span></div>
        <div><b>{focus ? fmtTime(focus) : "0m"}</b><span>Focus time</span></div>
        <div><b>{done.length}</b><span>Tasks completed</span></div>
      </div>
      <div className="charts">
        <section>
          <h3>Tasks by status</h3>
          {STATUSES.map((s) => {
            const n = tasks.filter((t) => t.status === s.id).length;
            return <div className="hbar" key={s.id}><span>{s.name}</span><i className={`s-${s.id}`} style={{ width: `${(n / maxStatus) * 100}%` }} /><b>{n}</b></div>;
          })}
        </section>
        <section>
          <h3>Completed in the last 7 days</h3>
          <div className="vbars">
            {days.map((d) => (
              <div key={d.key}><b>{d.n}</b><i style={{ height: `${(d.n / maxDay) * 100}px` }} /><span>{d.label}</span></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
