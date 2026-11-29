"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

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
  const pathname = usePathname();
  const [consent, setConsent] = useState<"yes" | "no" | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("adpulse_analytics_consent");
    if (saved === "yes" || saved === "no") setConsent(saved);
  }, []);

  useEffect(() => {
    if (consent !== "yes") return;
    let active = true;
    const send = (eventType: string, details?: string) => {
      if (!active) return;
      const payload = JSON.stringify({
        consent: true,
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
  }, [consent, pathname]);

  function chooseConsent(value: "yes" | "no") {
    localStorage.setItem("adpulse_analytics_consent", value);
    setConsent(value);
  }

  if (consent !== null) return null;
  return <aside role="dialog" aria-label="Préférences de confidentialité" className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl sm:inset-x-6 sm:flex sm:items-center sm:gap-5 sm:p-5">
    <div className="flex-1">
      <p className="font-semibold">Votre confidentialité compte</p>
      <p className="mt-1 text-sm text-slate-600">AdPulse souhaite mesurer la navigation (pages consultées, clics et adresse IP) afin d’améliorer le service. Vous pouvez accepter ou refuser cette mesure.</p>
    </div>
    <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
      <button onClick={() => chooseConsent("no")} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium">Refuser</button>
      <button onClick={() => chooseConsent("yes")} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Accepter</button>
    </div>
  </aside>;
}
