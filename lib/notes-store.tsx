"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { Note, NOTES } from "@/lib/demo-data";

export type NewNoteInput = {
  coachingId: string;
  batchId: string;
  subject: string;
  title: string;
  type: Note["type"];
  size: string;
  uploadedBy: string;
  url?: string;
};

type NotesContextValue = {
  notes: Note[];
  addNote: (input: NewNoteInput) => void;
  deleteNote: (id: string) => void;
};

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<Note[]>(NOTES);

  const addNote = useCallback((input: NewNoteInput) => {
    const note: Note = {
      id: `n${Date.now()}`,
      coachingId: input.coachingId,
      batchId: input.batchId,
      subject: input.subject,
      title: input.title,
      type: input.type,
      size: input.size,
      date: "abhi",
      isNew: true,
      uploadedBy: input.uploadedBy,
      url: input.url,
    };
    setNotes((prev) => [note, ...prev]);
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const value = useMemo(
    () => ({ notes, addNote, deleteNote }),
    [notes, addNote, deleteNote]
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error("useNotes must be used within NotesProvider");
  return ctx;
}