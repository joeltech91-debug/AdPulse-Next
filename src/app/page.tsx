import type { Metadata } from "next";
import { getSessionUserId } from "@/lib/session";

export const metadata: Metadata = {
  title: "GetAdPulse — Suivez vos liens et comprenez vos campagnes",
  description: "Centralisez vos liens marketing, mesurez vos clics et analysez vos campagnes avec GetAdPulse. Choisissez le forfait adapté à votre activité.",
  alternates: { canonical: "/" },
};

const features = [
  { icon: "↗", title: "Liens courts et personnalisés", text: "Créez des liens faciles à partager pour vos publicités, vos publications et vos messages WhatsApp. Modifiez la destination sans devoir republier le lien." },
  { icon: "◷", title: "Suivi des clics", text: "Voyez combien de fois vos liens sont visités et observez l’activité récente pour savoir si vos campagnes attirent des visiteurs." },
  { icon: "⌁", title: "Sources et paramètres UTM", text: "Ajoutez des paramètres UTM pour distinguer vos campagnes, plateformes et supports. Vous identifiez plus facilement d’où vient votre trafic." },
  { icon: "◎", title: "Pays et appareils", text: "Découvrez les pays et les types d’appareils associés aux visites afin de mieux comprendre votre audience et adapter vos actions." },
  { icon: "✓", title: "Qualité du trafic", text: "Repérez les visites identifiées comme robots ou répétitions suspectes. Ces indicateurs vous aident à interpréter vos statistiques avec davantage de recul." },
  { icon: "▥", title: "Conversions et rapports", text: "Lorsque vos événements de conversion sont configurés sur votre site, suivez les actions importantes comme les achats, inscriptions ou demandes de contact. Exportez vos données disponibles." },
];

const plans = [
  {
    name: "Free",
    price: "0 $",
    period: "Gratuit",
    description: "Pour découvrir GetAdPulse et suivre un premier lien.",
    features: ["2 liens", "Jusqu’à 500 clics", "Raccourcissement de lien", "Accès de base"],
    action: "Commencer gratuitement",
    featured: false,
  },
  {
    name: "Standard",
    price: "9 $",
    period: " / 30 jours",
    description: "Pour les indépendants et petites activités qui débutent.",
    features: ["Jusqu’à 10 liens", "Jusqu’à 10 000 clics", "Gestion de vos liens", "Suivi de base des clics"],
    action: "Choisir Standard",
    featured: false,
  },
  {
    name: "Starter",
    price: "3 $",
    period: " · paiement unique · 30 jours",
    description: "Un accès complet aux Analytics pendant 30 jours, payé une seule fois.",
    features: ["Jusqu’à 7 liens", "Jusqu’à 70 000 clics", "Tableau de bord Analytics", "Accès pendant 30 jours", "Une seule acquisition par compte"],
    action: "Acheter une fois",
    featured: true,
  },
  {
    name: "Advanced",
    price: "19 $",
    period: " / 30 jours",
    description: "Le meilleur équilibre pour les vendeurs en ligne et marketeurs actifs.",
    features: ["Jusqu’à 50 liens", "Jusqu’à 300 000 clics", "Tableau de bord Analytics", "Analyse des performances", "Suivi des conversions configurées", "Données de trafic et rapports"],
    action: "Choisir Advanced",
    featured: false,
  },
  {
    name: "Unlimited",
    price: "59 $",
    period: " / 30 jours",
    description: "Pour les agences et activités qui gèrent un volume important.",
    features: ["Liens illimités", "Clics illimités", "Tableau de bord Analytics", "Analyse des performances", "Suivi des conversions configurées", "Pour une activité à fort volume"],
    action: "Choisir Unlimited",
    featured: false,
  },
];

const faqs = [
  { q: "À quoi sert GetAdPulse ?", a: "GetAdPulse vous aide à suivre les liens que vous partagez dans vos publicités, publications et messages. Vous pouvez mesurer les clics et, avec les forfaits Analytics, mieux comprendre les sources et les performances de votre trafic." },
  { q: "Est-ce seulement un raccourcisseur de liens ?", a: "Non. Vous pouvez créer des liens courts, mais l’objectif est aussi de mesurer leur activité et de mieux lire les résultats de vos actions marketing. Les forfaits Advanced, Unlimited et Starter incluent les fonctionnalités Analytics." },
  { q: "Comment savoir quelle publicité apporte des visiteurs ?", a: "Créez un lien distinct pour chaque publicité ou utilisez des paramètres UTM cohérents. Vous pourrez ensuite comparer les visites et les sources disponibles dans vos statistiques." },
  { q: "GetAdPulse peut-il suivre les achats et les prospects ?", a: "Oui, si les événements de conversion sont correctement configurés sur votre site ou votre parcours de vente. Vous pouvez alors suivre des événements comme un achat, une inscription ou une demande de contact. GetAdPulse ne devine pas automatiquement les ventes réalisées en dehors d’un suivi configuré." },
  { q: "Que signifie la détection des robots ?", a: "Certains clics peuvent provenir de robots, d’outils automatiques ou de visites répétées. Les indicateurs de trafic suspect vous aident à distinguer ces signaux des visites habituelles ; ils ne garantissent pas l’élimination de toute fraude." },
  { q: "Puis-je changer la destination d’un lien déjà partagé ?", a: "Oui. Vous pouvez modifier la destination d’un lien géré dans votre compte sans devoir remplacer le lien court déjà publié." },
  { q: "Combien de temps dure un forfait payant ?", a: "Les forfaits payants affichés sont valables 30 jours. À l’expiration, le compte revient au forfait Free selon les règles de l’abonnement." },
  { q: "Quel forfait choisir pour ma boutique en ligne ?", a: "Si vous testez le service, commencez avec Free. Standard convient à un petit volume. Advanced est recommandé si vous voulez consulter les Analytics et suivre vos conversions configurées. Unlimited s’adresse aux activités qui ont besoin de gérer un volume sans limite de liens ou de clics." },
];

export default async function HomePage() {
  const signedIn = Boolean(await getSessionUserId());

  return (
    <main className="min-h-screen overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "GetAdPulse",
              url: "https://getadpulse.site",
              logo: "https://getadpulse.site/icon.svg",
            },
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "GetAdPulse",
              url: "https://getadpulse.site",
              inLanguage: "fr",
            },
            {
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "GetAdPulse",
              url: "https://getadpulse.site",
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              description: "Outil de suivi de liens et d'analyse des performances marketing.",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
          ]).replace(/</g, "\\u003c"),
        }}
      />

      <header className="navbar mx-auto max-w-7xl px-5 py-5 lg:px-8">
        <a href="/" className="flex items-center gap-3 text-xl font-black tracking-tight">
          <img src="/adpulse-logo.svg" alt="GetAdPulse" className="h-10 w-auto" />
        </a>
        <nav className="ml-auto hidden items-center gap-8 text-sm font-semibold text-base-content/65 md:flex">
          <a href="#benefices" className="hover:text-primary">Avantages</a>
          <a href="#features" className="hover:text-primary">Fonctionnalités</a>
          <a href="#pricing" className="hover:text-primary">Tarifs</a>
          <a href="#faq" className="hover:text-primary">FAQ</a>
        </nav>
        <div className="ml-auto flex gap-2 md:ml-8">
          {signedIn ? (
            <a className="btn btn-primary btn-sm rounded-lg px-4" href="/dashboard">Mon tableau de bord</a>
          ) : (
            <>
              <a className="btn btn-ghost btn-sm" href="/connexion">Connexion</a>
              <a className="btn btn-primary btn-sm rounded-lg px-4" href="/inscription">Créer un compte</a>
            </>
          )}
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:pt-24">
        <div>
          <div className="badge badge-primary badge-outline mb-6 gap-2 rounded-full px-4 py-4">Liens intelligents · Suivi des clics · Analytics</div>
          <p className="mb-4 text-sm font-extrabold uppercase tracking-[.2em] text-primary">Pour les vendeurs, marketeurs et agences</p>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
            Arrêtez de publier des liens sans savoir <span className="text-primary">ce qu’ils rapportent.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-base-content/70">
            GetAdPulse vous aide à centraliser vos liens, mesurer les clics et comprendre les performances de vos campagnes. Sachez quels liens attirent des visiteurs et prenez vos décisions marketing avec des données plus claires.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="/inscription" className="btn btn-primary btn-lg rounded-xl px-7">Essayer gratuitement <span aria-hidden>→</span></a>
            <a href="#pricing" className="btn btn-outline btn-lg rounded-xl">Voir les forfaits</a>
          </div>
          <p className="mt-4 text-xs text-base-content/50">Commencez gratuitement · Passez à un forfait supérieur quand votre activité grandit</p>
        </div>

        <div className="relative">
          <div className="absolute -inset-8 rounded-full bg-primary/10 blur-3xl" />
          <div className="card relative border border-base-300/70 bg-base-100 shadow-2xl shadow-primary/10">
            <div className="card-body gap-5 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-semibold text-base-content/50">Votre espace de suivi</p><h2 className="text-xl font-bold">Vue des performances</h2></div>
                <span className="badge badge-primary badge-outline">Analytics</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-base-200/70 p-4"><p className="text-xs text-base-content/55">Clics suivis</p><p className="mt-2 text-3xl font-black">12 840</p><p className="mt-1 text-xs text-base-content/45">Exemple illustratif</p></div>
                <div className="rounded-2xl bg-base-200/70 p-4"><p className="text-xs text-base-content/55">Conversions</p><p className="mt-2 text-3xl font-black">684</p><p className="mt-1 text-xs text-base-content/45">Exemple illustratif</p></div>
              </div>
              <div className="rounded-2xl border border-base-300 p-4">
                <div className="mb-5 flex items-center justify-between"><span className="text-sm font-bold">Activité des liens</span><span className="text-xs text-base-content/45">Exemple sur 7 jours</span></div>
                <div className="flex h-32 items-end gap-2">
                  {[38,58,45,76,54,88,67,96,62,78,51,86,70,100,73,90,64,82,55,94,72,88,60,79].map((height, i) => <div key={i} className="flex-1 rounded-t-md bg-primary/75" style={{ height: height + "%" }} />)}
                </div>
                <div className="mt-3 flex justify-between text-[10px] text-base-content/45"><span>Lun.</span><span>Mer.</span><span>Ven.</span><span>Dim.</span></div>
              </div>
              <p className="text-center text-xs text-base-content/40">Aperçu illustratif — les chiffres ne représentent pas des résultats clients réels.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="benefices" className="border-y border-base-300/70 bg-base-200/50 py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[.2em] text-primary">Ce que GetAdPulse vous apporte</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Moins de suppositions. De meilleures décisions.</h2>
            <p className="mt-4 leading-7 text-base-content/65">Vos liens deviennent des points de mesure. Vous comprenez mieux le parcours de vos visiteurs et pouvez ajuster vos campagnes à partir des données disponibles.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <article className="rounded-2xl border border-base-300/70 bg-base-100 p-6"><span className="text-2xl text-primary">01</span><h3 className="mt-3 text-lg font-bold">Sachez d’où viennent les visites</h3><p className="mt-2 text-sm leading-6 text-base-content/60">Distinguez les liens partagés dans vos publicités, réseaux sociaux, campagnes et messages.</p></article>
            <article className="rounded-2xl border border-base-300/70 bg-base-100 p-6"><span className="text-2xl text-primary">02</span><h3 className="mt-3 text-lg font-bold">Comprenez votre audience</h3><p className="mt-2 text-sm leading-6 text-base-content/60">Consultez les indicateurs disponibles sur les clics, les pays et les appareils pour mieux connaître vos visiteurs.</p></article>
            <article className="rounded-2xl border border-base-300/70 bg-base-100 p-6"><span className="text-2xl text-primary">03</span><h3 className="mt-3 text-lg font-bold">Optimisez vos actions marketing</h3><p className="mt-2 text-sm leading-6 text-base-content/60">Comparez vos liens et vos campagnes, puis concentrez vos efforts sur ce qui génère des résultats mesurables.</p></article>
          </div>
        </div>
      </section>

      <section id="features" className="bg-base-100 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[.2em] text-primary">Les outils à votre disposition</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Chaque fonctionnalité a un rôle précis</h2>
            <p className="mt-4 text-base-content/60">Découvrez à quoi servent les outils qui vous aident à suivre vos liens et à lire vos performances marketing.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="card border border-base-300/70 bg-base-100 shadow-sm">
                <div className="card-body p-7">
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">{feature.icon}</span>
                  <h3 className="mt-3 text-xl font-bold">{feature.title}</h3>
                  <p className="leading-7 text-base-content/60">{feature.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-base-200/50 py-16">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <div className="text-center"><p className="text-sm font-bold uppercase tracking-[.2em] text-primary">Simple à utiliser</p><h2 className="mt-3 text-3xl font-black sm:text-4xl">Comment commencer ?</h2></div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl bg-base-100 p-6"><p className="text-sm font-black text-primary">ÉTAPE 1</p><h3 className="mt-2 font-bold">Créez votre compte</h3><p className="mt-2 text-sm leading-6 text-base-content/60">Inscrivez-vous et choisissez le forfait adapté à votre volume de liens.</p></div>
            <div className="rounded-2xl bg-base-100 p-6"><p className="text-sm font-black text-primary">ÉTAPE 2</p><h3 className="mt-2 font-bold">Créez et partagez vos liens</h3><p className="mt-2 text-sm leading-6 text-base-content/60">Préparez un lien pour vos publicités, vos réseaux sociaux ou vos campagnes.</p></div>
            <div className="rounded-2xl bg-base-100 p-6"><p className="text-sm font-black text-primary">ÉTAPE 3</p><h3 className="mt-2 font-bold">Consultez vos résultats</h3><p className="mt-2 text-sm leading-6 text-base-content/60">Suivez les clics et utilisez les Analytics selon votre forfait pour mieux comprendre votre trafic.</p></div>
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[.2em] text-primary">Nos tarifs</p>
          <h2 className="mt-3 text-3xl font-black sm:text-4xl">Choisissez le forfait qui accompagne votre activité</h2>
          <p className="mt-4 text-base-content/60">Des prix simples et des limites claires. Commencez gratuitement, puis évoluez selon vos besoins.</p>
        </div>
        <div className="mx-auto grid max-w-6xl items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-5">
          {plans.map((plan) => (
            <article key={plan.name} className={`card relative border bg-base-100 ${plan.featured ? "z-10 border-primary shadow-2xl shadow-primary/20 ring-2 ring-primary xl:scale-[1.04]" : "border-base-300 shadow-sm"}`}>
              {plan.featured && <span className="badge badge-primary absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap">{plan.name === "Starter" ? "Offre spéciale" : "Le plus choisi"}</span>}
              <div className="card-body p-6">
                <h3 className="text-lg font-black">{plan.name}</h3>
                <p className="min-h-12 text-sm leading-6 text-base-content/55">{plan.description}</p>
                <div className="my-2"><span className="text-4xl font-black tracking-tight">{plan.price}</span><span className="text-xs text-base-content/50">{plan.period}</span></div>
                <div className="divider my-1" />
                <p className="text-xs font-bold uppercase tracking-wider text-base-content/50">Ce qui est inclus</p>
                <ul className="mt-2 flex-1 space-y-3 text-sm">
                  {plan.features.map((item) => <li key={item} className="flex gap-2"><span className="font-black text-success">✓</span><span>{item}</span></li>)}
                </ul>
                {plan.name === "Starter" && signedIn ? <form action="/api/payments/lifetime" method="post"><button className="btn btn-primary mt-5 w-full rounded-xl">{plan.action}</button></form> : <a href="/inscription" className={`btn mt-5 rounded-xl ${plan.featured ? "btn-primary" : "btn-outline btn-primary"}`}>{plan.action}</a>}
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-base-content/50">Les forfaits payants sont valables 30 jours. Les fonctionnalités Analytics sont incluses dans Advanced, Unlimited et Starter. Starter est un achat unique valable 30 jours, sans renouvellement et disponible une seule fois par compte.</p>
      </section>

      <section id="faq" className="border-y border-base-300/70 bg-base-200/50 py-20">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-sm font-bold uppercase tracking-[.2em] text-primary">Besoin de précisions ?</p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">Questions fréquentes</h2>
            <p className="mt-3 text-base-content/60">Les réponses aux questions que vous pouvez vous poser avant de commencer.</p>
          </div>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <details key={faq.q} className="collapse collapse-arrow border border-base-300 bg-base-100">
                <summary className="collapse-title text-sm font-bold sm:text-base">{faq.q}</summary>
                <div className="collapse-content"><p className="text-sm leading-7 text-base-content/65">{faq.a}</p></div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="rounded-3xl bg-primary px-7 py-10 text-center text-primary-content shadow-xl sm:px-12 sm:py-14">
          <p className="text-sm font-bold uppercase tracking-[.2em] text-primary-content/70">Prêt à mieux suivre vos campagnes ?</p>
          <h2 className="mx-auto mt-3 max-w-3xl text-3xl font-black tracking-tight sm:text-4xl">Chaque lien peut vous apprendre quelque chose sur votre activité.</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-primary-content/80">Créez votre compte GetAdPulse et commencez à mesurer les clics de vos liens marketing.</p>
          <a href="/inscription" className="btn mt-8 rounded-xl border-0 bg-base-100 px-7 text-primary hover:bg-base-200">Créer mon compte gratuitement <span aria-hidden>→</span></a>
        </div>
      </section>

      <footer className="border-t border-base-300 bg-base-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-base-content/55 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex flex-col gap-1"><span className="font-bold text-base-content">GetAdPulse</span><span className="text-xs">Suivez vos liens. Comprenez vos performances.</span></div>
          <div className="flex flex-wrap items-center gap-4"><a href="#features" className="hover:text-primary">Fonctionnalités</a><a href="#pricing" className="hover:text-primary">Tarifs</a><a href="#faq" className="hover:text-primary">FAQ</a><a href="mailto:joeltech91@gmail.com" className="hover:text-primary">Contact : joeltech91@gmail.com</a><span>© {new Date().getFullYear()} GetAdPulse.</span></div>
        </div>
      </footer>
    </main>
  );
}
