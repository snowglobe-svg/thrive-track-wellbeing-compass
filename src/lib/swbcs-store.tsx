import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";

import {
  CURRENT_ASSESSMENT,
  PREVIOUS_ASSESSMENT,
  SAMPLE_CHECKINS,
  SAMPLE_GOALS,
  SAMPLE_TASKS,
  type Assessment,
  type Goal,
  type ShareKey,
} from "./swbcs-data";
import { CURRENT_WEEK, type CheckIn, type Ratings, type Task, type TaskStatus } from "./swbcs-logic";

type Store = {
  checkIns: CheckIn[];
  checkedInThisWeek: boolean;
  addCheckIn: (ratings: Ratings) => void;
  tasks: Task[];
  addTask: (task: Omit<Task, "id">) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  assessment: Assessment;
  previousAssessment: Assessment;
  saveAssessment: (next: Assessment) => void;
  goals: Goal[];
  addGoal: (goal: Omit<Goal, "id">) => void;
  updateGoal: (id: string, patch: Partial<Omit<Goal, "id">>) => void;
  shared: ShareKey[];
  setShared: (keys: ShareKey[]) => void;
};

const StoreContext = createContext<Store | null>(null);

/** Holds the prototype's sample data in memory; it resets when the page reloads. */
export function SwbcsProvider({ children }: { children: ReactNode }) {
  const nextId = useRef(100);
  const [checkIns, setCheckIns] = useState<CheckIn[]>(SAMPLE_CHECKINS);
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);
  const [assessment, setAssessment] = useState<Assessment>(CURRENT_ASSESSMENT);
  const [previousAssessment, setPreviousAssessment] = useState<Assessment>(PREVIOUS_ASSESSMENT);
  const [goals, setGoals] = useState<Goal[]>(SAMPLE_GOALS);
  const [shared, setShared] = useState<ShareKey[]>([]);

  const value = useMemo<Store>(
    () => ({
      checkIns,
      checkedInThisWeek: checkIns.some((c) => c.week === CURRENT_WEEK),
      addCheckIn: (ratings) =>
        setCheckIns((list) => [
          ...list.filter((c) => c.week !== CURRENT_WEEK),
          { ...ratings, week: CURRENT_WEEK },
        ]),
      tasks,
      addTask: (task) => {
        const id = `t${nextId.current++}`;
        setTasks((list) => [...list, { ...task, id }]);
      },
      setTaskStatus: (id, status) =>
        setTasks((list) => list.map((t) => (t.id === id ? { ...t, status } : t))),
      assessment,
      previousAssessment,
      saveAssessment: (next) => {
        setPreviousAssessment(assessment);
        setAssessment(next);
      },
      goals,
      addGoal: (goal) => {
        const id = `g${nextId.current++}`;
        setGoals((list) => [{ ...goal, id }, ...list]);
      },
      updateGoal: (id, patch) =>
        setGoals((list) => list.map((g) => (g.id === id ? { ...g, ...patch } : g))),
      shared,
      setShared,
    }),
    [checkIns, tasks, assessment, previousAssessment, goals, shared],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useSwbcs(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useSwbcs must be used inside SwbcsProvider");
  return store;
}
