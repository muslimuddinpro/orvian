import Link from "next/link";
import TopNav from "@/components/TopNav";
import Faq from "@/components/Faq";
import { IconShop, IconBox, IconCart, IconWallet } from "@/components/icons";
import { getPublicCounts, getActiveStores, getSession } from "@/lib/db";
import { getDict } from "@/lib/lang-server";
import { numFor, takaFor } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const FEATURE_ICONS = [IconShop, IconBox, IconCart, IconWallet];

export default async function Home() {
  const [counts, stores, me] = await Promise.all([
    getPublicCounts(),
    getActiveStores(),
    getSession(),
  ]);
  const { lang, t } = getDict();

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <section className="hero">
          <div>
            <p className="hero-kicker">{t.home.kicker}</p>
            <h1>{t.home.heroTitle}</h1>
            <p>{t.home.heroText}</p>
            <div className="row">
              <Link className="btn btn-lg" href="/stores">{t.home.ctaStores}</Link>
              <Link className="btn btn-ghost btn-lg" href="/login">{t.home.ctaLogin}</Link>
            </div>
          </div>
          <div className="hero-preview" aria-label={t.home.previewLabel}>
            <div className="hero-preview-head"><b>Orvian</b><span>{t.home.previewLabel}</span></div>
            <div className="hero-preview-stats">
              <div className="hero-preview-stat"><b>{numFor(lang, counts.stores)}</b><span>{t.home.stats.stores}</span></div>
              <div className="hero-preview-stat"><b>{numFor(lang, counts.products)}</b><span>{t.home.stats.products}</span></div>
              <div className="hero-preview-stat"><b>{numFor(lang, counts.orders)}</b><span>{t.home.stats.orders}</span></div>
            </div>
            {t.home.previewRows.map((r) => (
              <div className="hero-preview-row" key={r.left}><span>{r.left}</span><span>{r.right}</span></div>
            ))}
          </div>
        </section>

        <div className="grid grid-3 mt">
          <div className="card stat-card"><div className="stat-num">{numFor(lang, counts.stores)}</div><div className="stat-label">{t.home.stats.stores}</div></div>
          <div className="card stat-card"><div className="stat-num">{numFor(lang, counts.products)}</div><div className="stat-label">{t.home.stats.products}</div></div>
          <div className="card stat-card stat-accent"><div className="stat-num">{numFor(lang, counts.orders)}</div><div className="stat-label">{t.home.stats.orders}</div></div>
        </div>

        <h2>{t.home.featuresTitle}</h2>
        <div className="grid grid-4">
          {t.home.features.map((f, i) => {
            const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
            return (
              <div className="card why-card" key={f.title}>
                <span className="panel-icon"><Icon /></span>
                <h3>{f.title}</h3>
                <p className="muted">{f.text}</p>
              </div>
            );
          })}
        </div>

        <h2>{t.home.stepsTitle}</h2>
        <ol className="steps">
          {t.home.steps.map((s) => (
            <li key={s.lead}><div><b>{s.lead}</b>{s.text}</div></li>
          ))}
        </ol>

        <h2>{t.home.showcaseTitle}</h2>
        {stores.length === 0 ? (
          <div className="empty">
            <b>{t.home.showcaseEmptyTitle}</b>
            {t.home.showcaseEmptyText}
          </div>
        ) : (
          <div className="grid grid-3">
            {stores.map((s) => (
              <Link className="card panel-card" key={s.id} href={`/store/${s.slug}`}>
                <span className="panel-icon"><IconShop /></span>
                <h3>{s.name}</h3>
                <p className="muted">{s.description || t.home.storeFallback}</p>
                {s.categories.length > 0 && (
                  <p className="muted" style={{ marginTop: 8 }}>
                    {t.home.greatFor}: {s.categories.join(", ")}
                  </p>
                )}
                <span className="go">{t.home.goToStore}</span>
              </Link>
            ))}
          </div>
        )}

        <h2>{t.home.pricingTitle}</h2>
        <div className="grid grid-3">
          {t.home.pricingTiers.map((tier, i) => (
            <div className={`card pricing-tier ${i === 1 ? "active" : ""}`} key={tier.name}>
              <h3>{tier.name}</h3>
              <p className="pricing-range">{tier.desc}</p>
              <p className="pricing-rate"><b>{takaFor(lang, tier.fee)}</b><span> {t.home.perMonth}</span></p>
              <ul className="tour-bullets" style={{ marginTop: 12 }}>
                {tier.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 12 }}>{t.home.pricingHonesty}</p>

        <h2>{t.home.faqTitle}</h2>
        <Faq />

        <section className="final-cta">
          <h2>{t.home.ctaTitle}</h2>
          <p>{t.home.ctaText}</p>
          <Link className="btn btn-lg" href="/stores">{t.home.ctaStores}</Link>
        </section>
      </main>
      <footer className="footer">{t.common.footer}</footer>
    </>
  );
}
