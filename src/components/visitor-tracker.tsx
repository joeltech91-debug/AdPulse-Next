"use client";

import { useEffect } from "react";

function getSessionId() {
  const key = "adpulse_visitor_session";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `s${Date.now()}_${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

export function VisitorTracker() {
  useEffect(() => {
    let active = true;
    const send = (eventType: string, details?: string) => {
      if (!active) return;
      const payload = JSON.stringify({
        sessionId: getSessionId(),
        eventType,
        page: window.location.pathname + window.location.search,
        referrer: document.referrer || null,
        details: details || null,
      });
      if (eventType === "session_end" && navigator.sendBeacon) {
        navigator.sendBeacon("/api/adminauth/events", new Blob([payload], { type: "application/json" }));
      } else {
        fetch("/api/adminauth/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
      }
    };
    send("page_view");
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const element = target?.closest("a, button");
      if (!element) return;
      const label = (element.getAttribute("aria-label") || element.textContent || element.getAttribute("href") || element.tagName).trim().slice(0, 250);
      send("click", label);
    };
    const onHide = () => send("session_end");
    document.addEventListener("click", onClick, true);
    window.addEventListener("pagehide", onHide);
    return () => {
      active = false;
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);
  return null;
}
