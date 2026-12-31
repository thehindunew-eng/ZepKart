"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Store, Film, ArrowRight, Zap, MessageCircle, Truck, Footprints, MapPin, ShoppingBag } from "lucide-react";
import { useApi } from "@/hooks/useApi";
import { useLocation } from "@/hooks/useLocation";
import { ProductCard, StoreCard, type ShopProduct, type ShopStore } from "@/components/cards";
import { EmptyState, ProductImage, Skeleton, VisitStoreButton } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";
import { CATEGORIES } from "@/lib/ncr";
import { CATEGORY_EMOJI, cn, money } from "@/lib/utils";

type AdItem = { id: string; title: string; description: string | null; videoUrl: string; durationSec: number; storeId: string; storeName: string; storeLocality: string | null; city: string };

const formatKm = (km: number | null | undefined) => (km == null ? null : `${Number(Number(km).toFixed(1))} km`);

function HomeInner() {
  const params = useSearchParams();
  const { user } = useAuth();
  const point = useLocation();
  const [category, setCategory] = useState<string>("");
  const q = params.get("q")?.trim() ?? "";
  const geo = `lat=${point.lat}&lng=${point.lng}`;

  const storeQs = new URLSearchParams({ ...(q ? { q } : {}) });
  const productQs = new URLSearchParams({ ...(q ? { q } : {}), ...(category ? { category } : {}), sort: "price", limit: "120" });

  const ads = useApi<{ ads: AdItem[] }>("/api/featured");
  const stores = useApi<{ stores: ShopStore[] }>(`/api/stores?${storeQs}&${geo}`, { poll: 30000 });
  const products = useApi<{ products: ShopProduct[] }>(`/api/products?${productQs}&${geo}`, { poll: 30000 });

  const adList = ads.data?.ads ?? [];
  const storeList = stores.data?.stores ?? [];
  const productList = useMemo(() => products.data?.products ?? [], [products.data]);
  const openCount = storeList.filter((s) => s.isOpen).length;
  const inStockCount = productList.filter((p) => p.available).length;
  const spotlight = storeList.find((s) => s.isOpen) ?? storeList[0];
  const spotlightProducts = spotlight ? productList.filter((p) => p.storeId === spotlight.id && p.available).slice(0, 3) : [];
  const isCustomerView = user?.role !== "vendor" && user?.role !== "wholesaler";

  const availableByPrice = useMemo(
    () => [...productList].filter((p) => p.available).sort((a, b) => a.price - b.price),
    [productList],
  );

  const rails = useMemo(() => {
    if (q) return [];
    if (category) {
      return availableByPrice.length ? [{ id: category, title: category, items: availableByPrice.slice(0, 24) }] : [];
    }
    const out: { id: string; title: string; items: ShopProduct[] }[] = [];
    if (availableByPrice.length) out.push({ id: "picked", title: "Picked for you", items: availableByPrice.slice(0, 12) });
    const essentials = availableByPrice.filter((p) => p.category === "Grocery" || p.category === "Staples");
    if (essentials.length) out.push({ id: "essentials", title: "Everyday essentials", items: essentials.slice(0, 12) });
    for (const c of CATEGORIES) {
      if (c === "Grocery" || c === "Staples") continue;
      const items = availableByPrice.filter((p) => p.category === c);
      if (items.length) out.push({ id: c, title: c, items: items.slice(0, 12) });
    }
    const sweets = availableByPrice.filter((p) => p.category === "Snacks" && /cookie|candy|chocolate|sweet/i.test(p.name));
    if (sweets.length) out.push({ id: "sweets", title: "Sweets & treats", items: sweets.slice(0, 12) });
    return out;
  }, [availableByPrice, category, q]);

  const spotlightKm = formatKm(spotlight?.distanceKm);

  return (
    <div id="home-top" className="space-y-3 pb-8 sm:space-y-9 sm:pb-0">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[22px] border border-[#e8eee8] bg-gradient-to-br from-[#e7f7ec] via-[#f5fbf6] to-[#eaf5f3] text-ink shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:rounded-[28px] sm:border-transparent sm:bg-gradient-to-br sm:from-[#04240f] sm:via-[#0b3d20] sm:to-[#166534] sm:text-white sm:shadow-[0_24px_60px_rgba(4,36,15,0.28)]">
        <div className="pointer-events-none absolute -right-24 -top-24 hidden h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl sm:block" />
        <div className="pointer-events-none absolute -left-16 bottom-0 hidden h-56 w-56 rounded-full bg-amber-300/20 blur-3xl sm:block" />
        <div className="pointer-events-none absolute right-40 top-10 hidden h-24 w-24 rounded-full border border-white/10 lg:block" />
        <div className="relative p-3 sm:p-9 lg:p-10">
          <div className="flex flex-wrap items-center gap-1 text-[9.5px] font-bold sm:gap-2 sm:text-[12px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-leaf/15 bg-white/80 px-2.5 py-1 text-leaf-deep sm:px-3 sm:py-1.5 sm:text-[10.5px] sm:text-white sm:backdrop-blur">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-leaf sm:bg-emerald-300" />
              {stores.loading && !stores.data ? "Stores open" : `${openCount} store${openCount === 1 ? "" : "s"} open`}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-leaf/15 bg-white/80 px-2.5 py-1 text-[9.5px] text-leaf-deep sm:gap-1.5 sm:border-white/15 sm:bg-white/10 sm:px-3 sm:py-1.5 sm:text-[12px] sm:text-white sm:backdrop-blur">
              <Zap className="h-3 w-3 text-amber-500 sm:h-3.5 sm:w-3.5 sm:text-amber-300" /> 10-min pickup · 30-min delivery
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-leaf/15 bg-white/80 px-2.5 py-1 text-[9.5px] text-leaf-deep sm:gap-1.5 sm:border-white/15 sm:bg-white/10 sm:px-3 sm:py-1.5 sm:text-[12px] sm:text-white sm:backdrop-blur">
              <MessageCircle className="h-3 w-3 text-leaf-deep sm:h-3.5 sm:w-3.5 sm:text-amber-300" /> Bargain in chat
            </span>
          </div>

          <div className="mt-3 grid min-w-0 items-start gap-4 sm:mt-7 sm:gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div className="min-w-0">
              <h1 className="max-w-xl text-[27px] font-black leading-[1.08] tracking-tight sm:text-[46px] sm:leading-[1.04] lg:text-[52px]">
                Your bazaar,<br className="sm:hidden" />{" "}
                <span className="text-leaf-deep sm:text-amber-300">live from the store shelf.</span>
              </h1>
              <p className="mt-2 max-w-lg text-[11.5px] leading-[1.35] text-ink/65 sm:mt-4 sm:text-[15px] sm:leading-relaxed sm:text-white/80">
                See real stock with photos, price and weight. Compare nearby shops, then choose pickup or delivery. Local stores update their listings in real time.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-2.5">
                <a href="#live-stores" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-2.5 text-[11px] font-black text-white shadow-sm hover:bg-gray-800 sm:h-11 sm:gap-2 sm:bg-white sm:px-5 sm:text-[14px] sm:text-[#052e16] sm:hover:bg-amber-50">
                  <Store className="h-4 w-4" /> Shop live stores
                </a>
                <Link href="/auth?role=vendor&mode=signup" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-leaf/20 bg-white px-2.5 text-[11px] font-black text-leaf-deep shadow-sm hover:bg-leaf/5 sm:h-11 sm:gap-2 sm:border-transparent sm:bg-amber-400 sm:px-5 sm:text-[14px] sm:text-[#231603] sm:hover:bg-amber-300">
                  <Store className="hidden h-4 w-4 sm:block" /> Become a vendor — free
                </Link>
                <a href={adList.length ? "#featured-stores" : "#live-stores"} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-leaf/15 bg-white/80 px-2.5 text-[11px] font-black text-leaf-deep shadow-sm hover:bg-white sm:h-11 sm:gap-2 sm:border-white/25 sm:bg-white/10 sm:px-5 sm:text-[14px] sm:text-white sm:backdrop-blur sm:hover:bg-white/20">
                  <Film className="h-4 w-4" /> Watch store ads
                </a>
                <a href="#shop-categories" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-leaf/15 bg-white/85 px-2.5 text-[11px] font-black text-leaf-deep shadow-sm hover:bg-white sm:h-11 sm:gap-2 sm:border-white/25 sm:bg-white/10 sm:text-white sm:backdrop-blur sm:hover:bg-white/20 sm:px-5 sm:text-[14px]">
                  <ShoppingBag className="h-4 w-4" /> Explore categories
                </a>
              </div>

              <div className="mt-4 grid max-w-lg grid-cols-3 divide-x divide-leaf/15 border-t border-leaf/15 pt-3 sm:mt-8 sm:divide-white/15 sm:border-white/15 sm:pt-5">
                <div className="pr-2 sm:pr-4">
                  <p className="text-[21px] font-black leading-none sm:text-[24px]">{stores.loading && !stores.data ? "—" : storeList.length}</p>
                  <p className="mt-1 whitespace-nowrap text-[8.5px] font-black uppercase tracking-[0.04em] text-leaf-deep/70 sm:mt-1.5 sm:text-[10px] sm:tracking-[0.18em] sm:text-white/70">Live stores</p>
                </div>
                <div className="px-2 sm:px-4">
                  <p className="text-[21px] font-black leading-none sm:text-[24px]">{products.loading && !products.data ? "—" : inStockCount}</p>
                  <p className="mt-1 whitespace-nowrap text-[8.5px] font-black uppercase tracking-[0.04em] text-leaf-deep/70 sm:mt-1.5 sm:text-[10px] sm:tracking-[0.18em] sm:text-white/70">Items in stock</p>
                </div>
                <div className="pl-2 sm:pl-4">
                  <p className="text-[21px] font-black leading-none sm:text-[24px]">{adList.length ? adList.length : "—"}</p>
                  <p className="mt-1 whitespace-nowrap text-[8.5px] font-black uppercase tracking-[0.04em] text-leaf-deep/70 sm:mt-1.5 sm:text-[10px] sm:tracking-[0.18em] sm:text-white/70">Store ads live</p>
                </div>
              </div>
            </div>

            {/* Live store spotlight */}
            <div className="min-w-0 space-y-2.5 sm:space-y-3 lg:block">
            <div className="overflow-hidden rounded-[20px] bg-white text-ink shadow-[0_16px_38px_rgba(0,0,0,0.26)] sm:rounded-[24px] sm:shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
                {stores.loading && !stores.data ? (
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-44 w-full" />
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : spotlight ? (
                  <>
                    <div className="flex items-center justify-between gap-3 px-3 pt-2 sm:px-5 sm:pt-4">
                      <p className="inline-flex min-w-0 items-center gap-2 text-[9px] font-black uppercase tracking-[0.1em] text-leaf-deep sm:text-[11px] sm:tracking-[0.16em]">
                        <span className="live-dot h-2 w-2 shrink-0 rounded-full bg-leaf" />
                        <span className="truncate">Live · {spotlight.locality ? `${spotlight.locality} ${spotlight.shopName}` : spotlight.shopName}</span>
                      </p>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black sm:px-2.5 sm:py-1 sm:text-[11px] ${spotlight.isOpen ? "bg-leaf/10 text-leaf-deep" : "bg-red-50 text-red-700"}`}>
                        {spotlight.isOpen ? "Open" : "Closed"}
                      </span>
                    </div>
                    <Link href={`/stores/${spotlight.id}`} className="group relative mt-2.5 block h-24 overflow-hidden bg-gray-100 sm:mt-3 sm:h-48">
                      {spotlight.dpUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={spotlight.dpUrl} alt={spotlight.shopName} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      ) : (
                        <span className="grid h-full w-full place-items-center bg-gradient-to-br from-leaf/15 to-gold/20 text-5xl">🏪</span>
                      )}
                      {spotlightKm && (
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                          <MapPin className="h-3 w-3" /> {spotlightKm} away
                        </span>
                      )}
                    </Link>
                    <div className="p-2.5 pt-1.5 sm:p-5 sm:pt-4">
                      <Link href={`/stores/${spotlight.id}`} className="truncate text-[14px] font-black tracking-tight hover:text-leaf-deep sm:text-[17px]">
                        {spotlight.shopName}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-ink/55 sm:text-[12.5px]">
                        {spotlight.locality ? `${spotlight.locality} · ` : ""}
                        {spotlight.city}
                        {spotlightKm ? ` · ${spotlightKm} away` : ""}
                      </p>
                      {spotlightProducts.length > 0 && (
                        <ul className="mt-1 divide-y divide-gray-100 border-y border-gray-100 sm:mt-4">
                          {spotlightProducts.map((p, index) => (
                            <li key={p.id} className={index > 1 ? "hidden sm:block" : ""}>
                              <Link href={`/products/${p.id}`} className="group flex items-center gap-1.5 py-0.5 sm:gap-3 sm:py-2.5">
                                <span className="relative block h-7 w-7 shrink-0 overflow-hidden rounded-lg bg-[#f3efe6] sm:h-11 sm:w-11 sm:rounded-xl">
                                  <ProductImage src={p.imageUrl} category={p.category} alt={p.name} />
                                </span>
                                <span className="min-w-0 flex-1 truncate text-[10.5px] font-bold group-hover:text-leaf-deep sm:text-[13px]">
                                  {p.name} <span className="font-semibold text-ink/45">· {p.weightLabel}</span>
                                </span>
                                <span className="shrink-0 text-right">
                                  <span className="block text-[10.5px] font-black sm:text-[13px]">{money(p.price)}</span>
                                  <span className="block text-[8.5px] font-bold text-leaf-deep sm:text-[10.5px]">In stock</span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-1 grid grid-cols-2 gap-2 sm:mt-4">
                        {spotlight.deliveryAvailable ? (
                          <Link href={`/stores/${spotlight.id}`} className="btn3d inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-leaf text-[10px] font-black text-white hover:bg-leaf-deep sm:h-10 sm:text-[13px]">
                            <Truck className="h-4 w-4" /> Delivery
                          </Link>
                        ) : (
                          <span className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-gray-100 text-[10px] font-bold text-ink/40 sm:h-10 sm:text-[13px]">
                            <Truck className="h-4 w-4" /> Delivery
                          </span>
                        )}
                        {spotlight.pickupAvailable ? (
                          <Link href={`/stores/${spotlight.id}`} className="btn3d inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-sky-50 text-[10px] font-black text-sky-800 hover:bg-sky-100 sm:h-10 sm:text-[13px]">
                            <Footprints className="h-4 w-4" /> Pickup
                          </Link>
                        ) : (
                          <span className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-gray-100 text-[10px] font-bold text-ink/40 sm:h-10 sm:text-[13px]">
                            <Footprints className="h-4 w-4" /> Pickup
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="p-6 text-center">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-leaf/10 text-leaf-deep">
                      <Store className="h-7 w-7" />
                    </span>
                    <p className="mt-3 text-[16px] font-black">Fresh shelves are being stocked</p>
                    <p className="mx-auto mt-1 max-w-xs text-[13px] text-ink/55">New NCR stores are joining ZepKart. Own a store? Open yours and be the first on the shelf.</p>
                    <Link href="/auth?role=vendor&mode=signup" className="btn3d mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-leaf px-5 text-[13.5px] font-black text-white hover:bg-leaf-deep">
                      Start selling <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </div>

              <Link href="/chats" className="hidden min-h-14 items-center gap-3 rounded-[18px] border border-white/15 bg-white/10 p-3 backdrop-blur transition hover:bg-white/15 sm:flex sm:rounded-[20px] sm:p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-400 text-[#231603] sm:h-11 sm:w-11 sm:rounded-2xl">
                  <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-black sm:text-[14px]">Chat with stores</span>
                  <span className="block truncate text-[11px] text-white/75 sm:text-[12px]">Ask, compare and order locally</span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/60" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="shop-categories" className="scroll-mt-32 space-y-0 sm:space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="sr-only text-[18px] font-black tracking-tight sm:not-sr-only sm:text-[18px]">Shop by category</h2>
          {category && (
            <button onClick={() => setCategory("")} className="text-[12.5px] font-bold text-leaf-deep hover:underline">
              Clear filter
            </button>
          )}
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:gap-3 sm:pb-1">
          <CategoryTile label="All items" emoji="🛒" active={!category} onClick={() => setCategory("")} />
          {CATEGORIES.map((c) => (
            <CategoryTile key={c} label={c} emoji={CATEGORY_EMOJI[c] ?? "🛍️"} active={category === c} onClick={() => setCategory(category === c ? "" : c)} />
          ))}
        </div>
      </section>

      {/* Featured store ads */}
      <section id="featured-stores" className="scroll-mt-28 space-y-3">
          <SectionHead
            icon={
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-leaf/10 text-leaf-deep sm:h-9 sm:w-9">
                <Film className="h-4 w-4" />
              </span>
            }
            title="Featured store ads"
            subtitle="Sponsored stories and offers from nearby shops"
          />
          {ads.loading ? (
            <div className="flex gap-3 overflow-hidden">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48 w-52 shrink-0 sm:h-60 sm:w-64" />)}</div>
          ) : adList.length > 0 ? (
            <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:gap-4 sm:px-0">
              {adList.map((a) => (
                <div key={a.id} className="w-[280px] shrink-0 snap-start overflow-hidden rounded-[20px] border border-[#e9e2d5] bg-white shadow-[0_1px_2px_rgba(60,45,20,0.05)] sm:w-[250px] sm:rounded-[22px]">
                  <div className="relative aspect-[16/9] max-h-[165px] bg-black sm:aspect-[9/13] sm:max-h-[280px]">
                    <video src={a.videoUrl} muted autoPlay loop playsInline className="h-full w-full object-cover" />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold text-white">{a.durationSec}s</span>
                  </div>
                  <div className="space-y-2 p-3.5">
                    <p className="clamp2 text-[13.5px] font-extrabold leading-snug">{a.title}</p>
                    <p className="truncate text-[12px] text-ink/55">{a.storeName} · {a.storeLocality}</p>
                    <VisitStoreButton storeId={a.storeId} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-[20px] border border-leaf/15 bg-gradient-to-r from-leaf/5 via-white to-amber-50 p-3 sm:gap-3 sm:rounded-[22px] sm:p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-leaf-deep shadow-sm sm:h-11 sm:w-11">
                <Film className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-black sm:text-[15px]">Give your local store the spotlight</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink/55 sm:text-[13px] sm:leading-relaxed">Sponsored stories and offers from nearby shops will appear here.</p>
              </div>
              <Link href="/auth?role=vendor&mode=signup" className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-ink px-2.5 text-[11px] font-bold text-white transition hover:bg-gray-800 sm:gap-1.5 sm:px-4 sm:text-[12px]">
                <span className="sm:hidden">Advertise</span><span className="hidden sm:inline">Advertise your store</span> <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </Link>
            </div>
          )}
      </section>

      {/* Live stores */}
      <section id="live-stores" className="scroll-mt-32 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2.5 text-[22px] font-black tracking-tight">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf/10 text-leaf-deep">
                <Store className="h-4 w-4" />
              </span>
              {q ? `Stores matching “${q}”` : "Live stores near you"}
            </h2>
            <p className="mt-1.5 text-[13px] text-ink/55">
              <span className="font-bold text-leaf-deep">Green = open now</span> · tap a store for inventory, facilities and contact options
            </p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center rounded-full border border-[#e9e2d5] bg-white px-3 py-1 text-[12px] font-black text-ink/70 shadow-sm">
              {storeList.length} store{storeList.length === 1 ? "" : "s"}
            </span>
            <p className="mt-1 hidden text-[11.5px] font-semibold text-ink/45 sm:block">{point.precise ? "Using your location" : `Distances from ${point.label}`}</p>
          </div>
        </div>
        {stores.loading && !stores.data ? (
          <div className="flex gap-3 overflow-hidden sm:grid sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48 w-[82vw] max-w-[320px] shrink-0 sm:h-56 sm:w-auto sm:max-w-none" />)}</div>
        ) : storeList.length === 0 ? (
          <div className="rounded-[24px] border border-[#e9e2d5] bg-white">
            <EmptyState
              title="No stores found here yet"
              body="New NCR stores are joining every week. Try another area, clear the search, or open your own shop."
              action={
                q ? (
                  <Link href="/" className="btn3d inline-flex h-10 items-center rounded-full bg-ink px-5 text-[13.5px] font-bold text-white hover:bg-gray-800">
                    Show all stores
                  </Link>
                ) : (
                  <Link href="/auth?role=vendor&mode=signup" className="btn3d inline-flex h-10 items-center gap-1.5 rounded-full bg-leaf px-5 text-[13.5px] font-black text-white hover:bg-leaf-deep">
                    Open your store <ArrowRight className="h-4 w-4" />
                  </Link>
                )
              }
            />
          </div>
        ) : (
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-3">
            {storeList.map((s) => <StoreCard key={s.id} s={s} className="w-[82vw] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none" />)}
          </div>
        )}
      </section>

      {/* Products */}
      {q ? (
        <section className="space-y-3">
          <SectionHead
            icon={
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf/10 text-leaf-deep">
                <ShoppingBag className="h-4 w-4" />
              </span>
            }
            title={`Results for “${q}”`}
            subtitle={`${productList.length} item${productList.length === 1 ? "" : "s"} across nearby stores`}
          />
          {products.loading && !products.data ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-72" />)}</div>
          ) : productList.length === 0 ? (
            <div className="rounded-[24px] border border-[#e9e2d5] bg-white">
              <EmptyState title="Nothing matches right now" body="Stores update stock live. Try a different search or browse the live stores above." />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {productList.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          )}
        </section>
      ) : products.loading && !products.data ? (
        <section className="space-y-3">
          <Skeleton className="h-6 w-44" />
          <div className="flex gap-3.5 overflow-hidden">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[300px] w-[200px] shrink-0" />)}</div>
        </section>
      ) : rails.length === 0 ? (
        <div className="rounded-[24px] border border-[#e9e2d5] bg-white">
          <EmptyState title="No live items yet" body="Stores update stock live. Check back soon or open a shop to put the first items on the shelf." />
        </div>
      ) : (
        rails.map((r) => <ProductRail key={r.id} title={r.title} items={r.items} />)
      )}

      {isCustomerView && (
        <section className="relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#04240f] via-[#0b3d20] to-[#166534] p-6 text-white shadow-[0_20px_50px_rgba(4,36,15,0.3)] sm:flex-row sm:items-center sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-300/20 blur-3xl" />
          <div className="relative">
            <p className="text-[18px] font-black tracking-tight">Have a store in NCR?</p>
            <p className="mt-1 text-[13.5px] text-white/70">Open your shop on ZepKart and start taking bookings.</p>
          </div>
          <Link href="/auth?role=vendor&mode=signup" className="btn3d relative inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-6 text-[14px] font-black text-[#231603] hover:bg-amber-300">
            Start selling <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}
    </div>
  );
}

function ProductRail({ title, items }: { title: string; items: ShopProduct[] }) {
  if (!items.length) return null;
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-[20px] font-black tracking-tight">{title}</h2>
        <p className="shrink-0 text-[12.5px] font-semibold text-ink/45">Swipe to explore</p>
      </div>
      <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:gap-3.5 sm:px-0">
        {items.map((p) => (
          <div key={p.id} className="w-[136px] shrink-0 snap-start sm:w-[184px] lg:w-[204px]">
            <ProductCard p={p} compact />
          </div>
        ))}
      </div>
    </section>
  );
}

function CategoryTile({ label, emoji, active, onClick }: { label: string; emoji: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn("no-3d group flex h-[54px] w-auto min-w-[58px] max-w-[108px] shrink-0 snap-start items-center gap-1.5 rounded-xl border px-2.5 text-left text-[10px] font-semibold transition duration-200 sm:h-[68px] sm:w-[142px] sm:max-w-none sm:gap-2.5 sm:rounded-2xl sm:px-3 sm:text-[11px] sm:shadow-sm", active ? "border-leaf bg-leaf/5 text-leaf-deep ring-1 ring-leaf/20" : "border-[#e9e2d5] bg-white text-ink/75 hover:border-leaf/30")} aria-pressed={active}>
      <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full text-[18px] transition sm:h-10 sm:w-10 sm:rounded-xl sm:text-[22px]", active ? "bg-leaf/10" : "bg-[#f0f7f1]")}>
        {emoji}
      </span>
      <span className="line-clamp-2 min-w-0 flex-1 leading-[1.15] sm:font-bold">{label}</span>
    </button>
  );
}

function SectionHead({ icon, title, subtitle }: { icon?: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="flex items-center gap-2.5 text-[20px] font-black tracking-tight">
        {icon}
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-[12.5px] text-ink/50">{subtitle}</p>}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <HomeInner />
    </Suspense>
  );
}
