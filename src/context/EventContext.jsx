"use client";

import { createContext, useContext, useState, useCallback } from "react";

const EventContext = createContext(null);

export const STAGE_MAP = {
  PENDING: { label: "PENDING", color: "bg-gray-100 text-gray-500" },
  CREATED: { label: "STAGE 1", color: "bg-brand-green/10 text-brand-green" },
  DATE_SUGGESTING: { label: "STAGE 2", color: "bg-brand-yellow/10 text-brand-yellow" },
  DATE_VOTING: { label: "STAGE 3a", color: "bg-blue-100 text-blue-600" },
  DATE_CONFIRMED: { label: "STAGE 3b", color: "bg-purple-100 text-purple-600" },
};

export function EventProvider({ children }) {
  const [eventData, setEventData] = useState({
    id: null,
    thread_id: null,
    event_name: null,
    status_code: "PENDING",
    next_node: null,
    snapshot: null
  });

  const updateEvent = useCallback((data) => {
    setEventData((prev) => ({
      ...prev,
      id: data.id || data.event_id || prev.id,
      thread_id: data.thread_id || prev.thread_id,
      event_name: data.event_name || data.name || data.title || data.description || (data.id && data.id !== prev.id ? null : prev.event_name),
      status_code: data.status_code || prev.status_code,
      next_node: data.next_node || (data.snapshot?.next?.[0]) || prev.next_node,
      snapshot: data.snapshot || prev.snapshot
    }));
  }, []);

  const resetEvent = useCallback(() => {
    setEventData({
      id: null,
      thread_id: null,
      event_name: null,
      status_code: "PENDING",
      next_node: null,
      snapshot: null
    });
  }, []);

  return (
    <EventContext.Provider value={{ eventData, updateEvent, resetEvent, STAGE_MAP }}>
      {children}
    </EventContext.Provider>
  );
}

export function useEvent() {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error("useEvent must be used within an EventProvider");
  }
  return context;
}
