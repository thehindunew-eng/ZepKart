"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { Stepper, ProductImage } from "@/components/ui";
import { money, percentOff } from "@/lib/utils";
import { Truck, Footprints, Plus, Star } from "lucide-react";

export type ShopProduct = {
  id: string;
  storeId: string;
  storeName?: string;
  storeLocality?: string | null;
  storeCity?: string;
  name: string;
  imageUrl: string | null;
  category: string;
  price: number;
  mrp: number;
  weightLabel: string;
  available: boolean;
  stockLeft: number | null;
  bargainEnabled: boolean;
  gstIncluded: number;
  storeOpen?: boolean;
  distanceKm?: number | null;
};

export type ShopService = { id: string; title: string; description: string | null; price: number; unitLabel: string; gstRate: number; isActive: boolean };

export type ShopStore = {
  id: string;
  shopName: string;
  description: string | null;
  dpUrl: string | null;
  city: string;
  locality?: string | null;
  category: string;
  isOpen: boolean;
  nextOpeningAt: string | null;
  nextClosingAt: string | null;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  rating: number;
  productCount?: number;
  distanceKm?: number | null;
  lat?: number | null;
  lng?: number | null;
};

/** Adds to the single-store basket, asking before replacing another store's items. */
export function useCartActions() {
  const { cart, addItem, addService, switchStore, clear } = useCart();
  const ensureStore = (storeId: string, storeName: string) => {
    if (cart.storeId && cart.storeId !== storeId && (cart.items.length || cart.services.length)) {
      if (!window.confirm(`Your basket has items from ${cart.storeName}. Start a new basket at ${storeName}?`)) return false;
      clear();
    }
    switchStore(storeId, storeName);
    return true;
  };
  return {
    cart,
    addProduct(p: ShopProduct, qty = 1) {
      if (!ensureStore(p.storeId, p.storeName ?? "store")) return false;
      return addItem({ productId: p.id, name: p.name, price: p.price, imageUrl: p.imageUrl, weightLabel: p.weightLabel }, qty);
    },
    addService(s: ShopService, storeId: string, storeName: string, qty = 1) {
      if (!ensureStore(storeId, storeName)) return false;
      return addService({ serviceId: s.id, title: s.title, price: s.price, unitLabel: s.unitLabel }, storeId, qty);
    },
  };
}

export function ProductCard({ p, showStore = true, compact = false }: { p: ShopProduct; showStore?: boolean; compact?: boolean }) {
  const { cart, setItemQty } = useCart();
  const { addProduct } = useCartActions();
  const inBasket = cart.items.find((i) => i.productId === p.id)?.qty ?? 0;
  const off = percentOff(p.price, p.mrp);
  const canBuy = p.available && p.storeOpen !== false;
  const distance = p.distanceKm != null ? `${Number(Number(p.distanceKm).toFixed(1))} km` : null;
  return (
    <div className={`group flex h-full flex-col overflow-hidden border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.12)] ${compact ? "rounded-2xl sm:rounded-[20px]" : "rounded-[20px]"}`}>
      <div className="relative">
        <Link href={`/products/${p.id}`} className={`relative block overflow-hidden bg-[#f3f4f6] ${compact ? "aspect-square" : "aspect-[4/3]"}`}>
          <ProductImage src={p.imageUrl} category={p.category} alt={p.name} className={`transition duration-500 group-hover:scale-105 ${!p.available ? "grayscale" : ""}`} />
          {off > 0 && p.available && <span className="absolute left-2.5 top-2.5 rounded-full bg-leaf px-2 py-0.5 text-[10.5px] font-black tracking-wide text-white shadow-sm">{off}% OFF</span>}
          {!p.available && (
            <span className="absolute inset-0 grid place-items-center bg-white/60">
              <span className="rounded-full bg-ink px-2.5 py-1 text-[10.5px] font-black uppercase tracking-wide text-white">Out of stock</span>
            </span>
          )}
          <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-ink/80 shadow-sm backdrop-blur">{p.weightLabel}</span>
        </Link>
        {compact && p.available && canBuy && inBasket === 0 && (
          <button
            onClick={() => addProduct(p, 1)}
            aria-label={`Add ${p.name} to basket`}
            title={`Add ${p.name}`}
            className="absolute bottom-2.5 right-2.5 z-10 grid h-9 w-9 place-items-center rounded-full bg-leaf text-white shadow-[0_8px_18px_rgba(22,163,74,0.4)] transition hover:bg-leaf-deep"
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
        {compact && p.available && inBasket > 0 && (
          <div className="absolute bottom-2.5 right-2.5 z-10">
            <Stepper size="sm" value={inBasket} onChange={(v) => setItemQty(p.id, v)} />
          </div>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${compact ? "p-2.5 sm:p-3" : "p-3"}`}>
        <div className="flex items-baseline gap-1.5">
          <span className={`${compact ? "text-[13.5px] sm:text-[15px]" : "text-[15px]"} font-black tracking-tight`}>{money(p.price)}</span>
          {p.mrp > p.price && <span className="text-[10px] font-semibold text-ink/40 line-through sm:text-[11.5px]">{money(p.mrp)}</span>}
        </div>
        <Link href={`/products/${p.id}`} className={`mt-0.5 line-clamp-2 min-h-[2.5em] font-semibold leading-snug text-ink hover:text-leaf-deep ${compact ? "text-[11.5px] sm:text-[13px]" : "text-[13.5px]"}`}>
          {p.name}
        </Link>
        {showStore && (
          <p className="mt-1 truncate text-[11.5px] text-ink/55">
            {p.storeName}
            {p.storeLocality ? ` · ${p.storeLocality}` : ""}
            {distance ? ` · ${distance}` : ""}
          </p>
        )}
        {!compact && (
          <div className="mt-auto pt-3">
            {!p.available ? (
              <span className="block w-full rounded-full bg-gray-100 py-2 text-center text-[12px] font-bold text-ink/55">Notify me</span>
            ) : inBasket > 0 ? (
              <Stepper size="sm" value={inBasket} onChange={(v) => setItemQty(p.id, v)} />
            ) : (
              <button
                disabled={!canBuy}
                onClick={() => addProduct(p, 1)}
                className="flex w-full items-center justify-center gap-1 rounded-full border border-leaf/40 bg-leaf/5 py-2 text-[13px] font-black text-leaf-deep transition hover:bg-leaf hover:text-white disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function StoreCard({ s, className = "" }: { s: ShopStore; className?: string }) {
  return (
    <Link href={`/stores/${s.id}`} className={`group overflow-hidden rounded-[20px] border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.12)] sm:rounded-[22px] ${className}`}>
      <div className="relative h-28 overflow-hidden bg-gray-100 sm:h-36">
        {s.dpUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.dpUrl} alt={s.shopName} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-leaf/15 to-gold/20 text-4xl">🏪</div>
        )}
        <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-black tracking-[0.08em] text-white shadow-sm ${s.isOpen ? "bg-leaf" : "bg-ink"}`}>
          <span className={`h-1.5 w-1.5 rounded-full live-dot ${s.isOpen ? "bg-white" : "bg-red-400"}`} />
          {s.isOpen ? "OPEN" : "CLOSED"}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[12px] font-black shadow-sm">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {Number(s.rating ?? 4.5).toFixed(1)}
        </span>
      </div>
      <div className="p-3 sm:p-4">
        <p className="truncate text-[14px] font-black tracking-tight sm:text-[15.5px]">{s.shopName}</p>
        <p className="mt-0.5 truncate text-[11px] text-ink/55 sm:text-[12.5px]">
          {s.locality ? `${s.locality}, ` : ""}
          {s.city} · {s.category}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold sm:mt-3 sm:text-[11.5px]">
          {s.deliveryAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-green-800">
              <Truck className="h-3.5 w-3.5" /> Delivery
            </span>
          )}
          {s.pickupAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-sky-800">
              <Footprints className="h-3.5 w-3.5" /> Pickup
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

