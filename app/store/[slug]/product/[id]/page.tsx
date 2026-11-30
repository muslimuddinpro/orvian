import Link from "next/link";
import { notFound } from "next/navigation";
import TopNav from "@/components/TopNav";
import { AddToCartButton } from "@/components/Storefront";
import { IconBox } from "@/components/icons";
import { getPublicStore, getSession } from "@/lib/db";
import { getDict } from "@/lib/lang-server";
import { numUnit, takaFor } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { slug: string; id: string } }) {
  const [data, me] = await Promise.all([getPublicStore(params.slug), getSession()]);
  if (!data) notFound();
  const { store, products, categories } = data;
  const product = products.find((p) => p.id === params.id);
  if (!product) notFound();
  const category = categories.find((c) => c.id === product.categoryId);
  const related = products.filter((p) => p.id !== product.id && p.categoryId === product.categoryId).slice(0, 3);
  const { lang, t } = getDict();

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb">
            <Link href="/">{t.common.home}</Link> / <Link href="/stores">{t.common.stores}</Link> /{" "}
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
                  background: "var(--bg-soft)", display: "flex",
                  alignItems: "center", justifyContent: "center", color: "var(--ink)",
                }}
              >
                <IconBox size={72} />
              </div>
            )}
          </div>
          <div className="card">
            <h1 className="page-title" style={{ marginTop: 0 }}>{product.name}</h1>
            <p className="muted">
              {t.productPage.storeLabel}: <Link href={`/store/${store.slug}`}>{store.name}</Link>
              {category && <> · {t.productPage.categoryLabel}: {category.name}</>}
            </p>
            <p style={{ fontSize: 28, fontWeight: 500, color: "var(--accent)", margin: "8px 0" }}>
              {takaFor(lang, product.price)}
            </p>
            <p>
              {product.stock > 0 ? (
                <span className="badge">{t.common.inStock} ({numUnit(lang, product.stock)})</span>
              ) : (
                <span className="badge bad">{t.common.outOfStock}</span>
              )}
            </p>
            <p>{product.description || t.productPage.noDescription}</p>
            <div className="row mt">
              <AddToCartButton slug={store.slug} product={product} />
              <Link className="btn btn-ghost" href={`/store/${store.slug}`}>{t.productPage.backToStore}</Link>
            </div>
            <p className="muted" style={{ marginTop: 16 }}>
              {t.common.deliveryCharge}: {takaFor(lang, store.deliveryCharge)} · {t.productPage.deliveryNote}
            </p>
          </div>
        </div>

        {related.length > 0 && (
          <>
            <div className="section-head"><h2>{t.productPage.relatedTitle}</h2></div>
            <div className="grid grid-3">
              {related.map((p) => (
                <Link className="card panel-card" key={p.id} href={`/store/${store.slug}/product/${p.id}`}>
                  <h3>{p.name}</h3>
                  <p className="muted" style={{ margin: "0 0 8px" }}>{takaFor(lang, p.price)}</p>
                  <span className="go">{t.productPage.detailsLink}</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
      <footer className="footer">{t.common.footer}</footer>
    </>
  );
}
