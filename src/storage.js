// All data access lives here. Later, replace these two functions with
// fetch() calls to your Spring Boot API and the rest of the app stays the same.
import { uid, isoDay } from "./utils";

const KEY = "taskflow.v1";
const t = (title, status, priority, due, labels, subs = [], extra = {}) => ({
  id: uid(), title, desc: "", status, priority, due, labels, spent: 0, doneAt: null, createdAt: Date.now(),
  subtasks: subs.map((s) => ({ id: uid(), text: s[0], done: s[1] })), ...extra,
});

function seed() {
  const board = { id: uid(), name: "College", tasks: [
    t("Finish React mini project", "doing", "high", isoDay(2), ["Project", "Study"], [["Set up Vite project", true], ["Build board UI", true], ["Add analytics", false]], { desc: "Front-end only, submit to ma'am." }),
    t("Prepare for Java full stack assessment", "todo", "high", isoDay(5), ["Placement", "Study"], [["Collections", false], ["Spring Boot basics", false]]),
    t("Update resume", "todo", "medium", isoDay(-1), ["Placement"]),
    t("Revise MATLAB simulation notes", "todo", "low", null, ["Study"]),
    t("Publish portfolio", "done", "medium", isoDay(-3), ["Project"], [], { doneAt: Date.now() - 864e5, spent: 3000 }),
  ] };
  return { boards: [board], activeId: board.id };
}

export const api = {
  load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.boards && d.boards.length) return d; } catch { /* use seed */ }
    return seed();
  },
  save(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* ignore */ } },
};
