import { createContext, useContext, useState, type ReactNode } from "react";

function useProgressState() {
  const [marks, setMarks] = useState<Set<string>>(() => new Set());
  const [cards, setCards] = useState<Set<string>>(() => new Set());
  return { marks, setMarks, cards, setCards };
}
const Progress = createContext<ReturnType<typeof useProgressState> | null>(null);
export function VisitProgress({ children }: { children: ReactNode }) {
  const value = useProgressState();
  return <Progress.Provider value={value}>{children}</Progress.Provider>;
}
export function useVisitProgress() {
  const local = useProgressState();
  return useContext(Progress) ?? local;
}
