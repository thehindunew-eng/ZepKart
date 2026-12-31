import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zepkart.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/vendor/", "/wholesaler/", "/api/", "/cart", "/orders", "/profile", "/chats"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
