import Link from "next/link";
import { notFound } from "next/navigation";
import TopNav from "@/components/TopNav";
import CheckoutForm from "@/components/CheckoutForm";
import { getPublicStore, getSession } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ params }: { params: { slug: string } }) {
  const [data, me] = await Promise.all([getPublicStore(params.slug), getSession()]);
  if (!data) notFound();
  const { store } = data;

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">হোম</Link> / <Link href={`/store/${store.slug}`}>{store.name}</Link> / চেকআউট</p>
          <h1 className="page-title">চেকআউট</h1>
          <p className="page-sub">আপনার তথ্য দিন — অর্ডারটি দোকানে পৌঁছে যাবে।</p>
        </div>
        <CheckoutForm store={store} />
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
