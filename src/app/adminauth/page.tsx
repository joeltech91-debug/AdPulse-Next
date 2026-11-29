"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";

type GeoRow = { country: string; clicks: number; sessions: number };

type EventRow = {
  id: number; sessionId: string; ip: string; eventType: string; page: string;
  referrer: string | null; userAgent: string | null; country: string | null;
  region: string | null; city: string | null; details: string | null; createdAt: string;
};

export default function AdminAuthPage() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [geography, setGeography] = useState<GeoRow[]>([]);
  const [clickTotals, setClickTotals] = useState({ total: 0, unknown: 0 });
  const [ip, setIp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedIp, setExpandedIp] = useState<string | null>(null);

  const load = useCallback(async (filter = "") => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/adminauth/events?ip=${encodeURIComponent(filter)}`, { cache: "no-store" });
      if (response.status === 401) { setAuthenticated(false); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erreur de chargement");
      setEvents(data.events || []);
      setGeography(data.geography || []);
      setClickTotals({ total: Number(data.clickTotals?.total || 0), unknown: Number(data.clickTotals?.unknown || 0) });
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur inconnue"); }
    finally { setLoading(false); }
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const response = await fetch("/api/adminauth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Connexion refusée"); return; }
    setPassword(""); setAuthenticated(true); await load();
  }

  async function logout() {
    await fetch("/api/adminauth/login", { method: "DELETE" });
    setAuthenticated(false); setEvents([]); setGeography([]); setClickTotals({ total: 0, unknown: 0 });
  }

  useEffect(() => { if (authenticated) { void load(); const timer = window.setInterval(() => void load(ip), 30000); return () => window.clearInterval(timer); } }, [authenticated, load, ip]);

  const sessions = useMemo(() => new Set(events.map(e => e.sessionId)).size, [events]);
  const uniqueIps = useMemo(() => new Set(events.map(e => e.ip)).size, [events]);
  const ipRows = useMemo(() => Array.from(new Map(events.slice().reverse().map(event => [event.ip, event])).values()).reverse(), [events]);

  return <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-8">
    <div className="mx-auto max-w-7xl">
      {!authenticated ? <section className="mx-auto mt-20 max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-2xl">
        <p className="text-sm font-semibold uppercase tracking-[.25em] text-cyan-400">AdPulse · Administration</p>
        <h1 className="mt-4 text-3xl font-bold">Espace privé</h1>
        <p className="mt-2 text-slate-400">Connectez-vous pour consulter le parcours des visiteurs.</p>
        <form onSubmit={login} className="mt-8 space-y-4">
          <label className="block text-sm text-slate-300" htmlFor="admin-password">Mot de passe administrateur</label>
          <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 outline-none focus:border-cyan-400" required />
          <button className="w-full rounded-xl bg-cyan-500 px-4 py-3 font-bold text-slate-950 hover:bg-cyan-400">Se connecter</button>
        </form>
        {error && <p role="alert" className="mt-4 text-sm text-rose-400">{error}</p>}
      </section> : <>
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-sm font-semibold uppercase tracking-[.25em] text-cyan-400">AdPulse · Analytics</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">Parcours des visiteurs</h1><p className="mt-2 text-slate-400">Historique des pages vues et des interactions enregistrées.</p></div>
          <button onClick={logout} className="rounded-xl border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Déconnexion</button>
        </header>
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {[["Événements", events.length], ["Sessions visibles", sessions], ["Adresses IP", uniqueIps]].map(([label, value]) => <div key={label} className="rounded-2xl border border-white/10 bg-slate-900 p-5"><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>)}
        </section>
        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-5">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-xl font-bold">Pays d’origine des clics</h2><p className="mt-1 text-sm text-slate-400">Pays estimé par adresse IP pour les visiteurs ayant accepté les statistiques.</p></div>
            <p className="text-sm text-slate-300">{clickTotals.total} clic(s) · {clickTotals.unknown} pays inconnu(s)</p>
          </div>
          {geography.length ? <div className="mb-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{geography.map(row => <div key={row.country} className="rounded-xl border border-white/10 bg-slate-800/70 p-4"><div className="flex items-center justify-between gap-3"><span className="font-semibold">{row.country}</span><span className="text-cyan-300">{Number(row.clicks)} clic(s)</span></div><p className="mt-1 text-xs text-slate-400">{Number(row.sessions)} session(s)</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-700"><div className="h-full rounded-full bg-cyan-400" style={{ width: `${clickTotals.total ? Math.min(100, Number(row.clicks) / clickTotals.total * 100) : 0}%` }} /></div></div>)}</div> : <p className="mb-6 text-sm text-slate-400">Aucun clic géolocalisé pour le moment. Les nouveaux clics seront enrichis après leur enregistrement.</p>}
        </section>
        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-5">
          <form onSubmit={e => { e.preventDefault(); void load(ip); }} className="flex flex-col gap-3 sm:flex-row">
            <input value={ip} onChange={e => setIp(e.target.value)} placeholder="Rechercher une adresse IP exacte" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-800 px-4 py-3 outline-none focus:border-cyan-400" />
            <button className="rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950">Rechercher</button>
            <button type="button" onClick={() => { setIp(""); void load(""); }} className="rounded-xl border border-white/15 px-5 py-3">Tout afficher</button>
          </form>
          {error && <p className="mt-4 text-sm text-rose-400">{error}</p>}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="text-xs uppercase text-slate-400"><tr>{["Dernière activité","Adresse IP · cliquer pour le parcours","Dernier événement","Dernière page","Localisation approx.","Détails / provenance","Navigateur"].map(x => <th key={x} className="border-b border-white/10 px-3 py-3">{x}</th>)}</tr></thead>
              <tbody>{ipRows.map(row => <Fragment key={row.ip}><tr className="border-b border-white/5 align-top hover:bg-white/[.03]">
                <td className="whitespace-nowrap px-3 py-3">{new Date(row.createdAt).toLocaleString("fr-FR")}</td>
                <td className="px-3 py-3"><button type="button" onClick={() => setExpandedIp(expandedIp === row.ip ? null : row.ip)} className="font-mono text-cyan-300 underline decoration-dotted underline-offset-4">{row.ip}</button></td>
                <td className="px-3 py-3">{row.eventType}</td><td className="max-w-xs break-all px-3 py-3">{row.page}</td>
                <td className="px-3 py-3">{[row.city,row.region,row.country].filter(Boolean).join(", ") || "Indisponible"}</td>
                <td className="max-w-xs break-all px-3 py-3">{row.details || row.referrer || "—"}</td>
                <td className="max-w-xs break-words px-3 py-3 text-slate-400">{row.userAgent || "—"}</td>
              </tr>
              {expandedIp === row.ip && <tr className="bg-slate-950/70"><td colSpan={7} className="px-5 py-4">
                <h3 className="mb-3 font-semibold text-cyan-300">Actions enregistrées pour cette adresse IP</h3>
                <ol className="space-y-3 border-l border-cyan-500/30 pl-4">
                  {events.filter(event => event.ip === row.ip).slice().sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()).map(event => <li key={event.id}>
                    <p className="text-xs text-slate-400">{new Date(event.createdAt).toLocaleString("fr-FR")} · {event.eventType}</p>
                    <p className="break-all text-slate-200">{event.page}</p>
                    {event.details && <p className="text-sm text-slate-400">Action : {event.details}</p>}
                    <p className="text-xs text-slate-500">Session : {event.sessionId}</p>
                  </li>)}
                </ol>
                <p className="mt-3 text-xs text-slate-500">Une adresse IP peut être partagée par plusieurs personnes. Le détail correspond aux événements consentis enregistrés depuis cette IP.</p>
              </td></tr>}
              </Fragment>)}</tbody>
            </table>
            {!events.length && <p className="py-12 text-center text-slate-400">{loading ? "Chargement…" : "Aucun événement enregistré pour le moment."}</p>}
          </div>
          <p className="mt-4 text-xs text-slate-500">Actualisation automatique toutes les 30 secondes. Le pays est estimé à partir de l’adresse IP (pas de localisation précise) et peut rester inconnu pour certaines connexions, VPN ou réseaux privés.</p>
        </section>
      </>}
    </div>
  </main>;
}
