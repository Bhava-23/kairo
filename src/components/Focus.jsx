import { useEffect, useState } from "react";

const TOTAL = 25 * 60;

export default function Focus({ task, onStop }) {
  const [left, setLeft] = useState(TOTAL);
  useEffect(() => { const id = setInterval(() => setLeft((l) => l - 1), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { if (left <= 0) onStop(TOTAL); }, [left]); // eslint-disable-line
  const mm = String(Math.floor(Math.max(left, 0) / 60)).padStart(2, "0");
  const ss = String(Math.max(left, 0) % 60).padStart(2, "0");
  return (
    <div className="focus" role="timer">
      <div className="ring" style={{ "--p": `${((TOTAL - left) / TOTAL) * 360}deg` }}><span>{mm}:{ss}</span></div>
      <div><small>Focusing on</small><strong>{task.title}</strong></div>
      <button className="btn small" onClick={() => onStop(TOTAL - left)}>Stop and save</button>
    </div>
  );
}
