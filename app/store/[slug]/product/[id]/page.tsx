import Link from "next/link";
import { notFound } from "next/navigation";
import TopNav from "@/components/TopNav";
import { AddToCartButton } from "@/components/Storefront";
import { IconBox } from "@/components/icons";
import { getPublicStore, getSession } from "@/lib/db";
import { bnNum, taka } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { slug: string; id: string } }) {
  const [data, me] = await Promise.all([getPublicStore(params.slug), getSession()]);
  if (!data) notFound();
  const { store, products, categories } = data;
  const product = products.find((p) => p.id === params.id);
  if (!product) notFound();
  const category = categories.find((c) => c.id === product.categoryId);
  const related = products.filter((p) => p.id !== product.id && p.categoryId === product.categoryId).slice(0, 3);

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb">
            <Link href="/">হোম</Link> / <Link href="/stores">দোকানগুলো</Link> /{" "}
            <Link href={`/store/${store.slug}`}>{store.name}</Link> / {product.name}
          </p>
        </div>
        <div className="grid grid-2">
          <div className="card">
            {product.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.imageUrl}
                alt={product.name}
                style={{ width: "100%", height: 320, objectFit: "cover", borderRadius: 8 }}
              />
            ) : (
              <div
                style={{
                  height: 320, borderRadius: 8,
                  background: "var(--brand-tint)", display: "flex",
                  alignItems: "center", justifyContent: "center", color: "var(--brand-dark)",
                }}
              >
                <IconBox size={72} />
              </div>
            )}
          </div>
          <div className="card">
            <h1 className="page-title" style={{ marginTop: 0 }}>{product.name}</h1>
            <p className="muted">
              দোকান: <Link href={`/store/${store.slug}`}>{store.name}</Link>
              {category && <> · ক্যাটাগরি: {category.name}</>}
            </p>
            <p style={{ fontSize: 28, fontWeight: 700, color: "var(--brand-dark)", margin: "8px 0" }}>
              {taka(product.price)}
            </p>
            <p>
              {product.stock > 0 ? (
                <span className="badge">স্টকে আছে ({bnNum(product.stock)}টি)</span>
              ) : (
                <span className="badge bad">স্টক নেই</span>
              )}
            </p>
            <p>{product.description || "এই পণ্যের বিবরণ দেওয়া হয়নি।"}</p>
            <div className="row mt">
              <AddToCartButton slug={store.slug} product={product} />
              <Link className="btn btn-ghost" href={`/store/${store.slug}`}>দোকানে ফিরুন</Link>
            </div>
            <p className="muted" style={{ marginTop: 16 }}>
              ডেলিভারি চার্জ: {taka(store.deliveryCharge)} · ক্যাশ অন ডেলিভারি ও বিকাশ — দুটোই চলে।
            </p>
          </div>
        </div>

        {related.length > 0 && (
          <>
            <div className="section-head"><h2>একই ক্যাটাগরির আরও পণ্য</h2></div>
            <div className="grid grid-3">
              {related.map((p) => (
                <Link className="card panel-card" key={p.id} href={`/store/${store.slug}/product/${p.id}`}>
                  <h3>{p.name}</h3>
                  <p className="muted" style={{ margin: "0 0 8px" }}>{taka(p.price)}</p>
                  <span className="go">বিস্তারিত দেখুন →</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
