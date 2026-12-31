"use client";

import Link from "next/link";
import { Home, LayoutGrid, MessageCircle, ShoppingBag, Store } from "lucide-react";
import { useCart } from "@/components/CartProvider";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "#shop-categories", label: "Categories", icon: LayoutGrid },
  { href: "#live-stores", label: "Stores", icon: Store },
  { href: "/chats", label: "Chats", icon: MessageCircle },
  { href: "/cart", label: "Basket", icon: ShoppingBag },
];

export function ShopHomeNav() {
  const { count } = useCart();

  return (
    <nav aria-label="Shop navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/95 px-2 pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-md sm:hidden">
      <div className="mx-auto flex max-w-lg items-stretch justify-around pb-[env(safe-area-inset-bottom)]">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            aria-current={label === "Home" ? "page" : undefined}
            className="flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-bold text-ink/60 transition-colors hover:text-leaf-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            <span className="relative">
              <Icon className={`h-5 w-5 ${label === "Home" ? "text-leaf-deep" : ""}`} strokeWidth={label === "Home" ? 2.5 : 2} />
              {label === "Basket" && count > 0 && (
                <span className="absolute -right-2 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-leaf px-1 text-[9px] font-black text-white">
                  {count}
                </span>
              )}
            </span>
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
