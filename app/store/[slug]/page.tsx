import Link from "next/link";
import { notFound } from "next/navigation";
import TopNav from "@/components/TopNav";
import Storefront from "@/components/Storefront";
import { getPublicStore, getSession } from "@/lib/db";
import { getDict } from "@/lib/lang-server";
import { takaFor } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function StorePage({ params }: { params: { slug: string } }) {
  const [data, me] = await Promise.all([getPublicStore(params.slug), getSession()]);
  if (!data) notFound();
  const { store, products, categories } = data;
  const { lang, t } = getDict();

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">{t.common.home}</Link> / <Link href="/stores">{t.common.stores}</Link> / {store.name}</p>
          <h1 className="page-title">{store.name}</h1>
          <p className="page-sub">
            {store.description || t.home.storeFallback}
            {store.phone && <> · {t.superAdmin.phone}: {store.phone}</>}
            {store.address && <> · {store.address}</>}
          </p>
          <p className="muted">
            {t.common.deliveryCharge}: <b>{takaFor(lang, store.deliveryCharge)}</b>
            {store.bkashNumber && <> · {t.superAdmin.bkashNumber}: {store.bkashNumber}</>}
          </p>
        </div>
        <Storefront store={store} products={products} categories={categories} />
      </main>
      <footer className="footer">{t.common.footer}</footer>
    </>
  );
}
