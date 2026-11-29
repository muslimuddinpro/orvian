import Link from "next/link";
import { notFound } from "next/navigation";
import TopNav from "@/components/TopNav";
import Storefront from "@/components/Storefront";
import { getPublicStore, getSession } from "@/lib/db";
import { taka } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function StorePage({ params }: { params: { slug: string } }) {
  const [data, me] = await Promise.all([getPublicStore(params.slug), getSession()]);
  if (!data) notFound();
  const { store, products, categories } = data;

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">হোম</Link> / <Link href="/stores">দোকানগুলো</Link> / {store.name}</p>
          <h1 className="page-title">{store.name}</h1>
          <p className="page-sub">
            {store.description || "অনলাইন দোকান"}
            {store.phone && <> · ফোন: {store.phone}</>}
            {store.address && <> · {store.address}</>}
          </p>
          <p className="muted">
            ডেলিভারি চার্জ: <b>{taka(store.deliveryCharge)}</b>
            {store.bkashNumber && <> · বিকাশ: {store.bkashNumber}</>}
          </p>
        </div>
        <Storefront store={store} products={products} categories={categories} />
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
