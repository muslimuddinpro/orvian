import Link from "next/link";
import TopNav from "@/components/TopNav";
import { IconShop } from "@/components/icons";
import { getActiveStores, getSession } from "@/lib/db";
import { getDict } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

export default async function StoresPage() {
  const [stores, me] = await Promise.all([getActiveStores(), getSession()]);
  const { t } = getDict();
  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">{t.common.home}</Link> / {t.storesPage.crumbCurrent}</p>
          <h1 className="page-title">{t.storesPage.title}</h1>
          <p className="page-sub">{t.storesPage.sub}</p>
        </div>
        {stores.length === 0 ? (
          <div className="empty">
            <b>{t.storesPage.emptyTitle}</b>
            {t.storesPage.emptyText}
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
      </main>
      <footer className="footer">{t.common.footer}</footer>
    </>
  );
}
