import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://urbannivas.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/explore", "/wishlist", "/post", "/listings/"],
        disallow: ["/admin", "/dashboard", "/login", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
