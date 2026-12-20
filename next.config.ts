import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["tunnel.auradevs.co"],
  // Cache Components: enables `use cache`/`cacheLife` and Partial Prerendering.
  // With it, `dynamic`/`revalidate`/`fetchCache` segment configs are replaced
  // by the new caching model — data fetching is dynamic by default and the
  // framework prerenders a static shell that streams dynamic content into.
  cacheComponents: true,
  // Each visible Link now prefetches the reusable route shell. Routes that
  // depend on URL-specific data can opt into runtime prefetching selectively
  // with `prefetch={true}`.
  partialPrefetching: true,
  // Client cache TTL for dynamic segments (default: 0 = not cached). Without
  // this, every navigation to a user-scoped page (dashboard, settings, …) hits
  // the server and flashes the loading skeleton. 4 minutes matches the
  // server-side cacheLife windows on the dashboard/settings reads. Mutations
  // still show fresh data immediately — router.refresh() and revalidateTag()
  // clear the client cache regardless of this TTL.
  experimental: {
    staleTimes: {
      dynamic: 240,
      static: 300,
    },
    turbopackRustReactCompiler: true,
    cachedNavigations: true,
    turbopackFileSystemCacheForBuild: true,
  },
  images: {
    unoptimized: true,
  },
  reactCompiler: true,
  async redirects() {
    return [
      { source: "/", destination: "/dashboard", permanent: false },
      { source: "/linkdm-alternative", destination: "https://wusulhub.online/", permanent: false },
      { source: "/instagram-dm-automation-agencies", destination: "https://wusulhub.online/", permanent: false },
      { source: "/instagram-comment-to-dm-examples", destination: "https://wusulhub.online/", permanent: false },
      { source: "/manychat-alternative", destination: "https://wusulhub.online/", permanent: false },
      { source: "/comment-link-automation", destination: "https://wusulhub.online/", permanent: false },
      { source: "/docs", destination: "https://wusulhub.online/", permanent: false },
      { source: "/chatfuel-alternative", destination: "https://wusulhub.online/", permanent: false },
      { source: "/auto-reply-instagram-comments", destination: "https://wusulhub.online/", permanent: false },
      { source: "/instagram-auto-dm", destination: "https://wusulhub.online/", permanent: false },
      { source: "/instagram-keyword-automation", destination: "https://wusulhub.online/", permanent: false },
      { source: "/instagram-lead-magnet-automation", destination: "https://wusulhub.online/", permanent: false },
      { source: "/instagram-comment-to-dm-templates", destination: "https://wusulhub.online/", permanent: false },
      { source: "/privacy", destination: "https://wusulhub.online/privacy.html", permanent: false },
      { source: "/terms", destination: "https://wusulhub.online/terms.html", permanent: false },
      { source: "/data-deletion", destination: "https://wusulhub.online/data-deletion.html", permanent: false },
      { source: "/legal/privacy", destination: "https://wusulhub.online/privacy.html", permanent: false },
      { source: "/legal/terms", destination: "https://wusulhub.online/terms.html", permanent: false },
    ];
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
