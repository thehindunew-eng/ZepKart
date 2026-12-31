import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ZepKart collects, uses and protects your personal data.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/" className="text-[13px] font-bold text-leaf-deep">← Back to ZepKart</Link>
      <h1 className="mt-4 text-[32px] font-black tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-[13px] text-ink/55">Last updated: 31 December 2026</p>
      <div className="prose mt-6 space-y-5 text-[15px] leading-relaxed text-ink/80 [&_h2]:text-[18px] [&_h2]:font-black [&_h2]:text-ink">
        <p>
          ZepKart (&ldquo;we&rdquo;, &ldquo;us&rdquo;) operates a marketplace connecting customers with
          neighbourhood stores and wholesalers in Delhi, Noida and Gurugram. This policy explains what
          personal data we collect and how we use it.
        </p>
        <h2>What we collect</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Account data: name, email, phone number and password (stored as a secure hash).</li>
          <li>Order data: items ordered, delivery address, and order status history.</li>
          <li>Location: your approximate location when you use nearby-store search (only with your permission).</li>
          <li>Messages: chats between customers and stores about an order or product.</li>
          <li>Device data: basic technical data needed to keep you signed in (session cookie).</li>
        </ul>
        <h2>How we use it</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>To create and secure your account, process orders, and arrange pickup or delivery.</li>
          <li>To show you nearby stores and products, and to let stores contact you about orders.</li>
          <li>To prevent fraud and abuse, and to comply with legal obligations.</li>
        </ul>
        <h2>What we don&apos;t do</h2>
        <p>
          We do not sell your personal data. We do not use your data for advertising by third parties.
          Location is never collected in the background.
        </p>
        <h2>Sharing</h2>
        <p>
          We share only the minimum data needed with the store fulfilling your order (your name, phone,
          and delivery address) and with our infrastructure providers (hosting and database) who process
          data on our behalf.
        </p>
        <h2>Your choices</h2>
        <p>
          You can ask us to access, correct, or delete your personal data at any time by writing to us
          via the <Link href="/contact" className="font-bold text-leaf-deep underline">contact page</Link>.
          Deleting your account removes your personal data except where we must retain it by law (for
          example, tax records for completed orders).
        </p>
        <h2>Security</h2>
        <p>
          Passwords are hashed, sessions use signed http-only cookies, and production traffic is served
          over HTTPS. No system is perfectly secure, but we work to protect your data.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about this policy? Reach us through the{" "}
          <Link href="/contact" className="font-bold text-leaf-deep underline">contact page</Link>.
        </p>
      </div>
    </main>
  );
}
