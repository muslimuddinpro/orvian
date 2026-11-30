import Link from "next/link";
import { notFound } from "next/navigation";
import TopNav from "@/components/TopNav";
import CheckoutForm from "@/components/CheckoutForm";
import { getPublicStore, getSession } from "@/lib/db";
import { getDict } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ params }: { params: { slug: string } }) {
  const [data, me] = await Promise.all([getPublicStore(params.slug), getSession()]);
  if (!data) notFound();
  const { store } = data;
  const { t } = getDict();

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">{t.common.home}</Link> / <Link href={`/store/${store.slug}`}>{store.name}</Link> / {t.checkout.crumbCurrent}</p>
          <h1 className="page-title">{t.checkout.title}</h1>
          <p className="page-sub">{t.checkout.sub}</p>
        </div>
        <CheckoutForm store={store} />
      </main>
      <footer className="footer">{t.common.footer}</footer>
    </>
  );
}
