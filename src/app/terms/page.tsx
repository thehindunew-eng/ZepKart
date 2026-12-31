import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern your use of ZepKart.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/" className="text-[13px] font-bold text-leaf-deep">← Back to ZepKart</Link>
      <h1 className="mt-4 text-[32px] font-black tracking-tight">Terms of Service</h1>
      <p className="mt-2 text-[13px] text-ink/55">Last updated: 31 December 2026</p>
      <div className="prose mt-6 space-y-5 text-[15px] leading-relaxed text-ink/80 [&_h2]:text-[18px] [&_h2]:font-black [&_h2]:text-ink">
        <p>
          By using ZepKart you agree to these terms. If you don&apos;t agree, please don&apos;t use the
          service.
        </p>
        <h2>The service</h2>
        <p>
          ZepKart is a marketplace that lets customers discover and order from independent stores, and
          lets stores and wholesalers list products, take orders, and communicate with customers. Stores
          are independent sellers; the contract for your purchase is with the store, not with ZepKart.
        </p>
        <h2>Accounts</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>You must provide accurate information and keep your password confidential.</li>
          <li>You are responsible for activity under your account.</li>
          <li>You must be 18 or older, or use the service with a parent or guardian&apos;s consent.</li>
        </ul>
        <h2>Orders, pricing and payment</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Prices, stock and delivery estimates are set by stores and may change until an order is confirmed.</li>
          <li>An order is confirmed when the store accepts it. Stores may cancel if an item is unavailable.</li>
          <li>Delivery fees, minimum order values and taxes (including GST where applicable) are shown at checkout.</li>
        </ul>
        <h2>Acceptable use</h2>
        <p>
          Don&apos;t misuse the service: no fraud, no scraping or automated abuse, no harassment in chats,
          and no attempt to disrupt the platform. We may suspend accounts that violate these terms.
        </p>
        <h2>Refunds and disputes</h2>
        <p>
          If something is wrong with your order, contact the store first through your order page. If you
          can&apos;t resolve it, contact us via the{" "}
          <Link href="/contact" className="font-bold text-leaf-deep underline">contact page</Link> and
          we&apos;ll help mediate.
        </p>
        <h2>Liability</h2>
        <p>
          The service is provided &ldquo;as is&rdquo;. To the extent permitted by law, ZepKart is not
          liable for losses arising from orders placed with stores, or from unavailability of the service.
          Nothing in these terms limits liability that cannot be limited by law.
        </p>
        <h2>Changes</h2>
        <p>
          We may update these terms. Material changes will be announced in the app. Continued use after
          changes take effect means you accept the updated terms.
        </p>
      </div>
    </main>
  );
}
