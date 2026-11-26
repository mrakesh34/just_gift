import type { MetadataRoute } from "next";
import { COLLECTIONS, getPublishedProducts } from "@/lib/catalogue";
import { getSiteUrl } from "@/lib/config/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/faq",
    "/order",
    "/policies/shipping",
    "/policies/returns",
    "/policies/cancellation",
    "/policies/privacy",
    "/policies/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.7,
  }));

  const collectionRoutes = COLLECTIONS.map((col) => ({
    url: `${baseUrl}/collections/${col.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const productRoutes = getPublishedProducts().map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...collectionRoutes, ...productRoutes];
}
